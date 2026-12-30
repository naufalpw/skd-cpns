import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildSkb2026ChecklistKey,
  buildStudyHubSearchParams,
  CANONICAL_LABELS,
  computeSkbReadinessStats,
  evaluateSkbQuizScore,
  filterSkbModulesByQuery,
  isSafeExternalHttpUrl,
  parseStudyHubSearchParams,
  prepareSkbQuizQuestion,
  SKB_2026_REQUIRED_BANNER_LABEL,
  skbDataset2026Schema,
  updateStudyProgressSchema,
} from '@skd/shared';
import { REPO_ROOT } from '../src/config/env';
import { SKD_STUDY_MODULES } from '../../web/src/data/study-modules-skd';
import {
  getSkbAgencyById,
  getSkbPositionForAgency,
  SKB_2026_DATASET,
  SKB_AGENCIES,
  SKB_LEGACY_SUPPORTING_IDS_BY_AGENCY,
  SKB_VALID_POSITION_IDS_BY_AGENCY,
} from '../../web/src/data/study-modules-skb';

describe('SKB TA 2026 Single-Track Focus — Schema, Extensible Positions, Supporting Isolation, Stats & Routing', () => {
  it('1. Validates root materi_skb_cpns_2026.json against strict Zod schema and guarantees byte-exact parity with bundled copy', async () => {
    const rootRaw = await fs.readFile(path.join(REPO_ROOT, 'materi_skb_cpns_2026.json'), 'utf8');
    const bundledRaw = await fs.readFile(
      path.join(REPO_ROOT, 'apps', 'web', 'src', 'data', 'materi_skb_cpns_2026.json'),
      'utf8',
    );
    const sharedRaw = await fs.readFile(
      path.join(REPO_ROOT, 'packages', 'shared', 'src', 'data', 'materi_skb_cpns_2026.json'),
      'utf8',
    );
    expect(bundledRaw).toBe(rootRaw);
    expect(sharedRaw).toBe(rootRaw);

    const parsed = skbDataset2026Schema.parse(JSON.parse(rootRaw));
    expect(parsed).toEqual(SKB_2026_DATASET);
    expect(parsed.edition).toBe(2026);
    expect(parsed.tracks).toHaveLength(2);

    const pranata = parsed.tracks.find((t) => t.id === 'kemenkum-pranata-komputer-ahli-pertama');
    const apbn = parsed.tracks.find(
      (t) => t.id === 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    );
    expect(pranata).toBeTruthy();
    expect(apbn).toBeTruthy();

    expect(pranata!.counts).toEqual({ modules: 6, checklist: 18, questions: 12 });
    expect(apbn!.counts).toEqual({ modules: 9, checklist: 27, questions: 18 });

    // APK APBN groups 3 Kemampuan Umum + 6 Kemampuan Khusus inside ONE single competency track
    const umum = apbn!.modules.filter((m) => m.syllabusGroup.startsWith('Kemampuan Umum'));
    const khusus = apbn!.modules.filter((m) => m.syllabusGroup.startsWith('Kemampuan Khusus'));
    expect(umum).toHaveLength(3);
    expect(khusus).toHaveLength(6);

    // Rejects unsafe URL schemes
    expect(isSafeExternalHttpUrl('https://casn.kemenkum.go.id/')).toBe(true);
    expect(isSafeExternalHttpUrl('http://example.com')).toBe(false);
    expect(isSafeExternalHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeExternalHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
  });

  it('2. Uses extensible agency.positions[] with 1 primary target position per agency and preserves 100% of optional supporting institutional material', () => {
    const kemenkum = getSkbAgencyById('kemenkum');
    const koperasi = getSkbAgencyById('koperasi');

    // Extensible array holds 1 target position per agency right now (no redundant picker needed)
    expect(kemenkum.positions).toHaveLength(1);
    expect(koperasi.positions).toHaveLength(1);

    const pranata = kemenkum.positions[0]!;
    const apbn = koperasi.positions[0]!;

    expect(pranata.id).toBe('kemenkum-pranata-komputer-ahli-pertama');
    expect(pranata.isDefaultForAgency).toBe(true);
    expect(pranata.modules).toHaveLength(6);
    expect(pranata.modules.flatMap((m) => m.checklist)).toHaveLength(18);
    expect(pranata.miniQuiz).toHaveLength(90);

    expect(apbn.id).toBe('koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama');
    expect(apbn.isDefaultForAgency).toBe(true);
    expect(apbn.modules).toHaveLength(9);
    expect(apbn.modules.flatMap((m) => m.checklist)).toHaveLength(27);
    expect(apbn.miniQuiz).toHaveLength(108);

    // Supporting institutional material stays 100% intact with legacy keys untouched
    expect(kemenkum.supportingMaterial.modules).toHaveLength(4);
    expect(kemenkum.supportingMaterial.modules.flatMap((m) => m.checklist)).toHaveLength(16);
    expect(kemenkum.supportingMaterial.optionalQuiz).toHaveLength(8);
    for (const c of kemenkum.supportingMaterial.modules.flatMap((m) => m.checklist)) {
      expect(c.key.startsWith('skb:kemenkum:')).toBe(true);
    }

    expect(koperasi.supportingMaterial.modules).toHaveLength(4);
    expect(koperasi.supportingMaterial.modules.flatMap((m) => m.checklist)).toHaveLength(16);
    expect(koperasi.supportingMaterial.optionalQuiz).toHaveLength(8);
    for (const c of koperasi.supportingMaterial.modules.flatMap((m) => m.checklist)) {
      expect(c.key.startsWith('skb:koperasi:')).toBe(true);
    }

    // Combined primary mini-quiz NEVER mixes in supporting institutional questions
    const kemenkumSupportQIds = new Set(kemenkum.supportingMaterial.optionalQuiz.map((q) => q.id));
    expect(pranata.miniQuiz.some((q) => kemenkumSupportQIds.has(q.id))).toBe(false);

    const koperasiSupportQIds = new Set(koperasi.supportingMaterial.optionalQuiz.map((q) => q.id));
    expect(apbn.miniQuiz.some((q) => koperasiSupportQIds.has(q.id))).toBe(false);
  });

  it('3. Strictly separates primary competency mastery % from optional supporting material % so readiness is never distorted', () => {
    const kemenkum = getSkbAgencyById('kemenkum');
    const pranata = kemenkum.positions[0]!;
    const support = kemenkum.supportingMaterial;

    const primaryKeys = pranata.modules.flatMap((m) => m.checklist.map((c) => c.key));
    const supportKeys = support.modules.flatMap((m) => m.checklist.map((c) => c.key));

    // Checking ALL 16 supporting checklists must leave primary SKB readiness strictly at 0%
    const onlySupportingDone = computeSkbReadinessStats(pranata, support, new Set(supportKeys));
    expect(onlySupportingDone.primary).toEqual({ done: 0, total: 18, percentage: 0 });
    expect(onlySupportingDone.supporting).toEqual({ done: 16, total: 16, percentage: 100 });

    // Checking 9 of 18 primary checklists gives exact 50% primary while supporting stays 0%
    const halfPrimaryDone = computeSkbReadinessStats(
      pranata,
      support,
      new Set(primaryKeys.slice(0, 9)),
    );
    expect(halfPrimaryDone.primary).toEqual({ done: 9, total: 18, percentage: 50 });
    expect(halfPrimaryDone.supporting).toEqual({ done: 0, total: 16, percentage: 0 });

    // Checking a mix updates each bucket independently
    const mixed = computeSkbReadinessStats(
      pranata,
      support,
      new Set([...primaryKeys.slice(0, 3), ...supportKeys.slice(0, 4)]),
    );
    expect(mixed.primary).toEqual({ done: 3, total: 18, percentage: 17 });
    expect(mixed.supporting).toEqual({ done: 4, total: 16, percentage: 25 });
  });

  it('4. Guarantees all 30 primary + 16 supporting questions have 5 unique options, valid keys, owning modules, and shuffle-invariant scoring', () => {
    const quizSuites = SKB_AGENCIES.flatMap((a) => [
      ...a.positions.map((p) => ({
        id: p.id,
        modules: p.modules,
        questions: p.miniQuiz,
      })),
      {
        id: a.supportingMaterial.id,
        modules: a.supportingMaterial.modules,
        questions: a.supportingMaterial.optionalQuiz,
      },
    ]);

    const allQuestionIds = new Set<string>();

    for (const suite of quizSuites) {
      const moduleIds = new Set(suite.modules.map((m) => m.id));
      let shuffledOrderChangedAtLeastOnce = false;

      for (const q of suite.questions) {
        expect(allQuestionIds.has(q.id)).toBe(false);
        allQuestionIds.add(q.id);
        expect(moduleIds.has(q.moduleId)).toBe(true);
        expect(q.options).toHaveLength(5);
        expect(new Set(q.options.map((o) => o.text.trim().toLowerCase())).size).toBe(5);
        expect(q.correctOriginalIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctOriginalIndex).toBeLessThanOrEqual(4);
        expect(q.explanation.trim().length).toBeGreaterThanOrEqual(10);

        const canonicalCorrectText = q.options[q.correctOriginalIndex]!.text;
        const unshuffled = prepareSkbQuizQuestion(q, { shuffle: false });
        expect(unshuffled.displayOptions.map((o) => o.displayLabel)).toEqual([...CANONICAL_LABELS]);
        expect(
          unshuffled.displayOptions.find((o) => o.displayLabel === unshuffled.correctDisplayLabel)
            ?.text,
        ).toBe(canonicalCorrectText);

        for (const seed of [1, 7, 42, 99, 2026]) {
          const shuffled = prepareSkbQuizQuestion(q, { shuffle: true, seed });
          expect(shuffled.displayOptions.map((o) => o.displayLabel)).toEqual([...CANONICAL_LABELS]);
          expect(new Set(shuffled.displayOptions.map((o) => o.originalIndex)).size).toBe(5);

          const shuffledBest = shuffled.displayOptions.find(
            (o) => o.displayLabel === shuffled.correctDisplayLabel,
          );
          expect(shuffledBest?.text).toBe(canonicalCorrectText);
          expect(shuffledBest?.originalIndex).toBe(q.correctOriginalIndex);

          if (shuffled.correctDisplayLabel !== unshuffled.correctDisplayLabel) {
            shuffledOrderChangedAtLeastOnce = true;
          }
        }
      }

      expect(shuffledOrderChangedAtLeastOnce).toBe(true);

      const allCorrect: Record<string, number> = {};
      const allWrong: Record<string, number> = {};
      for (const q of suite.questions) {
        allCorrect[q.id] = q.correctOriginalIndex;
        allWrong[q.id] = (q.correctOriginalIndex + 1) % 5;
      }

      expect(evaluateSkbQuizScore(suite.questions, allCorrect)).toEqual({
        answered: suite.questions.length,
        correct: suite.questions.length,
        total: suite.questions.length,
        percentage: 100,
      });
      expect(evaluateSkbQuizScore(suite.questions, allWrong)).toEqual({
        answered: suite.questions.length,
        correct: 0,
        total: suite.questions.length,
        percentage: 0,
      });
    }

    // 90 Pranata Komputer + 108 APK APBN + 16 optional supporting institutional = 214 unique questions
    expect(allQuestionIds.size).toBe(214);
  });

  it('5. Isolates all 135 SKD, primary SKB, and supporting SKB checklist keys and validates sync schema compatibility', () => {
    const skdKeys = SKD_STUDY_MODULES.flatMap((m) => m.checklist.map((c) => c.key));
    const skbPrimaryKeys = SKB_AGENCIES.flatMap((a) =>
      a.positions.flatMap((p) => p.modules.flatMap((m) => m.checklist.map((c) => c.key))),
    );
    const skbSupportKeys = SKB_AGENCIES.flatMap((a) =>
      a.supportingMaterial.modules.flatMap((m) => m.checklist.map((c) => c.key)),
    );
    const allKeys = [...skdKeys, ...skbPrimaryKeys, ...skbSupportKeys];

    expect(skdKeys).toHaveLength(58);
    expect(skbPrimaryKeys).toHaveLength(45);
    expect(skbSupportKeys).toHaveLength(32);
    expect(new Set(allKeys).size).toBe(135);

    for (const key of allKeys) {
      expect(() => updateStudyProgressSchema.parse({ itemKey: key, completed: true })).not.toThrow();
    }
    expect(() => updateStudyProgressSchema.parse({ completedKeys: allKeys })).not.toThrow();

    expect(
      buildSkb2026ChecklistKey(2026, 'kemenkum-pranata-komputer-ahli-pertama', 'skb-it-01-c01'),
    ).toBe('skb:2026:kemenkum-pranata-komputer-ahli-pertama:skb-it-01-c01');
  });

  it('6. Enforces mandatory historical status banner, safe https:// sources, and prevents misleading official 2026 claims', () => {
    const allPositions = SKB_AGENCIES.flatMap((a) => a.positions);
    expect(allPositions).toHaveLength(2);

    for (const pos of allPositions) {
      expect(pos.mandatoryStatusBanner).toBe(SKB_2026_REQUIRED_BANNER_LABEL);
      expect(pos.sources.length).toBeGreaterThanOrEqual(3);
      for (const src of pos.sources) {
        expect(isSafeExternalHttpUrl(src.url)).toBe(true);
        expect(['verified', 'historical', 'needs_verification']).toContain(src.verificationStatus);
      }

      for (const mod of pos.modules) {
        const corpus = [
          mod.title,
          mod.summary ?? '',
          ...mod.summarySections.map((s) => `${s.heading} ${s.body}`),
          ...mod.keyTakeaways,
        ]
          .join(' ')
          .toLowerCase();
        expect(corpus).not.toContain('pasti keluar');
        expect(corpus).not.toContain('kisi-kisi resmi 2026');
      }
    }
  });

  it('7. Preserves existing URL compatibility, deep links, legacy supporting bookmarks, and active-track search/filtering', () => {
    // Existing agency URLs directly open the agency's primary target position
    const kemenkumUrl = parseStudyHubSearchParams(
      new URLSearchParams('tab=skb&agency=kemenkum'),
      SKB_VALID_POSITION_IDS_BY_AGENCY,
      SKB_LEGACY_SUPPORTING_IDS_BY_AGENCY,
    );
    expect(kemenkumUrl.tab).toBe('skb');
    expect(kemenkumUrl.agencyId).toBe('kemenkum');
    expect(kemenkumUrl.section).toBe('main');
    expect(getSkbPositionForAgency(kemenkumUrl.agencyId, kemenkumUrl.positionId).id).toBe(
      'kemenkum-pranata-komputer-ahli-pertama',
    );

    const koperasiUrl = parseStudyHubSearchParams(
      new URLSearchParams('tab=skb&agency=koperasi'),
      SKB_VALID_POSITION_IDS_BY_AGENCY,
      SKB_LEGACY_SUPPORTING_IDS_BY_AGENCY,
    );
    expect(getSkbPositionForAgency(koperasiUrl.agencyId, koperasiUrl.positionId).id).toBe(
      'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    );

    // Explicit position deep link still works cleanly (ready for future multi-position expansion)
    const explicitPos = parseStudyHubSearchParams(
      new URLSearchParams(
        'tab=skb&position=koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama&view=quiz&module=skb-apbn-04',
      ),
      SKB_VALID_POSITION_IDS_BY_AGENCY,
      SKB_LEGACY_SUPPORTING_IDS_BY_AGENCY,
    );
    expect(explicitPos).toEqual({
      tab: 'skb',
      topic: null,
      agencyId: 'koperasi',
      positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
      section: 'main',
      view: 'quiz',
      moduleId: 'skb-apbn-04',
    });

    // Legacy supporting bookmark gracefully opens supporting panel without breaking primary competency
    const legacySupportBookmark = parseStudyHubSearchParams(
      new URLSearchParams('tab=skb&agency=kemenkum&position=kemenkum-rumpun-umum'),
      SKB_VALID_POSITION_IDS_BY_AGENCY,
      SKB_LEGACY_SUPPORTING_IDS_BY_AGENCY,
    );
    expect(legacySupportBookmark.agencyId).toBe('kemenkum');
    expect(legacySupportBookmark.section).toBe('supporting');
    expect(
      getSkbPositionForAgency(legacySupportBookmark.agencyId, legacySupportBookmark.positionId).id,
    ).toBe('kemenkum-pranata-komputer-ahli-pertama');

    // URL serialization stays clean when agency has 1 target position
    expect(
      buildStudyHubSearchParams({
        tab: 'skb',
        agencyId: 'koperasi',
        positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
        includePositionParam: false,
      }),
    ).toEqual({ tab: 'skb', agency: 'koperasi' });

    // Search & study-group filtering within active primary competency
    const pranata = getSkbPositionForAgency('kemenkum', null);
    expect(filterSkbModulesByQuery(pranata, 'COBIT').map((m) => m.id)).toEqual(['skb-it-01']);
    expect(filterSkbModulesByQuery(pranata, 'LEFT JOIN').map((m) => m.id)).toEqual(['skb-it-03']);

    const apbn = getSkbPositionForAgency('koperasi', null);
    expect(filterSkbModulesByQuery(apbn, '', 'UMUM')).toHaveLength(3);
    expect(filterSkbModulesByQuery(apbn, '', 'KHUSUS')).toHaveLength(6);
    expect(filterSkbModulesByQuery(apbn, 'SP2D').map((m) => m.id)).toEqual(
      expect.arrayContaining(['skb-apbn-02', 'skb-apbn-04', 'skb-apbn-08']),
    );
  });
});
