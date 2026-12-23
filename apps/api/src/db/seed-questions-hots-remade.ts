import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../config/env';
import type { SeedQuestion } from './seed-data';

export interface RemadeHotsRecord extends SeedQuestion {
  seedKey: string;
  applicableEditions: string[];
  sourceNum: number;
  complies2026: boolean;
}

const HOTS_REMADE_DIR = path.resolve(
  REPO_ROOT,
  'apps',
  'api',
  'src',
  'db',
  'data',
  'remade-hots-2026',
);

export function loadRemadeHotsRecords(): RemadeHotsRecord[] {
  if (!fs.existsSync(HOTS_REMADE_DIR)) {
    return [];
  }

  const files = fs
    .readdirSync(HOTS_REMADE_DIR)
    .filter((name) => /^fungsional-hots-\d+\.json$/i.test(name))
    .sort();

  const records: RemadeHotsRecord[] = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(HOTS_REMADE_DIR, file), 'utf8');
    const parsed = JSON.parse(raw) as RemadeHotsRecord[];
    for (const item of parsed) {
      records.push(item);
    }
  }
  return records;
}

export function loadRemadeHotsQuestions(): SeedQuestion[] {
  return loadRemadeHotsRecords().map(
    ({
      seedKey,
      category,
      subTopicCode,
      applicableEditions,
      stem,
      imageUrl,
      imageAlt,
      shuffleOptions,
      difficulty,
      explanation,
      options,
    }) => ({
      seedKey,
      category,
      subTopicCode,
      applicableEditions,
      stem,
      imageUrl,
      imageAlt,
      shuffleOptions,
      difficulty,
      explanation,
      options,
    }),
  );
}
