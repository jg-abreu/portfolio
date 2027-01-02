import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseRecommendations, type Recommendations } from './recommendations';

/** The recommendations in src/content/recommendations.json; a mistake in the file fails the build. */
export function getRecommendations(): Recommendations {
  return parseRecommendations(JSON.parse(readFileSync(join(process.cwd(), 'src/content/recommendations.json'), 'utf8')));
}
