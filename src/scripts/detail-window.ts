/**
 * Windows over the home page (components/DetailWindow.astro): a project, a plugin, an article, the
 * pipeline's stages.
 *
 * A link opens one when it carries `data-detail-open` with the window's id. Its href stays the
 * address of the page with the same content, which is where it goes without this script, with a
 * modified click or when the browser has no <dialog>.
 *
 * While a window is open the address ends in its id (#project-…), so the back button closes it
 * and a link to that address opens it. The X, Escape and a click outside close it too.
 */
const windows = new Map<string, HTMLDialogElement>();
for (const one of document.querySelectorAll<HTMLDialogElement>('dialog[data-detail]')) windows.set(one.id, one);

if (windows.size > 0 && typeof HTMLDialogElement !== 'undefined' && 'showModal' in HTMLDialogElement.prototype) {
	const root = document.documentElement;
	const current = () => [...windows.values()].find((one) => one.open) ?? null;
	const named = () => windows.get(decodeURIComponent(location.hash.slice(1))) ?? null;

	// The page behind stays still, and keeps its width while its scrollbar is away.
	const hold = (on: boolean) => {
		if (on && !root.classList.contains('detail-open')) {
			root.style.setProperty('--detail-gap', `${innerWidth - root.clientWidth}px`);
		}
		root.classList.toggle('detail-open', on);
	};

	const show = (one: HTMLDialogElement) => {
		const open = current();
		if (open === one) return;
		// From one window to another: the first one's `close` event finds the second already open.
		open?.close();
		hold(true);
		one.showModal();
		const scroller = one.querySelector<HTMLElement>('[data-detail-scroll]');
		if (!scroller) return;
		scroller.scrollTop = 0;
		// The keyboard scrolls the content: arrows, space, Page Down. Tab goes on into it.
		scroller.focus({ preventScroll: true });
	};

	for (const one of windows.values()) {
		one.addEventListener('close', () => {
			if (current()) return;
			hold(false);
			// Closed here while the address still names it: the name leaves the address, by going
			// back when this script put it there, so that "back" does not open the window again.
			if (named() !== one) return;
			if (history.state?.detail === one.id) history.back();
			else history.replaceState(null, '', location.pathname + location.search);
		});
		// The dialog itself is only hit outside its content: on the dimmed page.
		one.addEventListener('click', (event) => {
			if (event.target === one) one.close();
		});
		one.querySelector('[data-detail-close]')?.addEventListener('click', () => one.close());
	}

	const calm = matchMedia('(prefers-reduced-motion: reduce)');

	document.addEventListener('click', (event) => {
		if (!(event.target instanceof Element) || event.defaultPrevented || event.button !== 0) return;
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

		// A link to a place inside the open window ("how to install", a stage of the pipeline) scrolls
		// the window. The address keeps the window's name: with the place's name in it, "back" and a
		// shared link would no longer find the window.
		const jump = event.target.closest<HTMLAnchorElement>('dialog[data-detail] a[href^="#"]:not([data-detail-open])');
		if (jump) {
			const id = decodeURIComponent(jump.hash.slice(1));
			const place = id ? jump.closest('dialog')?.querySelector(`#${CSS.escape(id)}`) : null;
			if (!place) return;
			event.preventDefault();
			place.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });
			return;
		}

		const link = event.target.closest<HTMLAnchorElement>('a[data-detail-open]');
		if (!link) return;
		const one = windows.get(link.dataset.detailOpen ?? '');
		if (!one) return;
		event.preventDefault();
		const state = { detail: one.id };
		// A window opened from inside another takes its place in the history.
		if (current() && history.state?.detail) history.replaceState(state, '', `#${one.id}`);
		else history.pushState(state, '', `#${one.id}`);
		show(one);
	});

	// Back, forward and a first visit with the id in the address.
	const follow = () => {
		const one = named();
		if (one) show(one);
		else current()?.close();
	};
	addEventListener('popstate', follow);
	follow();
}

export {};
