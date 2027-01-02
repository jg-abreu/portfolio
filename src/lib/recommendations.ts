export const sectionKinds = ['BOOKS', 'ITEMS', 'LINK'] as const;
export const bookGroups = ['TECHNICAL', 'NON_TECHNICAL'] as const;
export const readLanguages = ['PT', 'EN'] as const;

export type SectionKind = typeof sectionKinds[number];
export type BookGroup = typeof bookGroups[number];
export type ReadLanguage = typeof readLanguages[number];
export type RecommendationCopy = { title: string; description: string; imageAlt: string };
/** One recommendation: `image` is a file in src/assets/recommendations/, or the cover comes from Google Books. */
export type Recommendation = {
  slug: string;
  image: string;
  googleBooksId?: string;
  url: string;
  rating: number;
  bookGroup: BookGroup | null;
  readIn: ReadLanguage | null;
  subtitle: string;
  en: RecommendationCopy;
  pt: RecommendationCopy;
};
export type SectionTitle = { title: string; description: string };
export type PublicSection = { slug: string; kind: SectionKind; url: string; en: SectionTitle; pt: SectionTitle; items: Recommendation[] };
/** The contents of src/content/recommendations.json. */
export type Recommendations = { sections: PublicSection[] };

export function starFill(rating: number, star: number): 'full' | 'half' | 'empty' {
  return rating >= star ? 'full' : rating >= star - 0.5 ? 'half' : 'empty';
}

export function linkHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function isAmazon(url: string): boolean {
  return /(^|\.)amazon\.[a-z.]+$|(^|\.)amzn\.(to|eu)$|^a\.co$/.test(linkHost(url));
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function text(value: unknown, max: number, required = true): value is string {
  return typeof value === 'string' && value.length <= max && (!required || value.trim().length > 0);
}

function parseCopy(value: unknown): RecommendationCopy {
  if (!record(value) || !text(value.title, 150) || !text(value.description, 300) || !text(value.imageAlt, 200, false))
    throw new Error('Incomplete recommendation translation');
  return { title: value.title, description: value.description, imageAlt: value.imageAlt };
}

function parseTitle(value: unknown): SectionTitle {
  const description = record(value) ? value.description ?? '' : '';
  if (!record(value) || !text(value.title, 80) || !text(description, 200, false)) throw new Error('Invalid section title');
  return { title: value.title, description };
}

export function safeLink(value: unknown): value is string {
  if (!text(value, 1000, false)) return false;
  if (value === '') return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

function parseItem(item: unknown, kind: SectionKind, slugs: Set<string>): Recommendation {
  if (!record(item)) throw new Error('Invalid recommendation');
  const googleBooksId = item.googleBooksId ?? '';
  const image = item.image ?? '';
  const url = item.url ?? '';
  const subtitle = item.subtitle ?? '';
  const book = kind === 'BOOKS';
  const rating = book ? Number(item.rating) : Number(item.rating ?? 0);
  const readIn = item.readIn ?? null;
  if (!text(googleBooksId, 100, false) || (googleBooksId !== '' && !/^[A-Za-z0-9_-]{1,100}$/.test(googleBooksId))
    || !text(item.slug, 100) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)
    || !text(image, 104, false) || !/^(?:|[a-z0-9]+(?:-[a-z0-9]+)*\.png)$/.test(image)
    || (googleBooksId !== '' && (image !== '' || !book)) || (book && googleBooksId === '' && image === '')
    || !safeLink(url) || !Number.isFinite(rating) || !text(subtitle, 150, false)
    || (book ? typeof item.rating !== 'number' || rating < 0.5 || rating > 5 || rating * 2 !== Math.round(rating * 2)
      || !bookGroups.includes(item.bookGroup as BookGroup) || (readIn !== null && !readLanguages.includes(readIn as ReadLanguage))
      : rating !== 0 || (item.bookGroup ?? null) !== null || readIn !== null)
    || slugs.has(item.slug))
    throw new Error('Invalid or duplicate recommendation');
  slugs.add(item.slug);
  return { slug: item.slug, image, ...(googleBooksId ? { googleBooksId } : {}), url, rating,
    bookGroup: book ? item.bookGroup as BookGroup : null, readIn: book ? readIn as ReadLanguage | null : null,
    subtitle, en: parseCopy(item.en), pt: parseCopy(item.pt) };
}

/** Checks src/content/recommendations.json; anything it does not know is left out. */
export function parseRecommendations(value: unknown): Recommendations {
  if (!record(value) || !Array.isArray(value.sections) || value.sections.length > 50)
    throw new Error('Invalid recommendations file');
  const slugs = new Set<string>();
  const sectionSlugs = new Set<string>();
  let total = 0;
  const sections = value.sections.map((section: unknown): PublicSection => {
    if (!record(section) || !sectionKinds.includes(section.kind as SectionKind) || !Array.isArray(section.items))
      throw new Error('Invalid recommendation section');
    const kind = section.kind as SectionKind;
    const url = section.url ?? '';
    if (!text(section.slug, 60) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(section.slug) || sectionSlugs.has(section.slug) || !safeLink(url)
      || (kind === 'LINK' ? url === '' || section.items.length > 0 : url !== '' || section.items.length === 0)
      || (total += section.items.length) > 500) throw new Error('Invalid recommendation section');
    sectionSlugs.add(section.slug);
    return { slug: section.slug, kind, url, en: parseTitle(section.en), pt: parseTitle(section.pt),
      items: section.items.map(item => parseItem(item, kind, slugs)) };
  });
  return { sections };
}
