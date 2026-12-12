// Server entry used only at build time (scripts/prerender.mjs) to render each route to HTML.
import { render } from 'svelte/server';
import App from './App.svelte';
import { loadPage } from './lib/content';
import { dict, LANGS, type Lang } from './lib/i18n';
import { router, type RoutePage } from './lib/router.svelte';
import { loadView } from './lib/views';

export const routes: { lang: Lang; page: RoutePage }[] = LANGS.flatMap((lang) =>
	(['home', 'beginner', 'advanced', 'ai-agent', 'exercises', 'notfound'] as const).map((page) => ({ lang, page })),
);

/** Page titles and descriptions, reused for llms.txt and the Markdown copies. */
export const seoText = { id: dict.id.seo, en: dict.en.seo };

export async function renderRoute(lang: Lang, page: RoutePage) {
	if (page !== 'home' && page !== 'notfound') await Promise.all([loadPage(lang, page), loadView(page)]);
	router.route = { lang, page };
	router.ready = true;
	const { head, body } = render(App);
	return { head, body };
}
