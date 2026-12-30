import { z } from 'zod';
import { CANONICAL_LABELS, type CanonicalLabel } from './constants';

export const SKB_2026_REQUIRED_BANNER_LABEL =
  'Persiapan CPNS TA 2026 • acuan kisi-kisi resmi 2024 • belum dikonfirmasi sebagai kisi-kisi 2026 • soal latihan original';

export type SkbAgencyId = 'kemenkum' | 'koperasi';
export type SkbSourceVerificationStatus = 'verified' | 'historical' | 'needs_verification';

export function isSafeExternalHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const skbSourceEntrySchema = z.object({
  title: z.string().trim().min(3),
  url: z
    .string()
    .trim()
    .refine(isSafeExternalHttpUrl, 'URL sumber harus menggunakan protokol https:// yang valid'),
  status: z.string().trim().min(2),
  note: z.string().trim().optional(),
});

export const skbSection2026Schema = z.object({
  heading: z.string().trim().min(2),
  body: z.string().trim().min(10),
});

export const skbChecklistItem2026Schema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[a-z0-9_-]{3,40}$/i, 'ID checklist harus alfanumerik/strip/underscore'),
  text: z.string().trim().min(3),
});

export const skbQuestion2026Schema = z
  .object({
    id: z
      .string()
      .trim()
      .regex(/^[a-z0-9_-]{3,50}$/i, 'ID soal harus valid'),
    question: z.string().trim().min(8),
    options: z.array(z.string().trim().min(1)).length(5, 'Setiap soal wajib memiliki tepat 5 opsi'),
    correctIndex: z.number().int().min(0).max(4),
    explanation: z.string().trim().min(5),
    origin: z.literal('original_practice'),
  })
  .superRefine((q, ctx) => {
    const normalized = new Set(q.options.map((o) => o.trim().toLowerCase()));
    if (normalized.size !== 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['options'],
        message: `Soal "${q.id}" memiliki opsi duplikat.`,
      });
    }
  });

export const skbModule2026Schema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[a-z0-9_-]{3,50}$/i, 'ID modul harus valid'),
  title: z.string().trim().min(3),
  syllabusGroup: z.string().trim().min(2),
  summary: z.string().trim().min(5),
  sections: z.array(skbSection2026Schema).min(1),
  keyPoints: z.array(z.string().trim().min(3)).min(1),
  checklist: z.array(skbChecklistItem2026Schema).min(1),
  questions: z.array(skbQuestion2026Schema).min(1),
  sourceIds: z.array(z.string().trim().min(1)).min(1),
  syllabusBasis: z.literal('2024_official_historical'),
  contentType: z.literal('editorial_study_material'),
});

export const skbTrack2026Schema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[a-z0-9_-]{3,80}$/i, 'ID track harus valid'),
  agencyId: z.enum(['kemenkum', 'koperasi']),
  agencyName: z.string().trim().min(3),
  position: z.string().trim().min(3),
  overview: z.string().trim().min(10),
  sourceIds: z.array(z.string().trim().min(1)).min(1),
  modules: z.array(skbModule2026Schema).min(1),
  counts: z.object({
    modules: z.number().int().min(1),
    checklist: z.number().int().min(1),
    questions: z.number().int().min(1),
  }),
});

