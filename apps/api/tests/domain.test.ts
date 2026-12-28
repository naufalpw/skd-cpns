import fs from 'node:fs/promises';
import path from 'node:path';
import ExcelJS from 'exceljs';
import { describe, expect, it } from 'vitest';
import {
  normalizeSessionRuleName,
  parseOptionRationale,
  validateOptionWeightsForCategory,
  type Category,
  type RuleSnapshot,
} from '@skd/shared';
import { REPO_ROOT } from '../src/config/env';
import { loadRemadeSkdRecords } from '../src/db/seed-questions-remade';
import { loadRemadeHotsRecords } from '../src/db/seed-questions-hots-remade';
import { loadGapFill2026Questions } from '../src/db/seed-questions-gap-2026';
import {
  parseImportFile,
  validateImportRows,
  type SubTopicLookup,
} from '../src/domain/import-validator';
import {
  buildOptionOrder,
  orderQuestionsByCategoryBlocks,
  sampleStratifiedQuestions,
  type CandidateQuestion,
  type QuestionHistoryRecord,
  type SubTopicQuota,
} from '../src/domain/sampler';
import { calculateSessionScore } from '../src/domain/scoring';
import {
  computeExpiresAt,
  isExpiredPastGrace,
  isWithinSaveWindow,
} from '../src/domain/timer';
import { LocalStorageProvider } from '../src/services/storage.service';

// Deterministic linear congruential generator for reproducible unit tests
function makeSeededRng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('1. Stratified Blueprint Sampling & Priority Ordering', () => {
  it('fulfills exact 110-question SKD blueprint quotas across all sub-topics with zero duplicates', () => {
    const subTopicsSpec: Array<{ category: Category; code: string; quota: number }> = [
      { category: 'TWK', code: 'TWK_NASIONALISME', quota: 6 },
      { category: 'TWK', code: 'TWK_INTEGRITAS', quota: 6 },
      { category: 'TWK', code: 'TWK_BELA_NEGARA', quota: 6 },
      { category: 'TWK', code: 'TWK_PILAR_NEGARA', quota: 6 },
      { category: 'TWK', code: 'TWK_BAHASA_INDONESIA', quota: 6 },
      { category: 'TIU', code: 'TIU_VERBAL', quota: 12 },
      { category: 'TIU', code: 'TIU_NUMERIK', quota: 13 },
      { category: 'TIU', code: 'TIU_FIGURAL', quota: 10 },
      { category: 'TKP', code: 'TKP_PELAYANAN_PUBLIK', quota: 8 },
      { category: 'TKP', code: 'TKP_JEJARING_KERJA', quota: 7 },
      { category: 'TKP', code: 'TKP_SOSIAL_BUDAYA', quota: 7 },
      { category: 'TKP', code: 'TKP_TIK', quota: 8 },
      { category: 'TKP', code: 'TKP_PROFESIONALISME', quota: 8 },
      { category: 'TKP', code: 'TKP_ANTI_RADIKALISME', quota: 7 },
    ];

    const quotas: SubTopicQuota[] = subTopicsSpec.map((s) => ({
      category: s.category,
      subTopicId: `st-${s.code}`,
      subTopicCode: s.code,
      count: s.quota,
    }));

    const candidatesBySubTopic = new Map<string, CandidateQuestion[]>();
    for (const st of quotas) {
      const list: CandidateQuestion[] = [];
      for (let i = 1; i <= st.count + 5; i++) {
        list.push({
          id: `${st.subTopicCode}-q${i}`,
          questionGroupId: `${st.subTopicCode}-grp${i}`,
          category: st.category,
          subTopicId: st.subTopicId,
        });
      }
      candidatesBySubTopic.set(st.subTopicId, list);
    }

    const result = sampleStratifiedQuestions({
      quotas,
      candidatesBySubTopic,
      rng: makeSeededRng(42),
    });

    expect(result.shortfalls).toHaveLength(0);
    expect(result.selected).toHaveLength(110);

    // Verify category totals
    const countByCat = { TWK: 0, TIU: 0, TKP: 0 };
    const countBySt = new Map<string, number>();
    const uniqueGroups = new Set<string>();

    for (const q of result.selected) {
      countByCat[q.category]++;
      countBySt.set(q.subTopicId, (countBySt.get(q.subTopicId) ?? 0) + 1);
      uniqueGroups.add(q.questionGroupId);
    }

    expect(countByCat).toEqual({ TWK: 30, TIU: 35, TKP: 45 });
    expect(uniqueGroups.size).toBe(110);
    for (const q of quotas) {
      expect(countBySt.get(q.subTopicId)).toBe(q.count);
    }
  });

  it('strictly prioritizes Tier 1 (unseen) -> Tier 2 (previously wrong/weak) -> Tier 3 (previously correct, oldest first)', () => {
    const stId = 'st-TIU_NUMERIK';
    const candidates: CandidateQuestion[] = [
      { id: 'q-unseen-1', questionGroupId: 'g-unseen-1', category: 'TIU', subTopicId: stId },
      { id: 'q-unseen-2', questionGroupId: 'g-unseen-2', category: 'TIU', subTopicId: stId },
      { id: 'q-weak-1', questionGroupId: 'g-weak-1', category: 'TIU', subTopicId: stId },
      { id: 'q-mastered-old', questionGroupId: 'g-mastered-old', category: 'TIU', subTopicId: stId },
      { id: 'q-mastered-new', questionGroupId: 'g-mastered-new', category: 'TIU', subTopicId: stId },
    ];

    const history = new Map<string, QuestionHistoryRecord>([
      [
        'g-weak-1',
        {
          questionGroupId: 'g-weak-1',
          timesSeen: 1,
          lastScore: 0,
          isWeak: true,
          lastSeenAt: new Date('2026-12-20T10:00:00Z'),
        },
      ],
      [
        'g-mastered-old',
        {
          questionGroupId: 'g-mastered-old',
          timesSeen: 1,
          lastScore: 5,
          isWeak: false,
          lastSeenAt: new Date('2026-12-01T10:00:00Z'),
        },
      ],
      [
        'g-mastered-new',
        {
          questionGroupId: 'g-mastered-new',
          timesSeen: 1,
          lastScore: 5,
          isWeak: false,
          lastSeenAt: new Date('2026-12-20T12:00:00Z'),
        },
      ],
    ]);

    const res4 = sampleStratifiedQuestions({
      quotas: [{ category: 'TIU', subTopicId: stId, subTopicCode: 'TIU_NUMERIK', count: 4 }],
      candidatesBySubTopic: new Map([[stId, candidates]]),
      userHistory: history,
      rng: makeSeededRng(7),
    });

    const ids = res4.selected.map((s) => s.id);
    expect(ids).toHaveLength(4);
    // First 2 MUST be the 2 unseen questions
    expect(new Set(ids.slice(0, 2))).toEqual(new Set(['q-unseen-1', 'q-unseen-2']));
    // 3rd MUST be the previously wrong/weak question
    expect(ids[2]).toBe('q-weak-1');
    // 4th MUST be the oldest mastered question (not the newest mastered one)
    expect(ids[3]).toBe('q-mastered-old');
  });
});

