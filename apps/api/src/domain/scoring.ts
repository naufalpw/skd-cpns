import type { Category, RuleSnapshot, SessionMetricsSnapshot } from '@skd/shared';

export interface ScoreableItem {
  id: string;
  category: Category;
  selectedOptionId: string | null;
  selectedOptionWeight: number | null;
  isDoubtful: boolean;
  timeSpentSeconds: number;
}

export interface ComputedSessionScore {
  itemScores: Array<{ id: string; awardedScore: number }>;
  scoreTwk: number;
  scoreTiu: number;
  scoreTkp: number;
  scoreTotal: number;
  passedTwk: boolean | null;
  passedTiu: boolean | null;
  passedTkp: boolean | null;
  passedOverall: boolean | null;
  metricsSnapshot: SessionMetricsSnapshot;
}

export function computeAwardedScore(
  category: Category,
  selectedOptionWeight: number | null,
): number {
  if (selectedOptionWeight === null || selectedOptionWeight === undefined) {
    return 0;
  }
  if (category === 'TWK' || category === 'TIU') {
    return selectedOptionWeight === 5 ? 5 : 0;
  }
  // TKP: 1..5
  return Math.max(0, Math.min(5, selectedOptionWeight));
}

export function isWeakItemScore(category: Category, awardedScore: number): boolean {
  if (category === 'TWK' || category === 'TIU') {
    return awardedScore < 5;
  }
  // TKP: scores <= 3 indicate room for significant improvement
  return awardedScore <= 3;
}

export function calculateSessionScore(
  items: readonly ScoreableItem[],
  ruleSnapshot: RuleSnapshot,
): ComputedSessionScore {
  let scoreTwk = 0;
  let scoreTiu = 0;
  let scoreTkp = 0;

  let answeredCount = 0;
  let unansweredCount = 0;
  let doubtfulCount = 0;
  let totalTimeSpentSeconds = 0;

  const timeByCat: Record<Category, { questionCount: number; totalSeconds: number }> = {
    TWK: { questionCount: 0, totalSeconds: 0 },
    TIU: { questionCount: 0, totalSeconds: 0 },
    TKP: { questionCount: 0, totalSeconds: 0 },
  };

  const itemScores: Array<{ id: string; awardedScore: number }> = [];

  for (const item of items) {
    const awardedScore = computeAwardedScore(item.category, item.selectedOptionWeight);
    itemScores.push({ id: item.id, awardedScore });

    if (item.category === 'TWK') scoreTwk += awardedScore;
    else if (item.category === 'TIU') scoreTiu += awardedScore;
    else scoreTkp += awardedScore;

    if (item.selectedOptionId) answeredCount++;
    else unansweredCount++;

    if (item.isDoubtful) doubtfulCount++;

    const spent = Math.max(0, item.timeSpentSeconds);
    totalTimeSpentSeconds += spent;
    timeByCat[item.category].questionCount += 1;
    timeByCat[item.category].totalSeconds += spent;
  }

  const scoreTotal = scoreTwk + scoreTiu + scoreTkp;

  const isScoredExam = ruleSnapshot.mode === 'full_cat' || ruleSnapshot.mode === 'mini_tryout';

  const evalCategoryPass = (cat: Category, score: number): boolean | null => {
    const catSnap = ruleSnapshot.categories[cat];
    if (!isScoredExam) {
      return null;
    }
    return score >= catSnap.passingGrade;
  };

  const passedTwk = evalCategoryPass('TWK', scoreTwk);
  const passedTiu = evalCategoryPass('TIU', scoreTiu);
  const passedTkp = evalCategoryPass('TKP', scoreTkp);

  const passedOverall =
    isScoredExam && passedTwk !== null && passedTiu !== null && passedTkp !== null
      ? passedTwk && passedTiu && passedTkp
      : null;

  const round1 = (n: number) => Math.round(n * 10) / 10;

  const metricsSnapshot: SessionMetricsSnapshot = {
    answeredCount,
    unansweredCount,
    doubtfulCount,
    totalTimeSpentSeconds,
    avgTimePerCategory: {
      TWK: {
        questionCount: timeByCat.TWK.questionCount,
        totalSeconds: timeByCat.TWK.totalSeconds,
        avgSeconds:
          timeByCat.TWK.questionCount > 0
            ? round1(timeByCat.TWK.totalSeconds / timeByCat.TWK.questionCount)
            : 0,
      },
      TIU: {
        questionCount: timeByCat.TIU.questionCount,
        totalSeconds: timeByCat.TIU.totalSeconds,
        avgSeconds:
          timeByCat.TIU.questionCount > 0
            ? round1(timeByCat.TIU.totalSeconds / timeByCat.TIU.questionCount)
            : 0,
      },
      TKP: {
        questionCount: timeByCat.TKP.questionCount,
        totalSeconds: timeByCat.TKP.totalSeconds,
        avgSeconds:
          timeByCat.TKP.questionCount > 0
            ? round1(timeByCat.TKP.totalSeconds / timeByCat.TKP.questionCount)
            : 0,
      },
    },
  };

  return {
    itemScores,
    scoreTwk,
    scoreTiu,
    scoreTkp,
    scoreTotal,
    passedTwk,
    passedTiu,
    passedTkp,
    passedOverall,
    metricsSnapshot,
  };
}