export const skbDataset2026Schema = z
  .object({
    schemaVersion: z.string().trim().min(1),
    edition: z.number().int().min(2024).max(2030),
    asOf: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
    disclaimer: z.string().trim().min(20),
    sourceCatalog: z.record(z.string().trim().min(1), skbSourceEntrySchema),
    tracks: z.array(skbTrack2026Schema).min(1),
  })
  .superRefine((dataset, ctx) => {
    const knownSourceIds = new Set(Object.keys(dataset.sourceCatalog));
    const seenTrackIds = new Set<string>();
    const seenModuleIds = new Set<string>();
    const seenChecklistIds = new Set<string>();
    const seenQuestionIds = new Set<string>();

    dataset.tracks.forEach((track, tIdx) => {
      if (seenTrackIds.has(track.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['tracks', tIdx, 'id'],
          message: `Duplicate track id "${track.id}".`,
        });
      }
      seenTrackIds.add(track.id);

      for (const sid of track.sourceIds) {
        if (!knownSourceIds.has(sid)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['tracks', tIdx, 'sourceIds'],
            message: `Unknown sourceId "${sid}" on track "${track.id}".`,
          });
        }
      }

      let totalChecklist = 0;
      let totalQuestions = 0;

      track.modules.forEach((mod, mIdx) => {
        if (seenModuleIds.has(mod.id)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['tracks', tIdx, 'modules', mIdx, 'id'],
            message: `Duplicate module id "${mod.id}".`,
          });
        }
        seenModuleIds.add(mod.id);

        for (const sid of mod.sourceIds) {
          if (!knownSourceIds.has(sid)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['tracks', tIdx, 'modules', mIdx, 'sourceIds'],
              message: `Unknown sourceId "${sid}" on module "${mod.id}".`,
            });
          }
        }

        mod.checklist.forEach((c, cIdx) => {
          totalChecklist++;
          if (seenChecklistIds.has(c.id)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['tracks', tIdx, 'modules', mIdx, 'checklist', cIdx, 'id'],
              message: `Duplicate checklist id "${c.id}".`,
            });
          }
          seenChecklistIds.add(c.id);

          const fullKey = buildSkb2026ChecklistKey(dataset.edition, track.id, c.id);
          if (fullKey.length > 120 || !/^[a-z0-9:_-]{3,120}$/i.test(fullKey)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['tracks', tIdx, 'modules', mIdx, 'checklist', cIdx, 'id'],
              message: `Namespaced key "${fullKey}" exceeds allowed study progress key constraints.`,
            });
          }
        });

        mod.questions.forEach((q, qIdx) => {
          totalQuestions++;
          if (seenQuestionIds.has(q.id)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['tracks', tIdx, 'modules', mIdx, 'questions', qIdx, 'id'],
              message: `Duplicate question id "${q.id}".`,
            });
          }
          seenQuestionIds.add(q.id);
        });
      });

      if (track.counts.modules !== track.modules.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['tracks', tIdx, 'counts', 'modules'],
          message: `Track "${track.id}" counts.modules (${track.counts.modules}) !== actual (${track.modules.length}).`,
        });
      }
      if (track.counts.checklist !== totalChecklist) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['tracks', tIdx, 'counts', 'checklist'],
          message: `Track "${track.id}" counts.checklist (${track.counts.checklist}) !== actual (${totalChecklist}).`,
        });
      }
      if (track.counts.questions !== totalQuestions) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['tracks', tIdx, 'counts', 'questions'],
          message: `Track "${track.id}" counts.questions (${track.counts.questions}) !== actual (${totalQuestions}).`,
        });
      }
    });
  });

export type SkbDataset2026 = z.infer<typeof skbDataset2026Schema>;
export type SkbTrack2026Raw = z.infer<typeof skbTrack2026Schema>;
export type SkbModule2026Raw = z.infer<typeof skbModule2026Schema>;
export type SkbQuestion2026Raw = z.infer<typeof skbQuestion2026Schema>;
export type SkbSourceEntryRaw = z.infer<typeof skbSourceEntrySchema>;

/**
 * Generates a stable, edition- and position-namespaced progress key compatible
 * with user_study_progress (varchar(120) and ^[a-z0-9:_-]{3,120}$/i).
 */
export function buildSkb2026ChecklistKey(
  edition: number,
  trackId: string,
  checklistId: string,
): string {
  return `skb:${edition}:${trackId}:${checklistId}`;
}

export interface SkbSourceVerificationMeta {
  verificationStatus: SkbSourceVerificationStatus;
  verifiedAt: string;
  verificationNote?: string;
}

export interface SkbResolvedSource {
  id: string;
  title: string;
  url: string;
  datasetStatus: string;
  note?: string;
  verificationStatus: SkbSourceVerificationStatus;
  verifiedAt: string;
  verificationNote?: string;
}

export interface SkbQuizOption {
  originalIndex: number;
  label: CanonicalLabel;
  text: string;
}

export interface SkbQuizQuestion {
  id: string;
  moduleId: string;
  moduleTitle: string;
  topicTitle: string;
  stem: string;
  options: SkbQuizOption[];
  correctOriginalIndex: number;
  correctLabel: CanonicalLabel;
  explanation: string;
  origin?: 'original_practice' | 'legacy_curated';
}

export interface SkbModule {
  id: string;
  title: string;
  syllabusGroup?: string;
  summary?: string;
  regulationRef: string;
  summarySections: Array<{ heading: string; body: string }>;
  keyTakeaways: string[];
  checklist: Array<{ key: string; label: string }>;
  sourceIds?: string[];
  syllabusBasis?: string;
  contentType?: string;
}

export interface SkbSupportingMaterial {
  id: string;
  agencyId: SkbAgencyId;
  title: string;
  subtitle: string;
  disclaimer: string;
  nonCatNote: string;
  commonRoles: string[];
  modules: SkbModule[];
  optionalQuiz: SkbQuizQuestion[];
}

