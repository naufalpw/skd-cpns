import crypto from 'node:crypto';
import { CATEGORIES, type Category } from '@skd/shared';

export type RandomFn = () => number;

function defaultCryptoRandom(): number {
  return crypto.randomInt(0, 1_000_000_000) / 1_000_000_000;
}

export function fisherYatesShuffle<T>(items: readonly T[], rng: RandomFn = defaultCryptoRandom): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  return arr;
}

export interface CandidateQuestion {
  id: string;
  questionGroupId: string;
  category: Category;
  subTopicId: string;
}

export interface QuestionHistoryRecord {
  questionGroupId: string;
  timesSeen: number;
  lastScore: number;
  isWeak: boolean;
  lastSeenAt: Date;
}

export interface SubTopicQuota {
  category: Category;
  subTopicId: string;
  subTopicCode: string;
  count: number;
}

export interface StratifiedSampleResult {
  selected: CandidateQuestion[];
  shortfalls: Array<{
    category: Category;
    subTopicCode: string;
    requested: number;
    actual: number;
  }>;
}

/**
 * Stratified blueprint sampling without ORDER BY RANDOM():
 * For each sub-topic quota, prioritizes:
 *   Tier 1: Unseen logical questions (not in userHistory)
 *   Tier 2: Previously wrong / weak questions (lowest score & oldest seen first)
 *   Tier 3: Previously answered correctly (oldest seen first)
 * Never duplicates the same questionGroupId within a single session.
 */
export function sampleStratifiedQuestions(params: {
  quotas: SubTopicQuota[];
  candidatesBySubTopic: Map<string, CandidateQuestion[]>;
  userHistory?: Map<string, QuestionHistoryRecord>;
  rng?: RandomFn;
}): StratifiedSampleResult {
  const { quotas, candidatesBySubTopic, rng = defaultCryptoRandom } = params;
  const userHistory = params.userHistory ?? new Map<string, QuestionHistoryRecord>();

  const selected: CandidateQuestion[] = [];
  const usedGroupIds = new Set<string>();
  const shortfalls: StratifiedSampleResult['shortfalls'] = [];

  for (const quota of quotas) {
    if (quota.count <= 0) continue;

    const rawCandidates = (candidatesBySubTopic.get(quota.subTopicId) ?? []).filter(
      (c) => !usedGroupIds.has(c.questionGroupId),
    );

    const tier1Unseen: CandidateQuestion[] = [];
    const tier2Weak: Array<{ candidate: CandidateQuestion; history: QuestionHistoryRecord }> = [];
    const tier3Mastered: Array<{ candidate: CandidateQuestion; history: QuestionHistoryRecord }> = [];

    for (const candidate of rawCandidates) {
      const hist = userHistory.get(candidate.questionGroupId);
      if (!hist) {
        tier1Unseen.push(candidate);
      } else if (hist.isWeak) {
        tier2Weak.push({ candidate, history: hist });
      } else {
        tier3Mastered.push({ candidate, history: hist });
      }
    }

    // Shuffle Tier 1 completely so fresh questions vary fairly across sessions
    const orderedTier1 = fisherYatesShuffle(tier1Unseen, rng);

    // Tier 2: Shuffle first for tie-breaking, then sort by lowest score asc, then oldest seen asc
    const orderedTier2 = fisherYatesShuffle(tier2Weak, rng)
      .sort((a, b) => {
        if (a.history.lastScore !== b.history.lastScore) {
          return a.history.lastScore - b.history.lastScore;
        }
        return a.history.lastSeenAt.getTime() - b.history.lastSeenAt.getTime();
      })
      .map((entry) => entry.candidate);

    // Tier 3: Shuffle first for tie-breaking, then sort by oldest seen asc
    const orderedTier3 = fisherYatesShuffle(tier3Mastered, rng)
      .sort((a, b) => a.history.lastSeenAt.getTime() - b.history.lastSeenAt.getTime())
      .map((entry) => entry.candidate);

    const ranked = [...orderedTier1, ...orderedTier2, ...orderedTier3];
    const picked = ranked.slice(0, quota.count);

    for (const item of picked) {
      if (!usedGroupIds.has(item.questionGroupId)) {
        usedGroupIds.add(item.questionGroupId);
        selected.push(item);
      }
    }

    if (picked.length < quota.count) {
      shortfalls.push({
        category: quota.category,
        subTopicCode: quota.subTopicCode,
        requested: quota.count,
        actual: picked.length,
      });
    }
  }

  return { selected, shortfalls };
}

/**
 * Orders sampled questions into official CAT BKN category blocks (TWK -> TIU -> TKP),
 * while shuffling questions within each category block so sub-topics are naturally mixed.
 */
export function orderQuestionsByCategoryBlocks<T extends { category: Category }>(
  items: readonly T[],
  rng: RandomFn = defaultCryptoRandom,
): T[] {
  const byCategory: Record<Category, T[]> = {
    TWK: [],
    TIU: [],
    TKP: [],
  };

  for (const item of items) {
    byCategory[item.category].push(item);
  }

  const ordered: T[] = [];
  for (const cat of CATEGORIES) {
    ordered.push(...fisherYatesShuffle(byCategory[cat], rng));
  }

  return ordered;
}

/**
 * Builds the immutable option_order snapshot for a question item.
 * Respects shuffleOptions=false strictly (canonical displayOrder A..E).
 */
export function buildOptionOrder(
  options: ReadonlyArray<{ id: string; displayOrder: number }>,
  shuffleOptions: boolean,
  rng: RandomFn = defaultCryptoRandom,
): string[] {
  const canonical = [...options]
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((o) => o.id);

  if (!shuffleOptions) {
    return canonical;
  }

  return fisherYatesShuffle(canonical, rng);
}
