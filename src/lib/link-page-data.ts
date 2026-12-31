import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseLinkPage, type LinkPage } from './link-page.ts';

/** The links of /links, in src/content/links.json; a mistake in the file fails the build. */
export function getLinkPage(): LinkPage {
  const page = parseLinkPage(JSON.parse(readFileSync(join(process.cwd(), 'src/content/links.json'), 'utf8')));
  if (!page) throw new Error('src/content/links.json is not a valid list of links');
  return page;
}