export interface SkbReadinessBucket {
  done: number;
  total: number;
  percentage: number;
}

export interface SkbReadinessStats {
  primary: SkbReadinessBucket;
  supporting: SkbReadinessBucket;
}

/**
 * Computes strictly separated mastery statistics for the primary position competency
 * vs optional institutional supporting material so SKB readiness % is never inflated
 * or distorted by optional non-syllabus checklists.
 */
export function computeSkbReadinessStats(
  primaryTrack: SkbPositionTrack,
  supportingMaterial: SkbSupportingMaterial | null | undefined,
  completedSet: ReadonlySet<string>,
): SkbReadinessStats {
  const primaryKeys = primaryTrack.modules.flatMap((m) => m.checklist.map((c) => c.key));
  const primaryDone = primaryKeys.filter((k) => completedSet.has(k)).length;
  const primaryTotal = primaryKeys.length;

  const supportKeys = supportingMaterial
    ? supportingMaterial.modules.flatMap((m) => m.checklist.map((c) => c.key))
    : [];
  const supportDone = supportKeys.filter((k) => completedSet.has(k)).length;
  const supportTotal = supportKeys.length;

  return {
    primary: {
      done: primaryDone,
      total: primaryTotal,
      percentage: primaryTotal > 0 ? Math.round((primaryDone / primaryTotal) * 100) : 0,
    },
    supporting: {
      done: supportDone,
      total: supportTotal,
      percentage: supportTotal > 0 ? Math.round((supportDone / supportTotal) * 100) : 0,
    },
  };
}

export interface SkbPositionTrack {
  id: string;
  agencyId: SkbAgencyId;
  kind: 'legacy_general' | 'position_2026';
  isDefaultForAgency: boolean;
  positionLabel: string;
  badgeLabel: string;
  edition?: number;
  asOf?: string;
  overview: string;
  mandatoryStatusBanner?: string;
  disclaimer: string;
  selectionRulesNote: string;
  technicalRegulationNote?: string;
  commonRoles?: string[];
  sources: SkbResolvedSource[];
  modules: SkbModule[];
  miniQuiz: SkbQuizQuestion[];
}

export interface SkbTrackSupplementaryMeta {
  selectionRulesNote: string;
  technicalRegulationNote?: string;
}

/**
 * Validates raw materi_skb_cpns_2026.json via Zod and adapts every track,
 * module, checklist, and 0-based question into the repository's internal SKB model
 * without truncating content or altering answer keys.
 */
export function adaptSkb2026Dataset(
  rawJson: unknown,
  options: {
    sourceVerification: Record<string, SkbSourceVerificationMeta>;
    trackSupplementary: Record<string, SkbTrackSupplementaryMeta>;
  },
): {
  dataset: SkbDataset2026;
  sourcesById: Record<string, SkbResolvedSource>;
  tracks: SkbPositionTrack[];
} {
  const dataset = skbDataset2026Schema.parse(rawJson);

  const sourcesById: Record<string, SkbResolvedSource> = {};
  for (const [id, entry] of Object.entries(dataset.sourceCatalog)) {
    const meta = options.sourceVerification[id] ?? {
      verificationStatus:
        entry.status === 'official_historical'
          ? ('historical' as const)
          : ('needs_verification' as const),
      verifiedAt: dataset.asOf,
    };
    sourcesById[id] = {
      id,
      title: entry.title,
      url: entry.url,
      datasetStatus: entry.status,
      note: entry.note,
      verificationStatus: meta.verificationStatus,
      verifiedAt: meta.verifiedAt,
      verificationNote: meta.verificationNote,
    };
  }

  const tracks: SkbPositionTrack[] = dataset.tracks.map((track) => {
    const supp = options.trackSupplementary[track.id];
    const resolvedSources = track.sourceIds
      .map((sid) => sourcesById[sid])
      .filter((s): s is SkbResolvedSource => Boolean(s));

    const modules: SkbModule[] = track.modules.map((mod) => ({
      id: mod.id,
      title: mod.title,
      syllabusGroup: mod.syllabusGroup,
      summary: mod.summary,
      regulationRef: mod.syllabusGroup,
      summarySections: mod.sections.map((s) => ({ heading: s.heading, body: s.body })),
      keyTakeaways: [...mod.keyPoints],
      checklist: mod.checklist.map((c) => ({
        key: buildSkb2026ChecklistKey(dataset.edition, track.id, c.id),
        label: c.text,
      })),
      sourceIds: [...mod.sourceIds],
      syllabusBasis: mod.syllabusBasis,
      contentType: mod.contentType,
    }));

    const miniQuiz: SkbQuizQuestion[] = track.modules.flatMap((mod) =>
      mod.questions.map((q) => {
        const correctLabel = CANONICAL_LABELS[q.correctIndex]!;
        return {
          id: q.id,
          moduleId: mod.id,
          moduleTitle: mod.title,
          topicTitle: `${mod.title} • ${mod.syllabusGroup}`,
          stem: q.question,
          options: q.options.map((text, idx) => ({
            originalIndex: idx,
            label: CANONICAL_LABELS[idx]!,
            text,
          })),
          correctOriginalIndex: q.correctIndex,
          correctLabel,
          explanation: q.explanation,
          origin: q.origin,
        };
      }),
    );

    return {
      id: track.id,
      agencyId: track.agencyId,
      kind: 'position_2026',
      isDefaultForAgency: true,
      positionLabel: track.position,
      badgeLabel: `Kompetensi Jabatan • TA ${dataset.edition}`,
      edition: dataset.edition,
      asOf: dataset.asOf,
      overview: track.overview,
      mandatoryStatusBanner: SKB_2026_REQUIRED_BANNER_LABEL,
      disclaimer: dataset.disclaimer,
      selectionRulesNote:
        supp?.selectionRulesNote ??
        'Periksa pengumuman resmi terbaru instansi untuk format pelaksanaan SKB (CAT dan kemungkinan tes tambahan).',
      technicalRegulationNote: supp?.technicalRegulationNote,
      sources: resolvedSources,
      modules,
      miniQuiz,
    };
  });

  return { dataset, sourcesById, tracks };
}

