import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { isAmazon, parseRecommendations, starFill } from '../src/lib/recommendations.ts';

const item = () => ({ slug: 'synthetic-book', image: 'synthetic-book.png', url: '', rating: 4 as number,
  bookGroup: 'TECHNICAL' as string | null, readIn: null as string | null, subtitle: 'Synthetic author', googleBooksId: '',
  en: { title: 'Synthetic book', description: 'Test fixture only.', imageAlt: 'Test cover' },
  pt: { title: 'Livro sintético', description: 'Somente teste.', imageAlt: 'Capa de teste' } });
const books = (items: unknown[]) => ({ slug: 'books', kind: 'BOOKS', url: '',
  en: { title: 'Books', description: '' }, pt: { title: 'Livros', description: 'Os que recomendo' }, items });
const parse = (value: unknown, kind = 'BOOKS') => parseRecommendations({ sections: [{ ...books([value]), kind }] });

test('the recommendations file is valid and every cover it names exists', () => {
  const { sections } = parseRecommendations(JSON.parse(readFileSync('src/content/recommendations.json', 'utf8')));
  for (const { image } of sections.flatMap(section => section.items))
    if (image) assert.ok(existsSync(`src/assets/recommendations/${image}`), image);
});

test('books take half stars and an optional reading language; link sections hold no items', () => {
  const half = { ...item(), rating: 4.5, readIn: 'EN' };
  assert.equal(parse(half).sections[0]!.items[0]!.rating, 4.5);
  assert.equal(parse(half).sections[0]!.items[0]!.readIn, 'EN');
  for (const change of [{ rating: 4.3 }, { readIn: 'ES' }]) assert.throws(() => parse({ ...item(), ...change }), JSON.stringify(change));
  const link = { slug: 'setup', kind: 'LINK', url: 'https://www.amazon.com.br/shop/x', en: { title: 'Setup' }, pt: { title: 'Setup' }, items: [] };
  assert.equal(parseRecommendations({ sections: [link] }).sections[0]!.url, link.url);
  for (const invalid of [{ ...link, url: 'http://example.com' }, { ...link, url: '' }, { ...link, items: [item()] }, { ...link, slug: '../x' }])
    assert.throws(() => parseRecommendations({ sections: [invalid] }));
});

test('star fill and Amazon detection', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(star => starFill(3.5, star)), ['full', 'full', 'full', 'half', 'empty']);
  assert.equal(isAmazon('https://www.amazon.com.br/shop/x'), true);
  assert.equal(isAmazon('https://amzn.to/abc'), true);
  assert.equal(isAmazon('https://notamazon.example.com'), false);
});

test('optional fields can be left out and unknown ones are dropped', () => {
  assert.deepEqual(parseRecommendations({ sections: [] }), { sections: [] });
  const { url: _url, readIn: _readIn, googleBooksId: _id, subtitle: _subtitle, ...short } = item();
  const parsed = parse({ ...short, privateEmail: 'private@example.com' });
  const first = parsed.sections[0]!.items[0]!;
  assert.equal('privateEmail' in first, false);
  assert.deepEqual([first.url, first.readIn, first.subtitle, 'googleBooksId' in first], ['', null, '', false]);
  assert.equal(parsed.sections[0]!.pt.title, 'Livros');
  assert.equal(first.pt.title, 'Livro sintético');
});

test('rejects unsafe links, image paths and incomplete translations', () => {
  for (const url of ['javascript:alert(1)', 'http://example.com', 'https://user:secret@example.com'])
    assert.throws(() => parse({ ...item(), url }));
  for (const image of ['../../private.png', 'https://example.com/image.png', 'cover.svg', 'Cover.png'])
    assert.throws(() => parse({ ...item(), image }));
  const value = item(); value.pt.description = ' ';
  assert.throws(() => parse(value));
  const long = item(); long.en.description = 'x'.repeat(301);
  assert.throws(() => parse(long));
});

test('books need a rating, a group and a cover; items need neither', () => {
  for (const change of [{ rating: 0 }, { rating: 6 }, { rating: '4' }, { bookGroup: 'OTHER' }, { bookGroup: null }, { image: '' }])
    assert.throws(() => parse({ ...item(), ...change }), JSON.stringify(change));
  const gear = { ...item(), rating: 0, bookGroup: null, image: '' };
  assert.equal(parse(gear, 'ITEMS').sections[0]!.items[0]!.rating, 0);
  assert.throws(() => parse({ ...item(), bookGroup: null }, 'ITEMS'));
});

test('rejects duplicates, empty sections and unknown kinds', () => {
  assert.throws(() => parseRecommendations({ sections: [books([item(), item()])] }));
  assert.throws(() => parseRecommendations({ sections: [books([])] }));
  assert.throws(() => parseRecommendations({ sections: [books([item()]), books([{ ...item(), slug: 'another-book' }])] }));
  assert.throws(() => parse(item(), 'COURSES'));
  assert.throws(() => parseRecommendations({}));
});

test('a book cover is either a Google Books reference or a file, never both', () => {
  const data = { ...item(), image: '', googleBooksId: 'synthetic-edition' };
  assert.equal(parse(data).sections[0]!.items[0]!.googleBooksId, 'synthetic-edition');
  assert.throws(() => parse({ ...data, googleBooksId: '../unsafe' }));
  assert.throws(() => parse({ ...data, image: 'synthetic-book.png' }));
  assert.throws(() => parse({ ...data, rating: 0, bookGroup: null }, 'ITEMS'));
});
