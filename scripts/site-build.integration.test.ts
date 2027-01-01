import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { SHOW_BLOG, SHOW_PLUGINS, SHOW_PRACTICE } from '../src/lib/flags.ts';

function run(args: string[], env = process.env) {
  return new Promise<void>((resolve, reject) => {
    const child = spawn(process.execPath, args, { env, stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    child.stdout.on('data', value => { output += value; });
    child.stderr.on('data', value => { output += value; });
    child.on('error', reject);
    child.on('close', code => code === 0 ? resolve() : reject(new Error(output)));
  });
}

test('builds bilingual project, recommendation, link and blog pages from the files in the repository', async () => {
  const blogPath = 'src/data/blog-snapshot.json';
  const previousBlog = await readFile(blogPath, 'utf8').catch(() => '{"schemaVersion":1,"articles":[]}');
  const article = { title: 'Local article integration test', url: 'https://dev.to/joao_abreu/local-article-test',
    description: 'An article without a runtime DEV request', image: null, publishedAt: '2026-11-13',
    tags: ['java'], readingMinutes: 2, slug: 'local-article-test', bodyMarkdown: '## Full article\n\n**Local Markdown body**' };
  const projects = [...(await readFile('src/content/projects.yaml', 'utf8')).matchAll(/^- id:\s*([a-z0-9-]+)\s*$/gm)].map(match => match[1]!);
  const { sections } = JSON.parse(await readFile('src/content/recommendations.json', 'utf8')) as
    { sections: { slug: string; kind: string; items: { image?: string }[] }[] };
  const { links } = JSON.parse(await readFile('src/content/links.json', 'utf8')) as { links: unknown[] };
  assert.ok(projects.length > 0);
  try {
    await writeFile(blogPath, JSON.stringify({ schemaVersion: 1, articles: [article] }), 'utf8');
    await run(['node_modules/astro/bin/astro.mjs', 'build'], { ...process.env, PUBLIC_VISITS_ENABLED: 'true' });
    for (const locale of ['en', 'pt']) {
      const home = await readFile(`dist/${locale}/index.html`, 'utf8');
      for (const id of projects) {
        assert.ok(existsSync(`dist/${locale}/projects/${id}/index.html`), `${locale}/${id}`);
        assert.match(home, new RegExp(`/${locale}/projects/${id}/`));
      }
      const doors = await readFile(`dist/${locale}/recommendations/index.html`, 'utf8');
      for (const section of sections.filter(section => section.kind !== 'LINK')) {
        assert.match(doors, new RegExp(`href="/${locale}/recommendations/${section.slug}/"`));
        const picks = await readFile(`dist/${locale}/recommendations/${section.slug}/index.html`, 'utf8');
        if (section.items.some(item => item.image)) assert.match(picks, /\/_astro\/[^" ]+\.webp/);
        assert.doesNotMatch(picks, /<iframe/);
        if (SHOW_BLOG) assert.match(picks, new RegExp(`href="/${locale}/#blog"[^>]*aria-current="page"`));
      }
      const linkPage = await readFile(`dist/${locale}/links/index.html`, 'utf8');
      assert.equal(linkPage.split('class="link"').length - 1, links.length);
      const blog = await readFile(`dist/${locale}/blog/local-article-test/index.html`, 'utf8');
      if (SHOW_BLOG) {
        assert.match(blog, /<strong>Local Markdown body<\/strong>/);
        assert.match(blog, /data-visits(?:\s|=|>)/);
        assert.match(blog, new RegExp(`/${locale}/blog/`));
        assert.match(home, new RegExp(`/${locale}/blog/local-article-test/`));
      } else {
        // Off the site: no section, no window, GitHub in its place in the menu, and the old addresses go to the home page.
        assert.doesNotMatch(home, /id="blog"|\/blog\/|id="post-/);
        assert.match(home, new RegExp(`href="/${locale}/#github"`));
        assert.doesNotMatch(await readFile('dist/sitemap-0.xml', 'utf8'), /\/blog\//);
        for (const moved of [blog, await readFile(`dist/${locale}/blog/index.html`, 'utf8')]) {
          assert.match(moved, new RegExp(`http-equiv="refresh" content="0;url=/${locale}/"`));
        }
      }
      assert.equal(home.includes('data-practice'), SHOW_PRACTICE);
      // The pipeline's line and the certificates, each with the issuer's own page.
      assert.equal(home.split('class="track-node"').length - 1, 6);
      assert.match(home, /href="https:\/\/cursos\.alura\.com\.br\/(degree\/)?certificate\/[0-9a-f-]{36}"/);
      for (const section of ['projects', ...(SHOW_BLOG ? ['blog'] : []), ...(SHOW_PLUGINS ? ['plugins'] : [])]) {
        const moved = await readFile(`dist/${locale}/${section}/index.html`, 'utf8');
        assert.match(moved, new RegExp(`http-equiv="refresh" content="0;url=/${locale}/#${section}"`));
        assert.match(home, new RegExp(`id="${section}"`));
      }
      if (!SHOW_PLUGINS) {
        // Off the site: no section, no window, and the old addresses go to the home page.
        assert.doesNotMatch(home, /id="plugins"|plugins\/|id="plugin-/);
        const sitemap = await readFile('dist/sitemap-0.xml', 'utf8');
        assert.doesNotMatch(sitemap, /\/plugins\//);
        for (const address of ['plugins', 'plugins/metodo-dos-poliglotas', 'plugins/mentor-carreira-dev']) {
          const moved = await readFile(`dist/${locale}/${address}/index.html`, 'utf8');
          assert.match(moved, new RegExp(`http-equiv="refresh" content="0;url=/${locale}/"`));
        }
      }
      assert.equal(existsSync(`dist/${locale}/admin`), false);
    }
    assert.doesNotMatch(await readFile('dist/404.html', 'utf8'), /data-visits(?:\s|=|>)/);
    assert.equal(existsSync('dist/admin'), false);
    assert.equal(existsSync('dist/project-publications.json'), false);
  } finally {
    await writeFile(blogPath, previousBlog, 'utf8');
    await run(['node_modules/astro/bin/astro.mjs', 'build']);
  }
});
