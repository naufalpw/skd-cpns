import { CANONICAL_LABELS } from './constants';
import rawSkb2026Dataset from './data/materi_skb_cpns_2026.json';
import { SKB_EXPANSION_APBN_QUESTIONS } from './data/skb-expansion-apbn';
import { SKB_EXPANSION_PRANATA_QUESTIONS } from './data/skb-expansion-pranata';
import {
  adaptSkb2026Dataset,
  SKB_2026_REQUIRED_BANNER_LABEL,
  skbQuestion2026Schema,
  type SkbAgencyId,
  type SkbQuizQuestion,
  type SkbSourceVerificationMeta,
} from './skb';
import {
  SKB_DURATION_SETTING_NOTE,
  type SkbCatalogAgencySummary,
  type SkbCatalogPositionSummary,
  type SkbExpansionQuestionItem,
  type SkbTryoutCatalog,
  type SkbTryoutPackageDefinition,
} from './skb-catalog-types';

const SKB_TRYOUT_THEMES: Record<
  string,
  Record<1 | 2 | 3, { title: string; themeLabel: string; description: string }>
> = {
  'kemenkum-pranata-komputer-ahli-pertama': {
    1: {
      title: 'Tryout SKB 1',
      themeLabel: 'Fondasi & Konsep Inti TI',
      description:
        '30 soal unik (5 per bidang kisi-kisi) mencakup IT Enterprise, Layanan TI, Database, Keamanan, Jaringan, dan Sistem Informasi.',
    },
    2: {
      title: 'Tryout SKB 2',
      themeLabel: 'Studi Kasus Operasional & Implementasi',
      description:
        '30 soal unik (5 per bidang kisi-kisi) fokus troubleshooting, query SQL, subnetting IPv4, SLA/ITIL, SPBE, dan SDLC.',
    },
    3: {
      title: 'Tryout SKB 3',
      themeLabel: 'Analisis HOTS, Audit & Optimasi',
      description:
        '30 soal unik (5 per bidang kisi-kisi) fokus audit tata kelola, kontinuitas layanan, mitigasi siber, dan optimasi sistem.',
    },
  },
  'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama': {
    1: {
      title: 'Tryout SKB 1',
      themeLabel: 'Regulasi & Prinsip Dasar APBN',
      description:
        '36 soal unik (12 Kemampuan Umum + 24 Kemampuan Khusus) mencakup UU Keuangan Negara, Perbendaharaan, BPK, PMK, SAP, dan PBJ.',
    },
    2: {
      title: 'Tryout SKB 2',
      themeLabel: 'Studi Kasus Teknis & Perhitungan',
      description:
        '36 soal unik (4 per modul) fokus hitung defisit, pajak LS/UP, IKPA, revisi DIPA, BKU, jurnal akrual, dan kontrak PBJ.',
    },
    3: {
      title: 'Tryout SKB 3',
      themeLabel: 'Skenario HOTS, Pengendalian & Penyelesaian Masalah',
      description:
        '36 soal unik (4 per modul) fokus tindak lanjut LHP BPK, retur SP2D, rekonsiliasi SAKTI–SPAN, SPIP, dan adendum/denda kontrak.',
    },
  },
};

const SERVER_SOURCE_VERIFICATION: Record<string, SkbSourceVerificationMeta> = {
  kisi_2024: {
    verificationStatus: 'historical',
    verifiedAt: '2026-12-30',
    verificationNote: 'Acuan historis resmi materi pokok SKB CAT 2024 (diperiksa 30 Des 2026).',
  },
  kemenkum_2026: {
    verificationStatus: 'verified',
    verifiedAt: '2026-12-30',
    verificationNote: 'Portal resmi CASN Kemenkum aktif (diperiksa 30 Des 2026).',
  },
  kemenkop_2026: {
    verificationStatus: 'verified',
    verifiedAt: '2026-12-30',
    verificationNote: 'Pengumuman resmi CPNS Kemenkop TA 2026 aktif (diperiksa 30 Des 2026).',
  },
  pranata: {
    verificationStatus: 'verified',
    verifiedAt: '2026-12-30',
    verificationNote: 'PermenPANRB 32/2020 Jabatan Fungsional Pranata Komputer aktif (diperiksa 30 Des 2026).',
  },
  apk: {
    verificationStatus: 'verified',
    verifiedAt: '2026-12-30',
    verificationNote: 'KepmenPANRB SKJ.18/2023 Standar Kompetensi APK APBN aktif (diperiksa 30 Des 2026).',
  },
  uu: {
    verificationStatus: 'needs_verification',
    verifiedAt: '2026-12-30',
    verificationNote: 'Portal JDIH Kemenkeu aktif; cek pasal spesifik sesuai regulasi terbaru (diperiksa 30 Des 2026).',
  },
  pmk: {
    verificationStatus: 'verified',
    verifiedAt: '2026-12-30',
    verificationNote: 'PMK 41/2026 jo. PMK 107/2024 jo. PMK 62/2023 aktif di JDIH Kemenkeu (diperiksa 30 Des 2026).',
  },
  pbj: {
    verificationStatus: 'verified',
    verifiedAt: '2026-12-30',
    verificationNote: 'Perpres 46/2025 jo. Perpres 12/2021 jo. Perpres 16/2018 aktif di JDIH LKPP (diperiksa 30 Des 2026).',
  },
};