describe('2. Option Shuffling Control (shuffle_options flag)', () => {
  const options = [
    { id: 'opt-A', displayOrder: 0 },
    { id: 'opt-B', displayOrder: 1 },
    { id: 'opt-C', displayOrder: 2 },
    { id: 'opt-D', displayOrder: 3 },
    { id: 'opt-E', displayOrder: 4 },
  ];

  it('strictly preserves canonical A-E order when shuffle_options is false', () => {
    for (let seed = 1; seed <= 25; seed++) {
      // Even if input array arrives out of order, canonical displayOrder is restored
      const scrambledInput = [options[3]!, options[0]!, options[4]!, options[1]!, options[2]!];
      const result = buildOptionOrder(scrambledInput, false, makeSeededRng(seed));
      expect(result).toEqual(['opt-A', 'opt-B', 'opt-C', 'opt-D', 'opt-E']);
    }
  });

  it('shuffles options while preserving all 5 option IDs when shuffle_options is true', () => {
    const distinctOrders = new Set<string>();
    for (let seed = 1; seed <= 20; seed++) {
      const result = buildOptionOrder(options, true, makeSeededRng(seed));
      expect(result).toHaveLength(5);
      expect(new Set(result)).toEqual(new Set(['opt-A', 'opt-B', 'opt-C', 'opt-D', 'opt-E']));
      distinctOrders.add(result.join(','));
    }
    expect(distinctOrders.size).toBeGreaterThan(5);
  });
});

