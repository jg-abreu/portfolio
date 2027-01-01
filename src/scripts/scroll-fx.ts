/**
 * Scroll effects: reading progress bar, the section on screen marked in the menu, and reveal-on-scroll
 * for elements marked with [data-reveal] (fade and rise) or [data-split] (words rise one by one).
 *
 * Reveals only run when the inline head script added `fx` to <html>, which it skips under
 * prefers-reduced-motion; without it every element is simply visible.
 */
const root = document.documentElement;

const bar = document.querySelector<HTMLElement>('.progress');
// The menu's items that point to this very page: its sections and, with no section, its top
// ("home"). That is every item on the home page and none on the others, whose items lead back to
// the home page and keep the mark the layout gave them. The floating pill and the phone menu both
// count; the language links do not: on the home page the current one also points to this page.
const items = [...document.querySelectorAll<HTMLAnchorElement>('.site-header nav:not(.languages) a[href]')].flatMap((link) => {
	const url = new URL(link.href);
	if (url.origin !== location.origin || url.pathname !== location.pathname) return [];
	const id = url.hash.slice(1);
	const section = id ? document.getElementById(id) : null;
	return id && !section ? [] : [{ link, id, section }];
});
const marking = items.some((item) => item.section);
let shown: string | null = null;
if (marking) {
	// "Home" goes to the top without loading the page again.
	for (const item of items) {
		if (item.id) continue;
		item.link.addEventListener('click', (event) => {
			event.preventDefault();
			history.replaceState(null, '', location.pathname);
			scrollTo({ top: 0 });
		});
	}
}

let ticking = false;
function update() {
	ticking = false;
	const max = root.scrollHeight - innerHeight;
	if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;

	if (!marking) return;
	// The current section is the last one whose top has passed 40% of the viewport; before the first, "home".
	let id = '';
	for (const item of items) {
		if (item.section && item.section.getBoundingClientRect().top <= innerHeight * 0.4) id = item.id;
	}
	if (id === shown) return;
	shown = id;
	for (const item of items) {
		const on = item.id === id;
		item.link.parentElement?.classList.toggle('current', on);
		if (on) item.link.setAttribute('aria-current', id ? 'true' : 'page');
		else item.link.removeAttribute('aria-current');
	}
}
function requestUpdate() {
	if (!ticking) {
		ticking = true;
		requestAnimationFrame(update);
	}
}
addEventListener('scroll', requestUpdate, { passive: true });
addEventListener('resize', requestUpdate);
update();

if (root.classList.contains('fx')) {
	// Wrap each word so it can rise from behind its own mask; the text stays readable as-is.
	for (const el of document.querySelectorAll<HTMLElement>('[data-split]')) {
		const words = (el.textContent ?? '').trim().split(/\s+/);
		el.textContent = '';
		words.forEach((word, i) => {
			const mask = document.createElement('span');
			mask.className = 'w';
			const inner = document.createElement('span');
			inner.style.setProperty('--i', String(i));
			inner.textContent = word;
			mask.append(inner);
			el.append(mask);
			if (i < words.length - 1) el.append(' ');
		});
	}

	// Reveal once 15% is visible, or a fifth of the screen for blocks taller than the viewport.
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				const visible =
					entry.isIntersecting &&
					(entry.intersectionRatio >= 0.15 || entry.intersectionRect.height >= innerHeight * 0.2);
				if (visible) {
					entry.target.classList.add('in');
					observer.unobserve(entry.target);
				}
			}
		},
		{ threshold: [0, 0.05, 0.1, 0.15], rootMargin: '0px 0px -6% 0px' },
	);
	document.querySelectorAll('[data-reveal], [data-split]').forEach((el) => observer.observe(el));

	// Tells the head script's safety timer that reveals are running.
	root.dataset.fxReady = '';
}