export const ALL_SKB_EXPANSION_QUESTIONS: ReadonlyArray<SkbExpansionQuestionItem> = [
  ...SKB_EXPANSION_PRANATA_QUESTIONS,
  ...SKB_EXPANSION_APBN_QUESTIONS,
];

function toSkbQuizQuestion(
  item: SkbExpansionQuestionItem,
  moduleMeta: { title: string; syllabusGroup: string },
): SkbQuizQuestion & { moduleTitle: string; syllabusGroup: string } {
  const validated = skbQuestion2026Schema.parse({
    id: item.id,
    question: item.question,
    options: item.options,
    correctIndex: item.correctIndex,
    explanation: item.explanation,
    origin: item.origin,
  });

  const correctLabel = CANONICAL_LABELS[validated.correctIndex] ?? 'A';
  return {
    id: validated.id,
    moduleId: item.moduleId,
    moduleTitle: moduleMeta.title,
    topicTitle: `${moduleMeta.syllabusGroup} • ${moduleMeta.title}`,
    syllabusGroup: moduleMeta.syllabusGroup,
    stem: validated.question,
    options: validated.options.map((text, idx) => ({
      originalIndex: idx,
      label: CANONICAL_LABELS[idx] ?? 'A',
      text,
    })),
    correctOriginalIndex: validated.correctIndex,
    correctLabel,
    explanation: validated.explanation,
    origin: 'original_practice',
  };
}

export function getExpandedSkbQuestionsForPosition(
  positionId: string,
  moduleLookup: Map<string, { title: string; syllabusGroup: string }>,
): Array<SkbQuizQuestion & { moduleTitle: string; syllabusGroup: string }> {
  return ALL_SKB_EXPANSION_QUESTIONS.filter((q) => q.positionId === positionId).map((item) => {
    const meta = moduleLookup.get(item.moduleId);
    if (!meta) {
      throw new Error(
        `SKB expansion question "${item.id}" references unknown moduleId "${item.moduleId}".`,
      );
    }
    return toSkbQuizQuestion(item, meta);
  });
}