/**
 * Deterministic-capable Fisher-Yates option shuffling that preserves exact
 * answer-key mapping via originalIndex and returns freshly relabeled A-E display options.
 */
export interface PreparedSkbQuizQuestion {
  question: SkbQuizQuestion;
  displayOptions: Array<{
    displayLabel: CanonicalLabel;
    originalIndex: number;
    text: string;
  }>;
  correctDisplayLabel: CanonicalLabel;
  correctOriginalIndex: number;
}

export function createDeterministicRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function hashStringSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) || 1;
}

export function prepareSkbQuizQuestion(
  question: SkbQuizQuestion,
  options: { shuffle: boolean; seed?: number; rng?: () => number },
): PreparedSkbQuizQuestion {
  const ordered = [...question.options];
  if (options.shuffle) {
    const rng =
      options.rng ?? createDeterministicRng((options.seed ?? 1) ^ hashStringSeed(question.id));
    for (let i = ordered.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = ordered[i]!;
      ordered[i] = ordered[j]!;
      ordered[j] = tmp;
    }
  }

  const displayOptions = ordered.map((opt, idx) => ({
    displayLabel: CANONICAL_LABELS[idx]!,
    originalIndex: opt.originalIndex,
    text: opt.text,
  }));

  const correctEntry = displayOptions.find(
    (opt) => opt.originalIndex === question.correctOriginalIndex,
  );
  if (!correctEntry) {
    throw new Error(`Invalid correctOriginalIndex on question "${question.id}".`);
  }

  return {
    question,
    displayOptions,
    correctDisplayLabel: correctEntry.displayLabel,
    correctOriginalIndex: question.correctOriginalIndex,
  };
}

export function evaluateSkbQuizScore(
  questions: SkbQuizQuestion[],
  selectedOriginalIndexByQuestionId: Record<string, number>,
): { answered: number; correct: number; total: number; percentage: number } {
  let answered = 0;
  let correct = 0;
  for (const q of questions) {
    const picked = selectedOriginalIndexByQuestionId[q.id];
    if (picked !== undefined) {
      answered++;
      if (picked === q.correctOriginalIndex) {
        correct++;
      }
    }
  }
  const total = questions.length;
  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
  return { answered, correct, total, percentage };
}

/**
 * Search helper for active SKB position track: matches title, syllabusGroup,
 * summary, section headings/bodies, keyTakeaways, checklist labels, and linked quiz stems.
 */
