import type { CourseSlug, Lang, PageSlug, QType } from './i18n';
import manifestJson from '../content/manifest.json';

export interface Chapter {
	id: string;
	/** Visual tone of the stage: t0..t4 */
	stage: string;
	/** Number shown in the nav, e.g. "P1", "01", "L03", "A10" */
	n: string;
	stageIndex: number;
	title: string;
	lead: string;
	html: string;
}

export interface Stage {
	label: string;
	name: string;
	tone: string;
	items: { id: string; label: string }[];
	chapters: string[];
}

export interface CourseData {
	slug: CourseSlug;
	brand: string;
	brandLetter: string;
	eyebrow: string;
	title: string;
	intro: string[];
	stages: Stage[];
	chapters: Chapter[];
}

export interface Question {
	n: number;
	type: QType;
	html: string;
}

export interface Topic {
	id: string;
	num: string;
	final: boolean;
	title: string;
	materi: string | null;
	intro: string;
	questions: Question[];
}

export interface BankData {
	slug: 'exercises';
	brand: string;
	eyebrow: string;
	title: string;
	intro: string[];
	stats: { count: number; label: string }[];
	topics: Topic[];
}

export type PageData = CourseData | BankData;

/** Chapter ids per course and question numbers of the bank, for progress counts. */
export const manifest = manifestJson as {
	beginner: string[];
	advanced: string[];
	'ai-agent': string[];
	exercises: number[];
};

const loaders = import.meta.glob<PageData>('../content/*/*.json', { import: 'default' });
const cache = new Map<string, PageData>();

const keyOf = (lang: Lang, slug: PageSlug) => `../content/${lang}/${slug}.json`;

export async function loadPage(lang: Lang, slug: PageSlug): Promise<PageData> {
	const key = keyOf(lang, slug);
	const hit = cache.get(key);
	if (hit) return hit;
	const load = loaders[key];
	if (!load) throw new Error(`Missing content: ${key}`);
	const data = await load();
	cache.set(key, data);
	return data;
}

/** Synchronous read; only valid after loadPage() resolved for the same key. */
export function getPage(lang: Lang, slug: PageSlug): PageData | undefined {
	return cache.get(keyOf(lang, slug));
}