describe('4. TWK/TIU/TKP Scoring, Passing Grades & Time Efficiency', () => {
  const snapshot: RuleSnapshot = {
    ruleId: 'rule-1',
    ruleName: 'SKD Contoh',
    mode: 'full_cat',
    effectivePeriod: 'Contoh',
    durationMinutes: 100,
    targetTotalQuestions: 6,
    actualTotalQuestions: 6,
    categories: {
      TWK: { targetCount: 2, actualCount: 2, passingGrade: 5, maxScore: 10 },
      TIU: { targetCount: 2, actualCount: 2, passingGrade: 10, maxScore: 10 },
      TKP: { targetCount: 2, actualCount: 2, passingGrade: 7, maxScore: 10 },
    },
  };

  it('calculates exact scores, passing grade pass/fail, and average time per category', () => {
    const result = calculateSessionScore(
      [
        // TWK: 1 correct (+5), 1 empty (0) -> score 5 (passes PG 5)
        { id: '1', category: 'TWK', selectedOptionId: 'o1', selectedOptionWeight: 5, isDoubtful: false, timeSpentSeconds: 30 },
        { id: '2', category: 'TWK', selectedOptionId: null, selectedOptionWeight: null, isDoubtful: true, timeSpentSeconds: 50 },
        // TIU: 1 correct (+5), 1 wrong (0) -> score 5 (fails PG 10!)
        { id: '3', category: 'TIU', selectedOptionId: 'o3', selectedOptionWeight: 5, isDoubtful: false, timeSpentSeconds: 40 },
        { id: '4', category: 'TIU', selectedOptionId: 'o4', selectedOptionWeight: 0, isDoubtful: false, timeSpentSeconds: 60 },
        // TKP: weight 5 + weight 3 -> score 8 (passes PG 7)
        { id: '5', category: 'TKP', selectedOptionId: 'o5', selectedOptionWeight: 5, isDoubtful: false, timeSpentSeconds: 20 },
        { id: '6', category: 'TKP', selectedOptionId: 'o6', selectedOptionWeight: 3, isDoubtful: false, timeSpentSeconds: 40 },
      ],
      snapshot,
    );

    expect(result.scoreTwk).toBe(5);
    expect(result.scoreTiu).toBe(5);
    expect(result.scoreTkp).toBe(8);
    expect(result.scoreTotal).toBe(18);

    expect(result.passedTwk).toBe(true);
    expect(result.passedTiu).toBe(false);
    expect(result.passedTkp).toBe(true);
    // Failing even 1 category must fail overall
    expect(result.passedOverall).toBe(false);

    expect(result.metricsSnapshot.answeredCount).toBe(5);
    expect(result.metricsSnapshot.unansweredCount).toBe(1);
    expect(result.metricsSnapshot.doubtfulCount).toBe(1);
    expect(result.metricsSnapshot.avgTimePerCategory.TWK.avgSeconds).toBe(40);
    expect(result.metricsSnapshot.avgTimePerCategory.TIU.avgSeconds).toBe(50);
    expect(result.metricsSnapshot.avgTimePerCategory.TKP.avgSeconds).toBe(30);
  });

  it('passes overall only when all three categories meet passing grades', () => {
    const result = calculateSessionScore(
      [
        { id: '1', category: 'TWK', selectedOptionId: 'o1', selectedOptionWeight: 5, isDoubtful: false, timeSpentSeconds: 20 },
        { id: '2', category: 'TWK', selectedOptionId: 'o2', selectedOptionWeight: 5, isDoubtful: false, timeSpentSeconds: 20 },
        { id: '3', category: 'TIU', selectedOptionId: 'o3', selectedOptionWeight: 5, isDoubtful: false, timeSpentSeconds: 30 },
        { id: '4', category: 'TIU', selectedOptionId: 'o4', selectedOptionWeight: 5, isDoubtful: false, timeSpentSeconds: 30 },
        { id: '5', category: 'TKP', selectedOptionId: 'o5', selectedOptionWeight: 4, isDoubtful: false, timeSpentSeconds: 25 },
        { id: '6', category: 'TKP', selectedOptionId: 'o6', selectedOptionWeight: 3, isDoubtful: false, timeSpentSeconds: 25 },
      ],
      snapshot,
    );

    expect(result.scoreTotal).toBe(27);
    expect(result.passedTwk).toBe(true);
    expect(result.passedTiu).toBe(true);
    expect(result.passedTkp).toBe(true);
    expect(result.passedOverall).toBe(true);
  });
});

describe('5. Server Timer & Grace Window Pure Logic', () => {
  it('accepts within expires_at + grace and rejects past grace', () => {
    const started = new Date('2026-12-21T08:00:00.000Z');
    const expires = computeExpiresAt(started, 900); // 15 min -> 08:15:00Z
    const grace = 5;

    expect(isWithinSaveWindow(new Date('2026-12-21T08:15:00.000Z'), expires, grace)).toBe(true);
    expect(isWithinSaveWindow(new Date('2026-12-21T08:15:05.000Z'), expires, grace)).toBe(true);
    expect(isWithinSaveWindow(new Date('2026-12-21T08:15:05.001Z'), expires, grace)).toBe(false);
    expect(isExpiredPastGrace(new Date('2026-12-21T08:15:06.000Z'), expires, grace)).toBe(true);
  });
});

