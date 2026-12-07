import assert from 'node:assert/strict';
import test from 'node:test';
import { parsePatternsIndex, patternUrl, patternsForProject } from '../src/lib/patterns.ts';

const page = (slug: string, kind: string, portfolioIds: (string | undefined)[]) => ({
	slug,
	kind,
	title: { pt: `${slug} pt`, en: `${slug} en` },
	projects: portfolioIds.map((portfolioId) => ({ repo: 'portfolio', ...(portfolioId ? { portfolioId } : {}) })),
});

test('a valid index parses and keeps only the fields the portfolio uses', () => {
	const index = parsePatternsIndex([{ ...page('observer', 'pattern', ['portfolio-api']), extra: 1 }]);
	assert.deepEqual(index, [{ slug: 'observer', kind: 'pattern', title: { pt: 'observer pt', en: 'observer en' }, portfolioIds: ['portfolio-api'] }]);
});

test('anything that is not a list of well-formed pages is rejected', () => {
	assert.equal(parsePatternsIndex({}), null);
	assert.equal(parsePatternsIndex([{ slug: 'x' }]), null);
	assert.equal(parsePatternsIndex([page('Bad Slug', 'pattern', ['a'])]), null);
	assert.equal(parsePatternsIndex([page('x', 'other', ['a'])]), null);
	assert.equal(parsePatternsIndex([{ ...page('x', 'pattern', ['a']), title: { pt: 'x' } }]), null);
});

test('projects without a portfolio page are ignored', () => {
	assert.deepEqual(parsePatternsIndex([page('state', 'pattern', [undefined])])?.[0].portfolioIds, []);
});

test('a project gets its patterns first, then its system designs, in index order', () => {
	const index = parsePatternsIndex([
		page('rate-limiter', 'system-design', ['portfolio-api']),
		page('observer', 'pattern', ['portfolio-api']),
		page('state', 'pattern', ['tutoring-management-system']),
		page('strategy', 'pattern', ['portfolio-api', 'tutoring-management-system']),
	])!;
	assert.deepEqual(patternsForProject(index, 'portfolio-api').map((p) => p.slug), ['observer', 'strategy', 'rate-limiter']);
	assert.deepEqual(patternsForProject(index, 'tutoring-management-system').map((p) => p.slug), ['state', 'strategy']);
	assert.deepEqual(patternsForProject(index, 'unknown'), []);
});

test('links keep the reader on the same language', () => {
	assert.equal(patternUrl('pt', 'observer'), 'https://patterns.joaoabreu.dev/pt/observer/');
	assert.equal(patternUrl('en', 'db-queue-retry'), 'https://patterns.joaoabreu.dev/en/db-queue-retry/');
});
