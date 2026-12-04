// Copy buttons next to commands (plugins pages). The button is hidden until this runs, so visitors
// without JavaScript or without the Clipboard API just select the text.
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
	const code = button.closest('.copyable')?.querySelector('code');
	if (!code || !navigator.clipboard) continue;
	const label = button.textContent ?? '';
	const done = button.dataset.copied ?? label;
	let timer = 0;
	button.hidden = false;
	button.addEventListener('click', async () => {
		try {
			await navigator.clipboard.writeText(code.textContent ?? '');
		} catch {
			// Clipboard blocked (browser permission): select the text so Ctrl+C still works.
			getSelection()?.selectAllChildren(code);
			return;
		}
		button.textContent = done;
		clearTimeout(timer);
		timer = window.setTimeout(() => (button.textContent = label), 2000);
	});
}