describe('6. Bulk Import Strict Validator (CSV, XLSX, JSON)', () => {
  const storage = new LocalStorageProvider(path.join(REPO_ROOT, 'storage'));
  const subTopicsByCode = new Map<string, SubTopicLookup>([
    ['TWK_PILAR_NEGARA', { id: 'st-1', code: 'TWK_PILAR_NEGARA', category: 'TWK', name: 'Pilar Negara' }],
    ['TWK_INTEGRITAS', { id: 'st-2', code: 'TWK_INTEGRITAS', category: 'TWK', name: 'Integritas' }],
    ['TIU_FIGURAL', { id: 'st-3', code: 'TIU_FIGURAL', category: 'TIU', name: 'Figural' }],
    ['TIU_NUMERIK', { id: 'st-4', code: 'TIU_NUMERIK', category: 'TIU', name: 'Numerik' }],
    ['TKP_PROFESIONALISME', { id: 'st-5', code: 'TKP_PROFESIONALISME', category: 'TKP', name: 'Profesionalisme' }],
    ['TKP_PELAYANAN_PUBLIK', { id: 'st-6', code: 'TKP_PELAYANAN_PUBLIK', category: 'TKP', name: 'Pelayanan Publik' }],
  ]);

  it('validates the bundled CSV and JSON templates with zero errors', async () => {
    const csvBuf = await fs.readFile(path.join(REPO_ROOT, 'templates/questions-import-template.csv'));
    const csvRows = await parseImportFile(csvBuf, 'questions-import-template.csv', 'text/csv');
    const csvRes = await validateImportRows({ rows: csvRows, subTopicsByCode, storage });
    expect(csvRes.errors).toEqual([]);
    expect(csvRes.validRows).toHaveLength(3);
    expect(csvRes.validRows[0]?.applicableEditions).toEqual(['2019', '2024', '2026']);
    expect(csvRes.validRows[1]?.options[0]?.imageUrl).toBe(
      '/media/assets/figural/options/ser01-a.svg',
    );

    const jsonBuf = await fs.readFile(path.join(REPO_ROOT, 'templates/questions-import-template.json'));
    const jsonRows = await parseImportFile(jsonBuf, 'questions-import-template.json', 'application/json');
    const jsonRes = await validateImportRows({ rows: jsonRows, subTopicsByCode, storage });
    expect(jsonRes.errors).toEqual([]);
    expect(jsonRes.validRows).toHaveLength(3);
    expect(jsonRes.validRows[0]?.applicableEditions).toEqual(['2019', '2024', '2026']);
  });

  it('rejects duplicate TKP weights, TWK/TIU double keys, zero keys, sub-topic mismatch, and missing images with exact row errors', async () => {
    const badJson = JSON.stringify([
      // Row 1: TKP duplicate weight (1,2,3,4,4)
      {
        category: 'TKP',
        subTopicCode: 'TKP_PROFESIONALISME',
        stem: 'Contoh kasus TKP dengan bobot ganda pada opsi D dan E.',
        explanation: 'Pembahasan contoh TKP.',
        options: [
          { canonicalLabel: 'A', optionText: 'Opsi A', scoreWeight: 1 },
          { canonicalLabel: 'B', optionText: 'Opsi B', scoreWeight: 2 },
          { canonicalLabel: 'C', optionText: 'Opsi C', scoreWeight: 3 },
          { canonicalLabel: 'D', optionText: 'Opsi D', scoreWeight: 4 },
          { canonicalLabel: 'E', optionText: 'Opsi E', scoreWeight: 4 },
        ],
      },
      // Row 2: TWK double key (5,5,0,0,0)
      {
        category: 'TWK',
        subTopicCode: 'TWK_PILAR_NEGARA',
        stem: 'Contoh soal TWK dengan dua kunci bernilai 5.',
        explanation: 'Pembahasan contoh TWK.',
        options: [
          { canonicalLabel: 'A', optionText: 'Opsi A', scoreWeight: 5 },
          { canonicalLabel: 'B', optionText: 'Opsi B', scoreWeight: 5 },
          { canonicalLabel: 'C', optionText: 'Opsi C', scoreWeight: 0 },
          { canonicalLabel: 'D', optionText: 'Opsi D', scoreWeight: 0 },
          { canonicalLabel: 'E', optionText: 'Opsi E', scoreWeight: 0 },
        ],
      },
      // Row 3: TIU zero key + broken local image + sub-topic mismatch
      {
        category: 'TIU',
        subTopicCode: 'TWK_PILAR_NEGARA',
        stem: 'Contoh soal TIU tanpa kunci dan gambar hilang.',
        imageUrl: '/media/assets/figural/tidak-ada.svg',
        explanation: 'Pembahasan contoh TIU.',
        options: [
          { canonicalLabel: 'A', optionText: 'Opsi A', scoreWeight: 0 },
          { canonicalLabel: 'B', optionText: 'Opsi B', scoreWeight: 0 },
          { canonicalLabel: 'C', optionText: 'Opsi C', scoreWeight: 0 },
          { canonicalLabel: 'D', optionText: 'Opsi D', scoreWeight: 0 },
          { canonicalLabel: 'E', optionText: 'Opsi E', scoreWeight: 0 },
        ],
      },
    ]);

    const rows = await parseImportFile(Buffer.from(badJson, 'utf8'), 'invalid.json', 'application/json');
    const res = await validateImportRows({ rows, subTopicsByCode, storage });

    expect(res.validRows).toHaveLength(0);
    expect(res.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ row: 1, code: 'INVALID_TKP_WEIGHTS' }),
        expect.objectContaining({ row: 2, code: 'INVALID_TWK_TIU_WEIGHTS' }),
        expect.objectContaining({ row: 3, code: 'SUB_TOPIC_CATEGORY_MISMATCH' }),
        expect.objectContaining({ row: 3, code: 'IMAGE_NOT_FOUND' }),
        expect.objectContaining({ row: 3, code: 'INVALID_TWK_TIU_WEIGHTS' }),
      ]),
    );
  });

  it('parses and validates an Excel (.xlsx) workbook accurately', async () => {
    const wb = new ExcelJS.Workbook();
    const sheet = wb.addWorksheet('Soal');
    sheet.addRow([
      'category',
      'sub_topic_code',
      'stem',
      'image_url',
      'shuffle_options',
      'difficulty',
      'status',
      'explanation',
      'option_a_text',
      'option_a_weight',
      'option_b_text',
      'option_b_weight',
      'option_c_text',
      'option_c_weight',
      'option_d_text',
      'option_d_weight',
      'option_e_text',
      'option_e_weight',
    ]);
    sheet.addRow([
      'TIU',
      'TIU_NUMERIK',
      'Jika 2x = 14, berapa nilai x + 3?',
      '',
      'true',
      'easy',
      'published',
      'x = 7, maka x + 3 = 10.',
      '8',
      0,
      '9',
      0,
      '10',
      5,
      '11',
      0,
      '12',
      0,
    ]);

    const buf = Buffer.from(await wb.xlsx.writeBuffer());
    const rows = await parseImportFile(buf, 'valid.xlsx');
    const res = await validateImportRows({ rows, subTopicsByCode, storage });

    expect(res.errors).toEqual([]);
    expect(res.validRows).toHaveLength(1);
    expect(res.validRows[0]?.row).toBe(2);
    expect(res.validRows[0]?.category).toBe('TIU');
    expect(res.validRows[0]?.applicableEditions).toEqual(['2026']);
  });

  it('parses comma/semicolon-separated applicable_editions and rejects invalid edition codes', async () => {
    const json = JSON.stringify([
      {
        category: 'TWK',
        subTopicCode: 'TWK_PILAR_NEGARA',
        stem: 'Soal khusus kisi-kisi 2019 dan 2024.',
        applicableEditions: ['2019', '2024'],
        explanation: 'Pembahasan valid multi-edisi.',
        options: [
          { canonicalLabel: 'A', optionText: 'Benar', scoreWeight: 5 },
          { canonicalLabel: 'B', optionText: 'Salah 1', scoreWeight: 0 },
          { canonicalLabel: 'C', optionText: 'Salah 2', scoreWeight: 0 },
          { canonicalLabel: 'D', optionText: 'Salah 3', scoreWeight: 0 },
          { canonicalLabel: 'E', optionText: 'Salah 4', scoreWeight: 0 },
        ],
      },
      {
        category: 'TWK',
        subTopicCode: 'TWK_PILAR_NEGARA',
        stem: 'Soal dengan kode edisi terlalu pendek (invalid).',
        applicableEditions: ['X'],
        explanation: 'Pembahasan contoh.',
        options: [
          { canonicalLabel: 'A', optionText: 'Benar', scoreWeight: 5 },
          { canonicalLabel: 'B', optionText: 'Salah 1', scoreWeight: 0 },
          { canonicalLabel: 'C', optionText: 'Salah 2', scoreWeight: 0 },
          { canonicalLabel: 'D', optionText: 'Salah 3', scoreWeight: 0 },
          { canonicalLabel: 'E', optionText: 'Salah 4', scoreWeight: 0 },
        ],
      },
    ]);

    const rows = await parseImportFile(Buffer.from(json, 'utf8'), 'editions.json', 'application/json');
    const res = await validateImportRows({ rows, subTopicsByCode, storage });

    expect(res.validRows).toHaveLength(1);
    expect(res.validRows[0]?.applicableEditions).toEqual(['2019', '2024']);
    expect(res.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ row: 2, field: 'applicable_editions', code: 'INVALID_EDITIONS' }),
      ]),
    );
  });

  it('validates per-option imageUrl paths and rejects missing local option images', async () => {
    const json = JSON.stringify([
      {
        category: 'TIU',
        subTopicCode: 'TIU_FIGURAL',
        stem: 'Soal figural dengan gambar opsi valid.',
        imageUrl: '/media/assets/figural/figural-matriks-3x3-01.svg',
        explanation: 'Pembahasan figural valid.',
        options: [
          { canonicalLabel: 'A', optionText: 'Opsi A', imageUrl: '/media/assets/figural/options/mat01-a.svg', scoreWeight: 5 },
          { canonicalLabel: 'B', optionText: 'Opsi B', imageUrl: '/media/assets/figural/options/mat01-b.svg', scoreWeight: 0 },
          { canonicalLabel: 'C', optionText: 'Opsi C', imageUrl: '/media/assets/figural/options/mat01-c.svg', scoreWeight: 0 },
          { canonicalLabel: 'D', optionText: 'Opsi D', imageUrl: '/media/assets/figural/options/mat01-d.svg', scoreWeight: 0 },
          { canonicalLabel: 'E', optionText: 'Opsi E', imageUrl: '/media/assets/figural/options/mat01-e.svg', scoreWeight: 0 },
        ],
      },
      {
        category: 'TIU',
        subTopicCode: 'TIU_FIGURAL',
        stem: 'Soal figural dengan gambar opsi hilang.',
        explanation: 'Pembahasan contoh.',
        options: [
          { canonicalLabel: 'A', optionText: 'Opsi A', imageUrl: '/media/assets/figural/options/tidak-ada.svg', scoreWeight: 5 },
          { canonicalLabel: 'B', optionText: 'Opsi B', scoreWeight: 0 },
          { canonicalLabel: 'C', optionText: 'Opsi C', scoreWeight: 0 },
          { canonicalLabel: 'D', optionText: 'Opsi D', scoreWeight: 0 },
          { canonicalLabel: 'E', optionText: 'Opsi E', scoreWeight: 0 },
        ],
      },
    ]);

    const rows = await parseImportFile(Buffer.from(json, 'utf8'), 'opt-img.json', 'application/json');
    const res = await validateImportRows({ rows, subTopicsByCode, storage });

    expect(res.validRows).toHaveLength(1);
    expect(res.validRows[0]?.options[0]?.imageUrl).toBe('/media/assets/figural/options/mat01-a.svg');
    expect(res.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          row: 2,
          field: 'option_a_image_url',
          code: 'OPTION_IMAGE_NOT_FOUND',
        }),
      ]),
    );
  });
});

