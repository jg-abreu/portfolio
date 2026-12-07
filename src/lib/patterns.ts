// Pages of patterns.joaoabreu.dev that use one of the portfolio's projects. The list comes from that
// site's /index.json, saved to src/data/patterns-index.json by scripts/patterns-snapshot.ts.

export const PATTERNS_SITE = 'https://patterns.joaoabreu.dev';

export type PatternKind = 'pattern' | 'system-design';

export interface PatternPage {
	slug: string;
	kind: PatternKind;
	title: { pt: string; en: string };
	/** Ids of the portfolio project pages this pattern page draws on. */
	portfolioIds: string[];
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const KINDS: readonly PatternKind[] = ['pattern', 'system-design'];

const text = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '';

/** The index as the patterns site publishes it, or null if any page in it is malformed. */
export function parsePatternsIndex(raw: unknown): PatternPage[] | null {
	if (!Array.isArray(raw)) return null;
	const pages: PatternPage[] = [];
	for (const item of raw) {
		if (typeof item !== 'object' || item === null) return null;
		const { slug, kind, title, projects } = item as Record<string, unknown>;
		if (!text(slug) || !SLUG.test(slug)) return null;
		if (!KINDS.includes(kind as PatternKind)) return null;
		if (typeof title !== 'object' || title === null) return null;
		const { pt, en } = title as Record<string, unknown>;
		if (!text(pt) || !text(en)) return null;
		if (!Array.isArray(projects)) return null;
		const portfolioIds: string[] = [];
		for (const project of projects) {
			if (typeof project !== 'object' || project === null) return null;
			const { portfolioId } = project as Record<string, unknown>;
			if (portfolioId === undefined) continue;
			if (!text(portfolioId)) return null;
			portfolioIds.push(portfolioId);
		}
		pages.push({ slug, kind: kind as PatternKind, title: { pt, en }, portfolioIds });
	}
	return pages;
}

/** The pages that use a project: design patterns first, then system designs, each in index order. */
export function patternsForProject(index: PatternPage[], projectId: string): PatternPage[] {
	const used = index.filter((page) => page.portfolioIds.includes(projectId));
	return KINDS.flatMap((kind) => used.filter((page) => page.kind === kind));
}

export function patternUrl(locale: 'pt' | 'en', slug: string): string {
	return `${PATTERNS_SITE}/${locale}/${slug}/`;
}
