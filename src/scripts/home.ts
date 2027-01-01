/**
 * Home page: the "about" paragraph lights up word by word as it crosses the screen, the button
 * that copies the e-mail address, and the light that travels the pipeline's line. Without this
 * script the paragraph and the line are simply all lit.
 * (The menu marking the section on screen is in scroll-fx.ts.)
 */
const root = document.documentElement;

const text = document.querySelector<HTMLElement>('[data-words]');
if (text && root.classList.contains('fx')) {
	const words = [...text.querySelectorAll<HTMLElement>('.word')];
	let lit = -1;
	let ticking = false;
	const update = () => {
		ticking = false;
		const box = text.getBoundingClientRect();
		// From its top reaching 85% of the screen's height to its bottom reaching 45%.
		const start = innerHeight * 0.85;
		const end = innerHeight * 0.45;
		const progress = Math.min(1, Math.max(0, (start - box.top) / (start - end + box.height)));
		const count = Math.round(progress * words.length);
		if (count === lit) return;
		words.forEach((word, i) => word.classList.toggle('on', i < count));
		lit = count;
	};
	const requestUpdate = () => {
		if (ticking) return;
		ticking = true;
		requestAnimationFrame(update);
	};
	// The dim state only applies once this script is running (see the page's styles).
	text.dataset.wordsReady = '';
	addEventListener('scroll', requestUpdate, { passive: true });
	addEventListener('resize', requestUpdate);
	update();
}

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
	const source = button.parentElement?.querySelector('a');
	if (!source || !navigator.clipboard) continue;
	const label = button.textContent ?? '';
	button.hidden = false;
	button.addEventListener('click', async () => {
		try {
			await navigator.clipboard.writeText((source.textContent ?? '').trim());
			button.textContent = button.dataset.done ?? label;
			setTimeout(() => (button.textContent = label), 1600);
		} catch {
			// Clipboard blocked: the address is still a link the visitor can use.
		}
	});
}

// The light on the pipeline's line goes from stop to stop while the line is on screen. Each step is a
// state (data-at on the line, .lit and .here on a stop) and the page's CSS moves between states, so
// nothing is worked out frame by frame. With reduced motion, a hidden tab or the line off screen it
// stops and the whole line stays lit, as it is without this script.
const track = document.querySelector<HTMLElement>('[data-track]');
if (track && 'IntersectionObserver' in window) {
	const stops = [...track.querySelectorAll<HTMLElement>('li')];
	const motion = matchMedia('(prefers-reduced-motion: no-preference)');
	const TRAVEL = 900; // the same as the transition of .rail in the page's styles
	const REST = 450;
	const HOLD = 1500;
	const FADE = 600;
	let onScreen = false;
	// Goes up each time the light starts or stops, so a step that was waiting knows it is stale.
	let round = 0;
	let going = false;

	const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
	const clear = () => {
		for (const stop of stops) stop.classList.remove('lit', 'here');
	};
	const arrive = (stop: HTMLElement) => {
		stop.classList.add('lit', 'here');
		setTimeout(() => stop.classList.remove('here'), 500);
	};

	const travel = async () => {
		const mine = ++round;
		const stale = () => mine !== round;
		while (!stale()) {
			// Back to the first stop while the light is out, so the line never sweeps backwards.
			track.setAttribute('data-jump', '');
			track.setAttribute('data-fade', '');
			track.dataset.at = '0';
			clear();
			void track.offsetWidth;
			track.removeAttribute('data-jump');
			track.removeAttribute('data-fade');
			arrive(stops[0]);
			await wait(REST * 2);
			for (let i = 1; i < stops.length; i++) {
				if (stale()) return;
				track.dataset.at = String(i);
				await wait(TRAVEL - 150);
				if (stale()) return;
				arrive(stops[i]);
				await wait(REST + 150);
			}
			await wait(HOLD);
			if (stale()) return;
			track.setAttribute('data-fade', '');
			clear();
			await wait(FADE);
		}
	};

	const sync = () => {
		const should = onScreen && motion.matches && !document.hidden;
		if (should === going) return;
		going = should;
		if (should) {
			void travel();
			return;
		}
		round++;
		clear();
		for (const name of ['data-at', 'data-fade', 'data-jump']) track.removeAttribute(name);
	};

	new IntersectionObserver(([entry]) => {
		onScreen = entry?.isIntersecting ?? false;
		sync();
	}).observe(track);
	motion.addEventListener('change', sync);
	document.addEventListener('visibilitychange', sync);
}

// A module of its own, so its names do not meet those of the other scripts.
export {};
