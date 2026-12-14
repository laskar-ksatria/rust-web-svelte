import { flushSync } from 'svelte';
import { trackPageView } from './analytics';
import { loadPage } from './content';
import { isLang, PAGE_SLUGS, type Lang, type PageSlug } from './i18n';
import { loadingDone, loadingSettled, loadingSoon } from './loading';
import { scrollToElement } from './scroll';
import { loadView } from './views';

// Small History-API router: /{lang}, /{lang}/{page}. In-page #anchors point at chapters.
export type RoutePage = 'home' | PageSlug | 'notfound';
export interface Route {
	lang: Lang;
	page: RoutePage;
}

const PAGES: readonly string[] = PAGE_SLUGS;
const LANG_KEY = 'belajar-rust:lang';

export function preferredLang(): Lang {
	try {
		const saved = localStorage.getItem(LANG_KEY);
		if (isLang(saved)) return saved;
	} catch {
		// ignore unavailable storage
	}
	return navigator.language?.toLowerCase().startsWith('id') ? 'id' : 'en';
}

export const pathFor = (lang: Lang, page: RoutePage) => (page === 'home' ? `/${lang}` : `/${lang}/${page}`);

function parse(pathname: string): Route | null {
	const parts = pathname.split('/').filter(Boolean);
	if (parts.length === 0) return null;
	const [lang, page, ...rest] = parts;
	if (!isLang(lang)) return { lang: preferredLang(), page: 'notfound' };
	if (!page) return { lang, page: 'home' };
	if (rest.length || !PAGES.includes(page)) return { lang, page: 'notfound' };
	return { lang, page: page as PageSlug };
}

class Router {
	route = $state<Route>({ lang: 'id', page: 'home' });
	ready = $state(false);
	/** The page could not be loaded: the offline screen takes its place. */
	offline = $state(false);
	/** Id of the chapter/topic currently in view, kept when switching language. */
	anchor = $state<string | null>(null);
}
export const router = new Router();

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function scrollToHash(hash: string, smooth = false) {
	const id = hash ? decodeURIComponent(hash.slice(1)) : '';
	const el = id ? document.getElementById(id) : null;
	if (!el) return false;
	scrollToElement(el, smooth);
	return true;
}

export async function prepare(route: Route) {
	if (route.page !== 'home' && route.page !== 'notfound') await Promise.all([loadPage(route.lang, route.page), loadView(route.page)]);
}

function commit(route: Route, hash: string, y: number | null, offline = false) {
	router.route = route;
	router.offline = offline;
	router.anchor = null;
	router.ready = true;
	document.documentElement.lang = route.lang;
	try {
		localStorage.setItem(LANG_KEY, route.lang);
	} catch {
		// ignore unavailable storage
	}
	flushSync();
	if (!(hash && scrollToHash(hash))) window.scrollTo(0, y ?? 0);
}

let token = 0;
async function go(url: URL, mode: 'push' | 'replace' | 'pop') {
	const route = parse(url.pathname) ?? { lang: preferredLang(), page: 'home' as const };
	const mine = ++token;
	let offline = false;
	loadingSoon();
	try {
		await prepare(route);
	} catch {
		if (mine !== token) return;
		// Either there is no connection, or a new deploy has replaced the files this page knows about.
		// With a connection, a full page load picks up the new version.
		if (navigator.onLine) {
			if (mode === 'pop') location.reload();
			else location.assign(url);
			return;
		}
		offline = true;
	}
	if (mine === token) await loadingSettled();
	if (mine !== token) return; // a newer navigation started while loading
	const restoreY = mode === 'pop' ? ((history.state?.y as number | undefined) ?? 0) : null;
	const update = () => {
		const href = url.pathname + url.search + url.hash;
		if (mode === 'push') history.replaceState({ ...history.state, y: window.scrollY }, '');
		// Render first, then change the URL: analytics that listen to history changes then
		// read the new page's title, not the previous one.
		loadingDone();
		commit(route, mode === 'pop' && restoreY ? '' : url.hash, restoreY, offline);
		if (mode === 'push') history.pushState({ y: 0 }, '', href);
		else if (mode === 'replace') history.replaceState({ y: 0 }, '', href);
		trackPageView();
	};
	if (!reducedMotion() && 'startViewTransition' in document) document.startViewTransition(update);
	else update();
}

export function navigate(href: string, opts: { replace?: boolean } = {}) {
	const url = new URL(href, location.href);
	if (url.origin !== location.origin) {
		location.assign(url);
		return;
	}
	const strip = (p: string) => p.replace(/\/+$/, '') || '/';
	if (strip(url.pathname) === strip(location.pathname)) {
		// Same page: an in-page anchor, scrolled smoothly.
		if (url.hash) {
			history.pushState({ y: 0 }, '', url.hash);
			scrollToHash(url.hash, true);
		} else window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
		return;
	}
	void go(url, opts.replace ? 'replace' : 'push');
}

function onClick(e: MouseEvent) {
	if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
	const a = (e.target as Element | null)?.closest('a');
	if (!a || !a.href || a.hasAttribute('download')) return;
	if (a.target && a.target !== '_self') return;
	const url = new URL(a.href);
	if (url.origin !== location.origin) return;
	e.preventDefault();
	navigate(url.href);
}

/** The route for the current URL; "/" is redirected to the preferred language. */
export function initialRoute(): Route {
	const url = new URL(location.href);
	const route = parse(url.pathname);
	if (route) return route;
	const home: Route = { lang: preferredLang(), page: 'home' };
	history.replaceState({ y: 0 }, '', pathFor(home.lang, 'home') + url.hash);
	return home;
}

/** Wire up navigation. The first route is already prepared and rendered by main.ts. */
export function startRouter(route: Route) {
	history.scrollRestoration = 'manual';
	commit(route, location.hash, (history.state?.y as number | undefined) ?? 0, router.offline);
	window.addEventListener('popstate', () => {
		const next = parse(location.pathname);
		const cur = router.route;
		if (next && next.lang === cur.lang && next.page === cur.page) {
			// Only the #anchor changed.
			if (!scrollToHash(location.hash, true)) window.scrollTo(0, (history.state?.y as number | undefined) ?? 0);
			return;
		}
		void go(new URL(location.href), 'pop');
	});
	document.addEventListener('click', onClick);
}