export function buildSkbTryoutCatalog(
  baseRawDataset: unknown = rawSkb2026Dataset,
  expansionQuestions: ReadonlyArray<SkbExpansionQuestionItem> = ALL_SKB_EXPANSION_QUESTIONS,
): SkbTryoutCatalog {
  const adapted = adaptSkb2026Dataset(baseRawDataset, {
    sourceVerification: SERVER_SOURCE_VERIFICATION,
    trackSupplementary: {},
  });

  const agencyShortNames: Record<SkbAgencyId, string> = {
    kemenkum: 'Kemenkum',
    koperasi: 'Kemenkop',
  };
  const agencyFullNames: Record<SkbAgencyId, string> = {
    kemenkum: 'Kementerian Hukum Republik Indonesia',
    koperasi: 'Kementerian Koperasi Republik Indonesia',
  };

  const agenciesMap = new Map<SkbAgencyId, SkbCatalogAgencySummary>();
  for (const agencyId of ['kemenkum', 'koperasi'] as const) {
    agenciesMap.set(agencyId, {
      id: agencyId,
      shortName: agencyShortNames[agencyId],
      fullName: agencyFullNames[agencyId],
      positions: [],
    });
  }

  for (const track of adapted.tracks) {
    const moduleLookup = new Map(
      track.modules.map((m) => [
        m.id,
        { title: m.title, syllabusGroup: m.syllabusGroup ?? m.title },
      ]),
    );

    // Base questions (q01, q02 per module) belong to Tryout SKB 1
    const baseWithMeta = track.miniQuiz.map((q) => ({
      ...q,
      moduleTitle: moduleLookup.get(q.moduleId)?.title ?? q.moduleTitle,
      syllabusGroup: moduleLookup.get(q.moduleId)?.syllabusGroup ?? q.moduleTitle,
    }));

    const trackExpansion = expansionQuestions.filter((q) => q.positionId === track.id);
    const seenIds = new Set<string>();
    const packages: SkbTryoutPackageDefinition[] = [];

    for (const tryoutNumber of [1, 2, 3] as const) {
      const expForTryout = trackExpansion
        .filter((q) => q.tryoutNumber === tryoutNumber)
        .map((q) => {
          const meta = moduleLookup.get(q.moduleId);
          if (!meta) {
            throw new Error(`Unknown moduleId "${q.moduleId}" on SKB question "${q.id}".`);
          }
          return toSkbQuizQuestion(q, meta);
        });

      const rawBucket = tryoutNumber === 1 ? [...baseWithMeta, ...expForTryout] : expForTryout;
      if (rawBucket.length === 0) continue;

      // Order cleanly by module order so each tryout covers modules systematically
      const moduleOrderMap = new Map(track.modules.map((m, idx) => [m.id, idx]));
      const orderedQuestions = [...rawBucket].sort((a, b) => {
        const modDiff = (moduleOrderMap.get(a.moduleId) ?? 99) - (moduleOrderMap.get(b.moduleId) ?? 99);
        if (modDiff !== 0) return modDiff;
        return a.id.localeCompare(b.id);
      });

      for (const q of orderedQuestions) {
        if (seenIds.has(q.id)) {
          throw new Error(`Duplicate SKB question id "${q.id}" across tryout packages for "${track.id}".`);
        }
        seenIds.add(q.id);
      }

      const theme = SKB_TRYOUT_THEMES[track.id]?.[tryoutNumber] ?? {
        title: `Tryout SKB ${tryoutNumber}`,
        themeLabel: `Paket Latihan ${tryoutNumber}`,
        description: `Paket simulasi SKB ${tryoutNumber} berbasis kisi-kisi jabatan.`,
      };

      const shortSlug =
        track.id === 'kemenkum-pranata-komputer-ahli-pertama'
          ? 'skb-kemenkum-pranata'
          : track.id === 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama'
            ? 'skb-koperasi-apk-apbn'
            : `skb-${track.id}`;

      packages.push({
        code: `${shortSlug}-to-${String(tryoutNumber).padStart(2, '0')}`,
        packageNumber: tryoutNumber,
        title: theme.title,
        themeLabel: theme.themeLabel,
        description: theme.description,
        agencyId: track.agencyId,
        agencyShortName: agencyShortNames[track.agencyId],
        agencyFullName: agencyFullNames[track.agencyId],
        positionId: track.id,
        positionLabel: track.positionLabel,
        totalQuestions: orderedQuestions.length,
        durationMinutes: orderedQuestions.length,
        durationNote: SKB_DURATION_SETTING_NOTE,
        sourceBanner: track.mandatoryStatusBanner ?? SKB_2026_REQUIRED_BANNER_LABEL,
        asOf: track.asOf ?? adapted.dataset.asOf,
        catalogVersion: `${adapted.dataset.schemaVersion}-exp3`,
        questions: orderedQuestions,
      });
    }

    const posSummary: SkbCatalogPositionSummary = {
      id: track.id,
      agencyId: track.agencyId,
      agencyShortName: agencyShortNames[track.agencyId],
      agencyFullName: agencyFullNames[track.agencyId],
      positionLabel: track.positionLabel,
      overview: track.overview,
      mandatoryStatusBanner: track.mandatoryStatusBanner ?? SKB_2026_REQUIRED_BANNER_LABEL,
      asOf: track.asOf ?? adapted.dataset.asOf,
      sources: track.sources,
      packages,
    };

    agenciesMap.get(track.agencyId)!.positions.push(posSummary);
  }

  const agencies = Array.from(agenciesMap.values());

  return {
    version: `${adapted.dataset.schemaVersion}-exp3`,
    asOf: adapted.dataset.asOf,
    agencies,
    findPosition(agencyId, positionId) {
      const ag = agencies.find((a) => a.id === agencyId);
      return ag?.positions.find((p) => p.id === positionId) ?? null;
    },
    findPackage(agencyId, positionId, packageCode) {
      const pos = this.findPosition(agencyId, positionId);
      if (!pos) return null;
      if (!packageCode) return pos.packages[0] ?? null;
      return pos.packages.find((p) => p.code === packageCode) ?? null;
    },
  };
}

let cachedDefaultCatalog: SkbTryoutCatalog | null = null;

export function getDefaultSkbTryoutCatalog(): SkbTryoutCatalog {
  if (!cachedDefaultCatalog) {
    cachedDefaultCatalog = buildSkbTryoutCatalog();
  }
  return cachedDefaultCatalog;
}