describe('6. Session Rule Name Normalization', () => {
  it('normalizes legacy Drill session names into everyday Indonesian Latihan labels', () => {
    expect(normalizeSessionRuleName('Drill Campuran SKD')).toBe('Latihan Soal SKD');
    expect(normalizeSessionRuleName('Drill Campuran SKD (CPNS 2026)')).toBe(
      'Latihan Soal SKD (CPNS 2026)',
    );
    expect(normalizeSessionRuleName('Drill Kategori TIU (CPNS 2024)')).toBe(
      'Latihan TIU (CPNS 2024)',
    );
    expect(normalizeSessionRuleName('Drill: TWK — Integritas (CPNS 2026)')).toBe(
      'Latihan TWK — Integritas (CPNS 2026)',
    );
    expect(normalizeSessionRuleName('Mode Latihan / Drill')).toBe('Latihan Soal SKD');
    expect(normalizeSessionRuleName('SKD CPNS 2026')).toBe('SKD CPNS 2026');
  });
});

describe('7. CAT BKN Category Block Ordering (TWK -> TIU -> TKP)', () => {
  it('groups mixed items strictly as TWK -> TIU -> TKP while shuffling within each block', () => {
    const mixed: Array<{ id: string; category: Category }> = [
      { id: 'tkp-1', category: 'TKP' },
      { id: 'tiu-1', category: 'TIU' },
      { id: 'twk-1', category: 'TWK' },
      { id: 'tkp-2', category: 'TKP' },
      { id: 'twk-2', category: 'TWK' },
      { id: 'tiu-2', category: 'TIU' },
      { id: 'twk-3', category: 'TWK' },
      { id: 'tiu-3', category: 'TIU' },
      { id: 'tkp-3', category: 'TKP' },
      { id: 'twk-4', category: 'TWK' },
    ];

    const ordered = orderQuestionsByCategoryBlocks(mixed, makeSeededRng(2026));
    expect(ordered).toHaveLength(mixed.length);
    expect(ordered.slice(0, 4).every((q) => q.category === 'TWK')).toBe(true);
    expect(ordered.slice(4, 7).every((q) => q.category === 'TIU')).toBe(true);
    expect(ordered.slice(7, 10).every((q) => q.category === 'TKP')).toBe(true);

    // Every item preserved without duplicates
    expect(new Set(ordered.map((q) => q.id)).size).toBe(mixed.length);
    // Shuffled inside TWK block (not identical to input TWK order across seed)
    const twkIds = ordered.slice(0, 4).map((q) => q.id);
    expect(twkIds).not.toEqual(['twk-1', 'twk-2', 'twk-3', 'twk-4']);
  });
});

