import { manifest } from './content';
import type { CourseSlug } from './i18n';

// Progress lives only in this browser: one localStorage entry per level.
// Value shape: { "<chapter id or question number>": true }
const PREFIX = 'belajar-rust:';
const KEYS = {
	beginner: PREFIX + 'beginner',
	advanced: PREFIX + 'advanced',
	'ai-agent': PREFIX + 'ai-agent',
	exercises: PREFIX + 'exercises',
} as const;
type Bucket = keyof typeof KEYS;

function read(bucket: Bucket): Record<string, true> {
	try {
		const raw = JSON.parse(localStorage.getItem(KEYS[bucket]) || '{}');
		return raw && typeof raw === 'object' ? raw : {};
	} catch {
		return {};
	}
}

function write(bucket: Bucket, value: Record<string, true>) {
	try {
		localStorage.setItem(KEYS[bucket], JSON.stringify(value));
	} catch {
		// Storage can be unavailable (private mode, quota); progress then lasts for this visit only.
	}
}

class Progress {
	// Starts empty, like the prerendered HTML, so hydration matches; load() then reads storage.
	data = $state<Record<Bucket, Record<string, true>>>({ beginner: {}, advanced: {}, 'ai-agent': {}, exercises: {} });

	load() {
		for (const bucket of Object.keys(KEYS) as Bucket[]) this.data[bucket] = read(bucket);
	}

	constructor() {
		// Keep several open tabs in sync (browser only; pages are also prerendered on the server).
		if (typeof window === 'undefined') return;
		window.addEventListener('storage', (e) => {
			const bucket = (Object.keys(KEYS) as Bucket[]).find((b) => KEYS[b] === e.key);
			if (bucket) this.data[bucket] = read(bucket);
		});
	}

	has(bucket: Bucket, id: string | number) {
		return !!this.data[bucket][String(id)];
	}

	set(bucket: Bucket, id: string | number, on: boolean) {
		const next = { ...this.data[bucket] };
		if (on) next[String(id)] = true;
		else delete next[String(id)];
		this.data[bucket] = next;
		write(bucket, next);
	}

	toggle(bucket: Bucket, id: string | number) {
		this.set(bucket, id, !this.has(bucket, id));
	}

	/** Count only ids that still exist in the content. */
	chapters(course: CourseSlug) {
		const ids = manifest[course];
		return { done: ids.filter((id) => this.data[course][id]).length, total: ids.length };
	}

	questions() {
		const ids = manifest.exercises;
		return { done: ids.filter((n) => this.data.exercises[String(n)]).length, total: ids.length };
	}
}

export const progress = new Progress();
