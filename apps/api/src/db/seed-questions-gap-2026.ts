import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../config/env';
import type { SeedQuestion } from './seed-data';

const GAP_FILL_2026_FILE = path.resolve(
  REPO_ROOT,
  'apps',
  'api',
  'src',
  'db',
  'data',
  'remade-gap-2026',
  'skd-gap-fill-2026.json',
);

export function loadGapFill2026Questions(): SeedQuestion[] {
  if (!fs.existsSync(GAP_FILL_2026_FILE)) {
    return [];
  }

  const raw = fs.readFileSync(GAP_FILL_2026_FILE, 'utf8');
  const parsed = JSON.parse(raw) as SeedQuestion[];

  return parsed.map(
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