export function filterSkbModulesByQuery(
  track: SkbPositionTrack,
  query: string,
  syllabusGroupFilter: 'ALL' | string = 'ALL',
): SkbModule[] {
  const q = query.trim().toLowerCase();
  const questionsByModule = new Map<string, SkbQuizQuestion[]>();
  for (const quizItem of track.miniQuiz) {
    const arr = questionsByModule.get(quizItem.moduleId) ?? [];
    arr.push(quizItem);
    questionsByModule.set(quizItem.moduleId, arr);
  }

  return track.modules.filter((mod) => {
    if (syllabusGroupFilter !== 'ALL') {
      const groupVal = mod.syllabusGroup ?? mod.regulationRef;
      if (syllabusGroupFilter === 'UMUM') {
        if (!groupVal.toLowerCase().startsWith('kemampuan umum')) return false;
      } else if (syllabusGroupFilter === 'KHUSUS') {
        if (!groupVal.toLowerCase().startsWith('kemampuan khusus')) return false;
      } else if (groupVal !== syllabusGroupFilter) {
        return false;
      }
    }

    if (!q) return true;

    const linkedQuestions = questionsByModule.get(mod.id) ?? [];
    const haystack = [
      mod.title,
      mod.syllabusGroup ?? '',
      mod.regulationRef,
      mod.summary ?? '',
      ...mod.summarySections.map((s) => `${s.heading} ${s.body}`),
      ...mod.keyTakeaways,
      ...mod.checklist.map((c) => c.label),
      ...linkedQuestions.map((lq) => `${lq.stem} ${lq.explanation}`),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(q);
  });
}

/**
 * Route query-string parser & serializer for /materi (supports reload & browser Back/Forward).
 */
export interface StudyHubRouteState {
  tab: 'skd' | 'skb';
  topic: string | null;
  agencyId: SkbAgencyId;
  positionId: string | null;
  section: 'main' | 'supporting';
  view: 'modules' | 'quiz';
  moduleId: string | null;
}

export function parseStudyHubSearchParams(
  params: URLSearchParams,
  validPositionsByAgency: Record<SkbAgencyId, string[]>,
  legacySupportingIdsByAgency?: Record<SkbAgencyId, string[]>,
): StudyHubRouteState {
  const rawTab = params.get('tab');
  const topic = params.get('topic');
  const rawAgency = params.get('agency');
  const rawPosition = params.get('position');
  const rawSection = params.get('section');
  const rawView = params.get('view');
  const rawModule = params.get('module');

  const tab: 'skd' | 'skb' = rawTab === 'skb' ? 'skb' : 'skd';
  let agencyId: SkbAgencyId = rawAgency === 'koperasi' ? 'koperasi' : 'kemenkum';
  let positionId: string | null = null;
  let section: 'main' | 'supporting' = rawSection === 'pendukung' ? 'supporting' : 'main';

  if (rawPosition) {
    // Allow deep-linking by position even if agency param is omitted or mismatched
    if (validPositionsByAgency[agencyId].includes(rawPosition)) {
      positionId = rawPosition;
    } else {
      const matchedAgency = (Object.keys(validPositionsByAgency) as SkbAgencyId[]).find((aid) =>
        validPositionsByAgency[aid].includes(rawPosition),
      );
      if (matchedAgency) {
        agencyId = matchedAgency;
        positionId = rawPosition;
      } else if (legacySupportingIdsByAgency) {
        const legacyAgency = (Object.keys(legacySupportingIdsByAgency) as SkbAgencyId[]).find(
          (aid) => legacySupportingIdsByAgency[aid].includes(rawPosition),
        );
        if (legacyAgency) {
          agencyId = legacyAgency;
          section = 'supporting';
        }
      }
    }
  }

  const view: 'modules' | 'quiz' = rawView === 'quiz' ? 'quiz' : 'modules';

  return {
    tab,
    topic: topic?.trim() || null,
    agencyId,
    positionId,
    section,
    view,
    moduleId: rawModule?.trim() || null,
  };
}

export function buildStudyHubSearchParams(state: {
  tab: 'skd' | 'skb';
  agencyId?: SkbAgencyId;
  positionId?: string | null;
  includePositionParam?: boolean;
  section?: 'main' | 'supporting';
  view?: 'modules' | 'quiz';
  moduleId?: string | null;
}): Record<string, string> {
  if (state.tab === 'skd') {
    return {};
  }
  const out: Record<string, string> = {
    tab: 'skb',
    agency: state.agencyId ?? 'kemenkum',
  };
  if (state.positionId && state.includePositionParam) {
    out.position = state.positionId;
  }
  if (state.section === 'supporting') {
    out.section = 'pendukung';
  }
  if (state.view === 'quiz') {
    out.view = 'quiz';
  }
  if (state.moduleId) {
    out.module = state.moduleId;
  }
  return out;
}