describe('8. Option Rationale Formatting', () => {
  it('converts Tepat/Keliru em-dash rationales into Tepat / Tidak Tepat parenthetical form while leaving plain rationales intact', () => {
    expect(
      parseOptionRationale(
        'Tepat — merupakan inti kalimat utama pada paragraf deduktif tersebut.',
      ),
    ).toEqual({
      lead: 'Tepat',
      detail: 'merupakan inti kalimat utama pada paragraf deduktif tersebut',
    });

    expect(
      parseOptionRationale('Keliru — informasi tersebut tidak pernah disebutkan dalam paragraf.'),
    ).toEqual({
      lead: 'Tidak Tepat',
      detail: 'informasi tersebut tidak pernah disebutkan dalam paragraf',
    });

    expect(parseOptionRationale('Keliru — nilai $x = 5$.')).toEqual({
      lead: 'Tidak Tepat',
      detail: 'nilai $x = 5$',
    });

    expect(
      parseOptionRationale('Sesuai pola — bangun 3 sisi memiliki tepat 3 titik biru.'),
    ).toEqual({
      lead: 'Sesuai pola',
      detail: 'bangun 3 sisi memiliki tepat 3 titik biru',
    });

    expect(
      parseOptionRationale('Paling solutif, empatik, dan menjaga efektivitas layanan.'),
    ).toEqual({
      lead: null,
      detail: 'Paling solutif, empatik, dan menjaga efektivitas layanan.',
    });
  });
});

