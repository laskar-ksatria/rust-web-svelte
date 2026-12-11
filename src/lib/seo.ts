// Page metadata and structured data (JSON-LD), shared by the prerenderer and the browser.
import type { BankData, CourseData, PageData } from './content';
import { dict, type Lang, type PageSlug } from './i18n';
import type { RoutePage } from './router.svelte';

export const SITE_URL = (typeof __SITE_URL__ === 'string' && __SITE_URL__) || 'http://localhost:4173';
export const BUILD_DATE = typeof __BUILD_DATE__ === 'string' ? __BUILD_DATE__ : new Date().toISOString().slice(0, 10);

const PAGES: PageSlug[] = ['beginner', 'exercises', 'advanced', 'ai-agent'];
const OG_SIZE = { width: 1200, height: 630 };

export const pageUrl = (lang: Lang, page: RoutePage) =>
	page === 'home' ? `${SITE_URL}/${lang}` : `${SITE_URL}/${lang}/${page}`;

/** HTML fragment → plain text (for descriptions and JSON-LD). */
export function plain(html: string) {
	return html
		.replace(/<[^>]+>/g, '')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/&amp;/g, '&')
		.replace(/\s+/g, ' ')
		.trim();
}

export interface SeoMeta {
	lang: Lang;
	title: string;
	description: string;
	url: string;
	/** Absent on pages that must not be indexed (404). */
	canonical: string | null;
	robots: string;
	alternates: { hreflang: string; href: string }[];
	og: { type: string; image: string; imageAlt: string; locale: string; localeAlternate: string; siteName: string };
	markdown: string | null;
	jsonLd: object[];
}

const organization = (lang: Lang) => ({
	'@type': 'Organization',
	'@id': `${SITE_URL}/#org`,
	name: dict[lang].seo.siteName,
	url: `${SITE_URL}/`,
	logo: `${SITE_URL}/icon-512.png`,
});

const rustLanguage = { '@type': 'ComputerLanguage', name: 'Rust', url: 'https://www.rust-lang.org/' };

function breadcrumbs(lang: Lang, page: PageSlug, name: string) {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: [
			{ '@type': 'ListItem', position: 1, name: dict[lang].seo.breadcrumbHome, item: pageUrl(lang, 'home') },
			{ '@type': 'ListItem', position: 2, name, item: pageUrl(lang, page) },
		],
	};
}

function courseLd(lang: Lang, data: CourseData, description: string) {
	const s = dict[lang].seo;
	return {
		'@context': 'https://schema.org',
		'@type': 'Course',
		'@id': `${pageUrl(lang, data.slug)}#course`,
		name: plain(data.title),
		description,
		url: pageUrl(lang, data.slug),
		inLanguage: lang,
		educationalLevel: data.slug === 'beginner' ? s.level.beginner : s.level.advanced,
		isAccessibleForFree: true,
		dateModified: BUILD_DATE,
		about: rustLanguage,
		teaches: data.stages.map((st) => st.name),
		provider: organization(lang),
		publisher: { '@id': `${SITE_URL}/#org` },
		offers: { '@type': 'Offer', category: 'Free', price: 0, priceCurrency: 'USD' },
		hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', inLanguage: lang },
		syllabusSections: data.chapters.map((c) => ({
			'@type': 'Syllabus',
			name: plain(c.title),
			description: plain(c.lead),
			url: `${pageUrl(lang, data.slug)}#${c.id}`,
		})),
	};
}

