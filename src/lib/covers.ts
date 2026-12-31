import type { ImageMetadata } from 'astro';

const files = import.meta.glob<ImageMetadata>('../assets/case-studies/*', { eager: true, import: 'default' });

const byName = new Map(Object.entries(files).map(([path, image]) => [path.slice(path.lastIndexOf('/') + 1), image]));

/** Cover image by its file name in src/assets/case-studies/. */
export function projectCover(name: string | undefined): ImageMetadata | undefined {
  return name ? byName.get(name) : undefined;
}