describe('9. Remade SKD Bank Integrity & KepmenPANRB 674/2026 Filtering', () => {
  const records = loadRemadeSkdRecords();

  it('loads all 1,100 remade questions across 10 packets with unique seedKeys and exact category distribution', () => {
    expect(records).toHaveLength(1100);

    const seenKeys = new Set<string>();
    const seenSignatures = new Set<string>();
    const byCategory: Record<Category, number> = { TWK: 0, TIU: 0, TKP: 0 };
    const byPacket = new Map<number, number>();

    for (const r of records) {
      expect(r.seedKey).toBeTruthy();
      expect(seenKeys.has(r.seedKey)).toBe(false);
      seenKeys.add(r.seedKey);

      const sig = `${r.stem.trim().toLowerCase().replace(/\s+/g, ' ')}||${r.options
        .map((o) => `${o.canonicalLabel}:${o.optionText.trim().toLowerCase().replace(/\s+/g, ' ')}`)
        .join('|')}`;
      expect(seenSignatures.has(sig), `Duplicate question signature in ${r.seedKey}`).toBe(false);
      seenSignatures.add(sig);

      byCategory[r.category]++;
      byPacket.set(r.paketNum, (byPacket.get(r.paketNum) ?? 0) + 1);
    }

    expect(byCategory).toEqual({ TWK: 300, TIU: 350, TKP: 450 });
    expect(byPacket.size).toBe(10);
    for (let p = 1; p <= 10; p++) {
      expect(byPacket.get(p)).toBe(110);
    }
  });

  it('strictly applies KepmenPANRB 674/2026 filtering (1,015 in 2026; 85 excluded to 2019/2024; 80 Anti-Radikalisme in 2024/2026)', () => {
    const in2026 = records.filter((r) => r.applicableEditions.includes('2026'));
    const excludedFrom2026 = records.filter((r) => !r.applicableEditions.includes('2026'));

    expect(in2026).toHaveLength(1015);
    expect(excludedFrom2026).toHaveLength(85);

    const excludedBySourceSub = new Map<string, number>();
    for (const r of excludedFrom2026) {
      expect(r.complies2026).toBe(false);
      expect(r.applicableEditions).toEqual(['2019', '2024']);
      excludedBySourceSub.set(r.sourceSub, (excludedBySourceSub.get(r.sourceSub) ?? 0) + 1);
    }
    expect(Object.fromEntries(excludedBySourceSub)).toEqual({
      Analogi: 44,
      'Figural Ketidaksamaan': 11,
      'Sejarah Kebangsaan': 30,
    });

    // Zero non-2026 source topics leak into edition 2026
    for (const r of in2026) {
      expect(r.complies2026).toBe(true);
      expect(['Analogi', 'Figural Ketidaksamaan', 'Sejarah Kebangsaan']).not.toContain(r.sourceSub);
    }

    // All 80 Anti-Radikalisme items belong strictly to 2024 & 2026 (never 2019)
    const antiRad = records.filter((r) => r.subTopicCode === 'TKP_ANTI_RADIKALISME');
    expect(antiRad).toHaveLength(80);
    for (const r of antiRad) {
      expect(r.applicableEditions).toEqual(['2024', '2026']);
      expect(r.applicableEditions).not.toContain('2019');
    }
  });

  it('validates weights, unique options, rationales A-E, figural visual blocks, and KaTeX math across all 1,100 remade questions', () => {
    const labels = ['A', 'B', 'C', 'D', 'E'] as const;
    let figural2026Count = 0;
    let numerik2026Count = 0;

    for (const r of records) {
      expect(r.stem.trim().length).toBeGreaterThanOrEqual(15);
      expect(r.explanation.trim().length).toBeGreaterThanOrEqual(20);
      expect(r.options).toHaveLength(5);

      const weights = r.options.map((o) => o.scoreWeight);
      const weightCheck = validateOptionWeightsForCategory(r.category, weights);
      expect(weightCheck.valid, `Invalid weights in ${r.seedKey}: ${weightCheck.error}`).toBe(true);

      const seenTexts = new Set<string>();
      r.options.forEach((opt, idx) => {
        expect(opt.canonicalLabel).toBe(labels[idx]);
        expect(opt.optionText.trim().length).toBeGreaterThan(0);
        expect(
          opt.rationale && opt.rationale.trim().length >= 8,
          `Missing rationale in ${r.seedKey} opt ${opt.canonicalLabel}`,
        ).toBe(true);

        const normText =
          r.subTopicCode === 'TWK_BAHASA_INDONESIA'
            ? opt.optionText.trim()
            : opt.optionText.trim().toLowerCase();
        expect(
          seenTexts.has(normText),
          `Duplicate option text in ${r.seedKey}: ${opt.optionText}`,
        ).toBe(false);
        seenTexts.add(normText);
      });

      if (r.applicableEditions.includes('2026') && r.subTopicCode === 'TIU_FIGURAL') {
        figural2026Count++;
        expect(r.stem, `Missing figural block in ${r.seedKey}`).toContain('```figural');
      }
      if (r.applicableEditions.includes('2026') && r.subTopicCode === 'TIU_NUMERIK') {
        numerik2026Count++;
        expect(r.explanation, `Missing KaTeX math in ${r.seedKey}`).toContain('$');
      }
    }

    expect(figural2026Count).toBe(26);
    expect(numerik2026Count).toBe(168);
  });
});