/** Multiple-choice questions become schema.org Questions with their options and the right answer. */
function quizLd(lang: Lang, data: BankData, description: string) {
	const questions = data.topics.flatMap((t) =>
		t.questions
			.filter((q) => q.type === 'pg')
			.flatMap((q) => {
				const prompt = q.html.match(/<p class="q-prompt">([\s\S]*?)<\/p>/)?.[1];
				const options = [...q.html.matchAll(/<li><span class="L">([A-Z])<\/span><span>([\s\S]*?)<\/span><\/li>/g)];
				const right = q.html.match(/<p class="jawab">[^<]*<strong>([A-Z])<\/strong>/)?.[1];
				const why = q.html.match(/<p class="jawab">[\s\S]*?<\/p><p>([\s\S]*?)<\/p>/)?.[1];
				const correct = options.find((o) => o[1] === right);
				if (!prompt || !correct) return [];
				return [
					{
						'@type': 'Question',
						eduQuestionType: 'Multiple choice',
						name: `${q.n}. ${plain(prompt)}`,
						text: plain(prompt),
						about: { '@type': 'Thing', name: plain(t.title) },
						suggestedAnswer: options.map((o, i) => ({ '@type': 'Answer', position: i, text: plain(o[2]) })),
						acceptedAnswer: {
							'@type': 'Answer',
							position: options.indexOf(correct),
							text: plain(correct[2]),
							...(why ? { answerExplanation: { '@type': 'Comment', text: plain(why) } } : {}),
						},
					},
				];
			}),
	);
	return {
		'@context': 'https://schema.org',
		'@type': 'Quiz',
		name: plain(data.title),
		description,
		url: pageUrl(lang, 'exercises'),
		inLanguage: lang,
		educationalLevel: dict[lang].seo.level.beginner,
		isAccessibleForFree: true,
		dateModified: BUILD_DATE,
		about: rustLanguage,
		publisher: organization(lang),
		hasPart: questions,
	};
}

export function seoFor(lang: Lang, page: RoutePage, data?: PageData): SeoMeta {
	const t = dict[lang];
	const other: Lang = lang === 'id' ? 'en' : 'id';
	const key = page === 'notfound' ? 'notFound' : page;
	const { title, description } = t.seo[key];
	const url = pageUrl(lang, page);
	const indexable = page !== 'notfound';

	let jsonLd: object[] = [];
	if (page === 'home') {
		jsonLd = [
			{
				'@context': 'https://schema.org',
				'@type': 'WebSite',
				'@id': `${SITE_URL}/#website`,
				name: t.seo.siteName,
				alternateName: dict[other].seo.siteName,
				url: pageUrl(lang, 'home'),
				description,
				inLanguage: lang,
				publisher: organization(lang),
			},
			{
				'@context': 'https://schema.org',
				'@type': 'ItemList',
				name: t.landing.path,
				itemListElement: PAGES.map((p, i) => ({
					'@type': 'ListItem',
					position: i + 1,
					name: t.levels[p].name,
					description: t.levels[p].desc,
					url: pageUrl(lang, p),
				})),
			},
		];
	} else if (page === 'exercises' && data) {
		jsonLd = [quizLd(lang, data as BankData, description), breadcrumbs(lang, page, t.levels[page].name)];
	} else if (page !== 'notfound' && data) {
		jsonLd = [courseLd(lang, data as CourseData, description), breadcrumbs(lang, page, t.levels[page].name)];
	}

	return {
		lang,
		title,
		description,
		url,
		canonical: indexable ? url : null,
		robots: indexable
			? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
			: 'noindex, follow',
		alternates: indexable
			? [
					{ hreflang: lang, href: url },
					{ hreflang: other, href: pageUrl(other, page) },
					{ hreflang: 'x-default', href: pageUrl('id', page) },
				]
			: [],
		og: {
			type: page === 'home' ? 'website' : 'article',
			image: `${SITE_URL}/og/${lang}-${page === 'notfound' ? 'home' : page}.jpg`,
			imageAlt: title,
			locale: t.seo.locale,
			localeAlternate: dict[other].seo.locale,
			siteName: t.seo.siteName,
		},
		markdown: page === 'home' || page === 'notfound' ? null : `${SITE_URL}/${lang}/${page}.md`,
		jsonLd,
	};
}

export { OG_SIZE };

/** JSON-LD inside <script>: escape "<" so text like "</script>" cannot end the tag. */
export const jsonLdScript = (data: object) =>
	`<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
