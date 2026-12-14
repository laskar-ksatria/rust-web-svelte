// The loading screen is plain markup in index.html, shown while <html> carries data-loading:
// - "start"  the page arrived without prerendered content (offline, or the dev server),
// - "launch" the installed app was just opened,
// - "page"   the next page is taking a while.
// An ordinary visit never shows it: the prerendered page is already readable.
const PATIENCE = 250; // most pages load faster than this; no screen for those
const MIN_SHOWN = 450; // once shown, long enough not to flicker
const LAUNCH = 1100; // ms since the app was opened

let timer: ReturnType<typeof setTimeout> | undefined;
let since = 0;

export function loadingSoon() {
	clearTimeout(timer);
	timer = setTimeout(() => {
		since = performance.now();
		document.documentElement.dataset.loading = 'page';
	}, PATIENCE);
}

/** Resolves when the screen, if it is up, has been visible long enough to take away. */
export async function loadingSettled() {
	clearTimeout(timer);
	const state = document.documentElement.dataset.loading;
	const until = state === 'launch' ? LAUNCH : state === 'page' ? since + MIN_SHOWN : 0;
	const rest = until - performance.now();
	if (rest > 0) await new Promise((r) => setTimeout(r, rest));
}

export function loadingDone() {
	clearTimeout(timer);
	delete document.documentElement.dataset.loading;
}