describe('10. Remade HOTS 2026 Bank Integrity & KepmenPANRB 674/2026 Filtering', () => {
  const hotsRecords = loadRemadeHotsRecords();

  it('loads all 60 original HOTS questions (20 TWK, 20 TIU, 20 TKP) with unique keys and signatures', () => {
    expect(hotsRecords).toHaveLength(60);

    const byCategory: Record<Category, number> = { TWK: 0, TIU: 0, TKP: 0 };
    const seenKeys = new Set<string>();
    const seenSigs = new Set<string>();

    for (const r of hotsRecords) {
      expect(seenKeys.has(r.seedKey)).toBe(false);
      seenKeys.add(r.seedKey);

      const sig = `${r.stem.trim().toLowerCase().replace(/\s+/g, ' ')}||${r.options
        .map((o) => `${o.canonicalLabel}:${o.optionText.trim().toLowerCase()}`)
        .join('|')}`;
      expect(seenSigs.has(sig), `Duplicate signature in ${r.seedKey}`).toBe(false);
      seenSigs.add(sig);

      byCategory[r.category]++;
    }

    expect(byCategory).toEqual({ TWK: 20, TIU: 20, TKP: 20 });
  });

  it('enforces KepmenPANRB 674/2026 filtering, valid weights, rationales A-E, and KaTeX math across all 60 HOTS items', () => {
    const labels = ['A', 'B', 'C', 'D', 'E'] as const;
    const in2026 = hotsRecords.filter((r) => r.applicableEditions.includes('2026'));
    const excluded = hotsRecords.filter((r) => !r.applicableEditions.includes('2026'));
    const antiRad = hotsRecords.filter((r) => r.subTopicCode === 'TKP_ANTI_RADIKALISME');

    expect(in2026).toHaveLength(57);
    expect(excluded.map((r) => r.seedKey).sort()).toEqual([
      'FH-TIU-01',
      'FH-TWK-14',
      'FH-TWK-15',
    ]);
    for (const r of excluded) {
      expect(r.complies2026).toBe(false);
      expect(r.applicableEditions).toEqual(['2019', '2024']);
    }

    expect(antiRad).toHaveLength(4);
    for (const r of antiRad) {
      expect(r.applicableEditions).toEqual(['2024', '2026']);
      expect(r.applicableEditions).not.toContain('2019');
    }

    let numerikCount = 0;
    for (const r of hotsRecords) {
      expect(r.stem.trim().length).toBeGreaterThanOrEqual(20);
      expect(r.explanation.trim().length).toBeGreaterThanOrEqual(40);
      expect(r.options).toHaveLength(5);

      const weightCheck = validateOptionWeightsForCategory(
        r.category,
        r.options.map((o) => o.scoreWeight),
      );
      expect(weightCheck.valid, `Invalid weights in ${r.seedKey}: ${weightCheck.error}`).toBe(true);

      const seenTexts = new Set<string>();
      r.options.forEach((opt, idx) => {
        expect(opt.canonicalLabel).toBe(labels[idx]);
        expect(opt.optionText.trim().length).toBeGreaterThan(0);
        expect(opt.rationale && opt.rationale.trim().length >= 15).toBe(true);
        if (r.category !== 'TKP') {
          if (opt.scoreWeight === 5) expect(opt.rationale).toMatch(/^Tepat — /);
          if (opt.scoreWeight === 0) expect(opt.rationale).toMatch(/^Keliru — /);
        }
        const norm =
          r.subTopicCode === 'TWK_BAHASA_INDONESIA'
            ? opt.optionText.trim()
            : opt.optionText.trim().toLowerCase();
        expect(seenTexts.has(norm), `Duplicate option in ${r.seedKey}`).toBe(false);
        seenTexts.add(norm);
      });

      if (r.subTopicCode === 'TIU_NUMERIK') {
        numerikCount++;
        expect(r.explanation, `Missing KaTeX in ${r.seedKey}`).toContain('$');
      }
      if (r.applicableEditions.includes('2026')) {
        expect(r.complies2026).toBe(true);
        expect(r.stem).not.toMatch(/ketidaksamaan|hubungan kata yang setara|analogi kata/i);
      }
    }

    expect(numerikCount).toBe(14);
  });
});

describe('11. Gap-Fill 2026 Bank & 15 Figural SVGs Integrity', () => {
  const gapQuestions = loadGapFill2026Questions();

  it('loads 60 original gap-fill questions with balanced answer keys, valid 15 SVG files, tables, and KaTeX', async () => {
    expect(gapQuestions).toHaveLength(60);

    const keyCounts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, E: 0 };
    const subCounts: Record<string, number> = {};
    const seenKeys = new Set<string>();
    let svgChecked = 0;

    for (const q of gapQuestions) {
      expect(q.seedKey).toMatch(/^GF-/);
      expect(seenKeys.has(q.seedKey)).toBe(false);
      seenKeys.add(q.seedKey);

      subCounts[q.subTopicCode] = (subCounts[q.subTopicCode] ?? 0) + 1;
      expect(q.options).toHaveLength(5);

      const weightCheck = validateOptionWeightsForCategory(
        q.category,
        q.options.map((o) => o.scoreWeight),
      );
      expect(weightCheck.valid, `Invalid weights in ${q.seedKey}`).toBe(true);

      const best = q.options.find((o) => o.scoreWeight === 5);
      expect(best).toBeTruthy();
      keyCounts[best!.canonicalLabel]! += 1;

      for (const opt of q.options) {
        expect(opt.rationale && opt.rationale.trim().length >= 15).toBe(true);
      }

      if (q.subTopicCode === 'TIU_NUMERIK') {
        expect(q.explanation).toContain('$');
        expect(q.stem).toContain('|');
      }

      if (q.subTopicCode === 'TIU_FIGURAL') {
        expect(q.shuffleOptions).toBe(false);
        expect(q.imageUrl).toMatch(/^\/media\/assets\/figural\/figural-.*\.svg$/);
        const rel = q.imageUrl!.replace(/^\/media\//, '');
        const fullPath = path.resolve(REPO_ROOT, 'storage', rel);
        const svgContent = await fs.readFile(fullPath, 'utf8');
        expect(svgContent).toContain('<svg');
        expect(svgContent).not.toMatch(/<script/i);
        svgChecked++;
      }
    }

    expect(svgChecked).toBe(15);
    expect(keyCounts).toEqual({ A: 12, B: 12, C: 12, D: 12, E: 12 });
    expect(subCounts).toEqual({
      TIU_FIGURAL: 15,
      TIU_VERBAL: 12,
      TIU_NUMERIK: 15,
      TWK_BAHASA_INDONESIA: 6,
      TWK_INTEGRITAS: 4,
      TWK_BELA_NEGARA: 4,
      TWK_NASIONALISME: 4,
    });
  });
});
