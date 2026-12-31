import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { linkIcon, linkIcons } from '../src/lib/link-icons.ts';
import { linkTitleError, linkUrlError, localizedHref, parseLinkPage } from '../src/lib/link-page.ts';

const link = (title: string, url: string, icon = 'link') => ({ links: [{ title, url, icon }] });

test('the links file is valid and every icon it names exists', () => {
  const page = parseLinkPage(JSON.parse(readFileSync('src/content/links.json', 'utf8')));
  assert.ok(page);
  for (const { icon } of page.links) assert.equal(linkIcon(icon).id, icon);
});

test('accepts https and mailto addresses and trims them', () => {
  assert.deepEqual(parseLinkPage(link(' GitHub ', ' https://github.com/jg-abreu ')),
    link('GitHub', 'https://github.com/jg-abreu'));
  assert.equal(linkUrlError('mailto:someone@example.com'), false);
});

test('rejects unsafe or malformed addresses', () => {
  for (const url of ['http://example.com', 'javascript:alert(1)', 'https://user@example.com', 'https://example.com:8443/',
    'https://localhost/', 'https://exa mple.com', '//example.com', 'mailto:not-an-email', 'mailto:a@b.com?bcc=c@d.com',
    `https://example.com/${'a'.repeat(300)}`, ''])
    assert.equal(linkUrlError(url), true, url);
  assert.equal(parseLinkPage(link('Bad', 'javascript:alert(1)')), null);
});

test('titles need 1 to 40 visible characters', () => {
  for (const title of [' ', 'T'.repeat(41), 'line\nbreak', 'zero​width']) assert.equal(linkTitleError(title), true);
  assert.equal(linkTitleError('Résumé ✨'), false);
});

test('pages hold one to twenty links with short icon names', () => {
  assert.equal(parseLinkPage({ links: [] }), null);
  assert.equal(parseLinkPage({ links: Array(21).fill(link('T', 'https://example.com').links[0]) }), null);
  assert.equal(parseLinkPage(link('T', 'https://example.com', '<svg>')), null);
  assert.equal(parseLinkPage(null), null);
});

test('links to the site follow the page language; others stay as they are', () => {
  assert.equal(localizedHref('https://joaoabreu.dev/en/projects/', 'pt'), '/pt/projects/');
  assert.equal(localizedHref('https://joaoabreu.dev/pt/', 'en'), '/en/');
  assert.equal(localizedHref('https://joaoabreu.dev/cv/joao-abreu-cv-en.pdf', 'pt'), '/cv/joao-abreu-cv-en.pdf');
  assert.equal(localizedHref('https://github.com/en/', 'pt'), 'https://github.com/en/');
  assert.equal(localizedHref('mailto:someone@example.com', 'pt'), 'mailto:someone@example.com');
});

test('the icon catalogue has about a hundred unique icons and falls back to the link icon', () => {
  const ids = linkIcons.map(icon => icon.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.length >= 100);
  assert.ok(linkIcons.every(icon => /^[a-z0-9-]{1,32}$/.test(icon.id) && icon.body.length > 0 && !/<script|on\w+=/i.test(icon.body)));
  assert.equal(linkIcon('missing-icon').id, 'link');
});
