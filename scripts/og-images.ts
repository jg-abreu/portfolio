// Generates the Open Graph images (public/og/og-<locale>.png, 1200 × 630) with headless Chrome.
// Run `npm run og` after changing the name, the phrase, the status or the figure; the PNGs are committed,
// so builds and CI never need a browser. Set CHROME_PATH if Chrome is not in the default place.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { locales, ui } from '../src/i18n/ui.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const chrome =
	process.env.CHROME_PATH ??
	(process.platform === 'win32'
		? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
		: process.platform === 'darwin'
			? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
			: 'google-chrome');

const font = (path: string) => pathToFileURL(join(root, 'node_modules', path)).href;
const besley = font('@fontsource-variable/besley/files/besley-latin-wght-normal.woff2');
const archivo = font('@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2');
const mono = font('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2');

// The /a symbol, taken from the site's own component so there is one drawing of it.
const mark = readFileSync(join(root, 'src/components/BrandMark.astro'), 'utf8').match(/<path[^>]*\/>|<path[^>]*>/)?.[0];
if (!mark) throw new Error('scripts/og-images.ts: no <path> found in src/components/BrandMark.astro');

// The engraving of Mercury, inlined so the page may read its pixels.
const figure = `data:image/webp;base64,${readFileSync(join(root, 'public/img/brand/mercurio-dark.webp')).toString('base64')}`;

// The line that goes with the name on every piece of the brand; the same in both languages.
const LINE = 'Back-end · Java · Spring Boot';

// The brand in its dark form (IDENTIDADE.md): the /a symbol, the name in Besley, the fixed line, the
// phrase, and Mercury on the right, looking at the text and leaving by the edge. The figure is drawn in
// squares from the engraving, the way the home page draws it (src/scripts/mascot.ts).
function page(locale: (typeof locales)[number]) {
	const t = ui[locale];
	return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Besley;src:url(${besley}) format('woff2');font-weight:400 900}
@font-face{font-family:Archivo;src:url(${archivo}) format('woff2');font-weight:100 900}
@font-face{font-family:Mono;src:url(${mono}) format('woff2')}
html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:#0A0A0B;color:#F5F5F2}
body{position:relative;font-family:Archivo}
.text{position:absolute;left:80px;top:72px;bottom:68px;width:620px;display:flex;flex-direction:column}
.mark{width:66px;height:auto;display:block}
h1{margin:auto 0 0;font:500 98px/1 Besley;letter-spacing:-.02em;white-space:nowrap}
.line{margin:22px 0 0;font:400 24px Mono;color:#9B9B95;white-space:nowrap}
.phrase{margin:30px 0 0;max-width:520px;font:400 34px/1.25 Archivo;letter-spacing:-.01em;text-wrap:balance}
.foot{margin:auto 0 0;font:400 22px Mono;color:#9B9B95;white-space:nowrap}
.foot b{font-weight:400;color:#F5F5F2}
canvas{position:absolute;left:628px;top:104px}
</style></head><body>
<div class="text">
  <svg class="mark" viewBox="20 30.6 60 41.4" fill="#F5F5F2">${mark}</svg>
  <h1>${t['home.heading']}</h1>
  <p class="line">${LINE}</p>
  <p class="phrase">${t['og.phrase']}</p>
  <p class="foot"><b>joaoabreu.dev</b> · ${t['home.status']}</p>
</div>
<canvas width="624" height="526"></canvas>
<script>
const STEP = 4;
const image = new Image();
image.onload = () => {
  const canvas = document.querySelector('canvas');
  const cols = Math.floor(canvas.width / STEP), rows = Math.floor(canvas.height / STEP);
  const small = document.createElement('canvas');
  small.width = cols; small.height = rows;
  const reader = small.getContext('2d');
  reader.imageSmoothingQuality = 'high';
  reader.drawImage(image, 0, 0, cols, rows);
  const data = reader.getImageData(0, 0, cols, rows).data;
  const pen = canvas.getContext('2d');
  pen.fillStyle = '#F5F5F2';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = (r * cols + c) * 4;
    const light = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
    const alpha = data[i + 3] / 255;
    if (alpha < 0.3) continue;
    // The lit statue, with its shadows deepened so the face keeps its lines.
    const ink = alpha * Math.min(1, Math.max(0, (light - 0.18) / 0.74)) ** 1.35;
    const size = Math.max(1, Math.round(STEP * (0.26 + 0.74 * ink ** 0.9) * 2) / 2);
    pen.fillRect(c * STEP + (STEP - size) / 2, r * STEP + (STEP - size) / 2, size, size);
  }
};
image.src = '${figure}';
</script>
</body></html>`;
}

const work = mkdtempSync(join(tmpdir(), 'og-'));
const out = join(root, 'public', 'og');
mkdirSync(out, { recursive: true });
try {
	for (const locale of locales) {
		const html = join(work, `${locale}.html`);
		writeFileSync(html, page(locale));
		const png = join(out, `og-${locale}.png`);
		execFileSync(chrome, [
			'--headless=new',
			'--disable-gpu',
			'--hide-scrollbars',
			'--force-device-scale-factor=1',
			'--virtual-time-budget=3000',
			'--window-size=1200,630',
			`--screenshot=${png}`,
			pathToFileURL(html).href,
		]);
		console.log(`[og] public/og/og-${locale}.png`);
	}
} finally {
	rmSync(work, { recursive: true, force: true });
}
