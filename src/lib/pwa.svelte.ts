import type { Lang, PageSlug } from './i18n';

// Installable app and offline reading. The service worker (scripts/sw.js) keeps the app itself and every
// page that was opened; the installed app also saves all pages of the reader's language.

interface InstallPrompt extends Event {
	prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

class Install {
	/** Set when the browser offers installation (Chrome, Edge, Android). */
	prompt = $state.raw<InstallPrompt | null>(null);
	/** iPhone and iPad have no install prompt, only "Add to Home Screen" in the share menu. */
	manual = $state(false);

	async ask() {
		const offer = this.prompt;
		this.prompt = null; // an offer can be used once; the browser sends a new one if it is declined
		await offer?.prompt();
	}
}
export const install = new Install();

const standalone = () =>
	matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

function saveAll(worker: ServiceWorker) {
	const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
	if (!connection?.saveData) worker.postMessage({ type: 'save-all', lang: document.documentElement.lang });
}

export function startPwa() {
	const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
	const offline = import.meta.env.PROD && 'serviceWorker' in navigator;

	window.addEventListener('beforeinstallprompt', (e) => (install.prompt = e as InstallPrompt));
	window.addEventListener('appinstalled', () => {
		install.prompt = null;
		if (offline) void navigator.serviceWorker.ready.then((r) => r.active && saveAll(r.active));
	});

	const register = async () => {
		// Set here, not before hydration: the first render has to match the prerendered HTML.
		install.manual = ios && !standalone();
		if (!offline) return;
		try {
			await navigator.serviceWorker.register('/sw.js');
			const worker = (await navigator.serviceWorker.ready).active;
			if (!worker) return;
			// What this page loaded before the worker existed.
			worker.postMessage({ type: 'keep', urls: performance.getEntriesByType('resource').map((r) => r.name) });
			if (standalone()) {
				saveAll(worker);
				void navigator.storage?.persist?.();
			}
		} catch {
			// Blocked (private mode, browser policy): the site works without it.
		}
	};
	// After everything the reader is waiting for.
	const later = () => setTimeout(register, 1500);
	if (document.readyState === 'complete') later();
	else window.addEventListener('load', later, { once: true });
}

/** Which of these pages can be read without a connection. */
export async function savedPages(lang: Lang, pages: readonly PageSlug[]): Promise<PageSlug[]> {
	const worker = navigator.serviceWorker?.controller;
	if (!worker) return [];
	const saved = await new Promise<string[]>((resolve) => {
		const { port1, port2 } = new MessageChannel();
		port1.onmessage = (e) => resolve(e.data);
		setTimeout(() => resolve([]), 1500);
		worker.postMessage({ type: 'saved' }, [port2]);
	});
	return pages.filter((p) => saved.includes(`${lang}/${p}`));
}
