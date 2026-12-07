import { mkdir, rename, writeFile } from 'node:fs/promises';
import { PATTERNS_SITE, parsePatternsIndex } from '../src/lib/patterns.ts';

// Saves the patterns site's index for the "Patterns used here" links on project pages. The saved
// copy is committed, so when the patterns site cannot be read the build keeps that copy instead
// of failing: the links are an extra, never a reason to hold back a release.
const destination = new URL('../src/data/patterns-index.json', import.meta.url);
const temporary = new URL('../src/data/patterns-index.json.tmp', import.meta.url);

try {
	const response = await fetch(`${PATTERNS_SITE}/index.json`, {
		headers: { Accept: 'application/json', 'User-Agent': 'jg-abreu-portfolio-build' },
		signal: AbortSignal.timeout(10_000),
		redirect: 'error',
	});
	if (!response.ok) throw new Error(`answered ${response.status}`);
	const body = await response.text();
	if (body.length > 500_000) throw new Error('response too large');
	// Saved as published; the project page runs the same check on it at build time.
	const raw: unknown = JSON.parse(body);
	const index = parsePatternsIndex(raw);
	if (index === null) throw new Error('index is malformed');
	await mkdir(new URL('../src/data/', import.meta.url), { recursive: true });
	await writeFile(temporary, `${JSON.stringify(raw, null, 2)}\n`, 'utf8');
	await rename(temporary, destination);
	console.log(`[patterns-snapshot] ${index.length} pages`);
} catch (error) {
	console.warn(`[patterns-snapshot] Keeping the saved index: ${error instanceof Error ? error.message : error}`);
}
