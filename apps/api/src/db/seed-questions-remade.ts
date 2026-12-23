import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../config/env';
import type { SeedQuestion } from './seed-data';

export interface RemadeBankRecord extends SeedQuestion {
  seedKey: string;
  applicableEditions: string[];
  sourceId: string;
  paketNum: number;
  orderInPaket: number;
  sourceSub: string;
  complies2026: boolean;
}

const REMADE_DIR = path.resolve(REPO_ROOT, 'apps', 'api', 'src', 'db', 'data', 'remade-skd');

export function loadRemadeSkdRecords(): RemadeBankRecord[] {
  if (!fs.existsSync(REMADE_DIR)) {
    return [];
  }

  const files = fs
    .readdirSync(REMADE_DIR)
    .filter((name) => /^paket-\d+\.json$/i.test(name))
    .sort();

  const records: RemadeBankRecord[] = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(REMADE_DIR, file), 'utf8');
    const parsed = JSON.parse(raw) as RemadeBankRecord[];
    for (const item of parsed) {
      records.push(item);
    }
  }
  return records;
}

export function loadRemadeSkdQuestions(): SeedQuestion[] {
  return loadRemadeSkdRecords().map(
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
