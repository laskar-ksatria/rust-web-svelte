// Behaviour for lesson HTML rendered with {@html}: syntax highlighting, copy buttons,
// external links, provider tabs, and the scroll reveal used by chapters and topics.
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import ini from 'highlight.js/lib/languages/ini';
import javascript from 'highlight.js/lib/languages/javascript';
import plaintext from 'highlight.js/lib/languages/plaintext';
import rust from 'highlight.js/lib/languages/rust';
import { buttonVariants } from '$lib/components/ui/button/index.js';
import { toggleVariants } from '$lib/components/ui/toggle/index.js';
import { cn } from '$lib/utils.js';

hljs.registerLanguage('rust', rust);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('ini', ini);
hljs.registerLanguage('dockerfile', dockerfile);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('plaintext', plaintext);
hljs.configure({ ignoreUnescapedHTML: true });

const COPY_CLASS = cn(buttonVariants({ variant: 'outline', size: 'xs' }), 'copy-btn font-mono shadow-none');
const TAB_CLASS = cn(
	toggleVariants({ variant: 'outline' }),
	'aria-selected:border-primary aria-selected:bg-accent aria-selected:text-accent-foreground',
);

async function copyText(text: string) {
	try {
		await navigator.clipboard.writeText(text);
	} catch {
		const ta = document.createElement('textarea');
		ta.value = text;
		ta.setAttribute('readonly', '');
		ta.style.position = 'fixed';
		ta.style.opacity = '0';
		document.body.appendChild(ta);
		ta.select();
		document.execCommand('copy');
		ta.remove();
	}
}

// Chosen option per question ("soal-12" → option index), kept for the session so a choice
// survives switching language or leaving and coming back to the question bank.
const picked = new Map<string, number>();

/** Multiple-choice options (ol.opts) become a radio group: click, Enter/Space, or arrow keys. */
function enhanceChoices(node: HTMLElement) {
	for (const list of node.querySelectorAll<HTMLOListElement>('ol.opts')) {
		const items = [...list.querySelectorAll<HTMLLIElement>(':scope > li')];
		if (!items.length) continue;
		const key = list.closest('[id^="soal-"]')?.id ?? '';
		const prompt = list.parentElement?.querySelector('.q-prompt')?.textContent?.trim();
		list.setAttribute('role', 'radiogroup');
		if (prompt) list.setAttribute('aria-label', prompt.slice(0, 160));

		const select = (li: HTMLLIElement, focus: boolean) => {
			for (const it of items) {
				const on = it === li;
				it.setAttribute('aria-checked', String(on));
				it.tabIndex = on ? 0 : -1;
			}
			if (key) picked.set(key, items.indexOf(li));
			if (focus) li.focus();
		};

		items.forEach((li, i) => {
			li.setAttribute('role', 'radio');
			li.setAttribute('aria-checked', 'false');
			li.tabIndex = i === 0 ? 0 : -1;
			li.addEventListener('click', () => select(li, false));
			li.addEventListener('keydown', (e) => {
				const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
				if (step) {
					e.preventDefault();
					select(items[(i + step + items.length) % items.length], true);
				} else if (e.key === ' ' || e.key === 'Enter') {
					e.preventDefault();
					select(li, false);
				}
			});
		});

		const saved = picked.get(key);
		if (saved !== undefined && items[saved]) select(items[saved], false);
	}
}

// Chosen LLM provider in the AI Agent course, remembered and shared by every provider tab group.
const PROVIDER_KEY = 'belajar-rust:provider';
const providerGroups = new Set<(id: string) => void>();

function savedProvider() {
	try {
		return localStorage.getItem(PROVIDER_KEY);
	} catch {
		return null;
	}
}

/**
 * Provider sections (div.providers > section[data-provider]) become tabs. Without JavaScript,
 * and in the Markdown copies, the sections simply follow each other.
 */
function enhanceProviders(node: HTMLElement) {
	const cleanups: (() => void)[] = [];
	for (const group of node.querySelectorAll<HTMLElement>('.providers')) {
		const panels = [...group.querySelectorAll<HTMLElement>(':scope > section[data-provider]')];
		if (!panels.length) continue;
		const prefix = `${group.closest('section[id]')?.id ?? 'provider'}-tab`;

		const list = document.createElement('div');
		list.setAttribute('role', 'tablist');
		list.setAttribute('aria-label', group.dataset.label ?? '');
		list.className = 'mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4';

		const show = (id: string) => {
			const index = Math.max(0, panels.findIndex((p) => p.dataset.provider === id));
			panels.forEach((p, i) => (p.hidden = i !== index));
			tabs.forEach((t, i) => {
				t.setAttribute('aria-selected', String(i === index));
				t.tabIndex = i === index ? 0 : -1;
			});
		};
		const choose = (index: number) => {
			const id = panels[index].dataset.provider!;
			try {
				localStorage.setItem(PROVIDER_KEY, id);
			} catch {
				// Storage can be unavailable; the choice then lasts for this visit only.
			}
			// Groups above this one may change height: keep the clicked tabs where they are.
			const top = list.getBoundingClientRect().top;
			providerGroups.forEach((apply) => apply(id));
			window.scrollBy({ top: list.getBoundingClientRect().top - top, behavior: 'instant' });
		};

		const tabs = panels.map((panel, i) => {
			const tab = document.createElement('button');
			tab.type = 'button';
			tab.id = `${prefix}-${panel.dataset.provider}`;
			tab.className = TAB_CLASS;
			tab.textContent = panel.dataset.name ?? '';
			tab.setAttribute('role', 'tab');
			panel.id = `${tab.id}-panel`;
			panel.setAttribute('role', 'tabpanel');
			panel.setAttribute('aria-labelledby', tab.id);
			tab.setAttribute('aria-controls', panel.id);
			tab.addEventListener('click', () => choose(i));
			tab.addEventListener('keydown', (e) => {
				const last = panels.length - 1;
				const to = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
				if (to === undefined) return;
				e.preventDefault();
				choose(to);
				tabs[to].focus();
			});
			return tab;
		});

		list.append(...tabs);
		group.prepend(list);
		show(savedProvider() ?? '');
		providerGroups.add(show);
		cleanups.push(() => providerGroups.delete(show));
	}
	return () => cleanups.forEach((fn) => fn());
}

export interface LessonLabels {
	copy: string;
	copied: string;
}

export function lesson(node: HTMLElement, labels: LessonLabels) {
	for (const head of node.querySelectorAll<HTMLElement>('.code-head')) {
		const btn = document.createElement('button');
		btn.type = 'button';
		btn.className = COPY_CLASS;
		btn.textContent = labels.copy;
		let timer: ReturnType<typeof setTimeout> | undefined;
		btn.addEventListener('click', async () => {
			const pre = head.parentElement?.querySelector('pre');
			await copyText(pre?.innerText ?? '');
			btn.textContent = labels.copied;
			btn.dataset.copied = '';
			clearTimeout(timer);
			timer = setTimeout(() => {
				btn.textContent = labels.copy;
				delete btn.dataset.copied;
			}, 1600);
		});
		head.appendChild(btn);
	}
	enhanceChoices(node);
	const dropProviders = enhanceProviders(node);
	for (const a of node.querySelectorAll<HTMLAnchorElement>('a[href^="http"]')) {
		a.target = '_blank';
		a.rel = 'noopener noreferrer';
	}
	// Highlight code only when it gets close to the viewport.
	const io = new IntersectionObserver(
		(entries) => {
			for (const e of entries) {
				if (!e.isIntersecting) continue;
				const code = e.target.querySelector<HTMLElement>('code[class*="language-"]');
				if (code && !code.dataset.highlighted) hljs.highlightElement(code);
				io.unobserve(e.target);
			}
		},
		{ rootMargin: '1000px 0px' },
	);
	node.querySelectorAll('pre').forEach((pre) => io.observe(pre));
	return {
		destroy: () => {
			io.disconnect();
			dropProviders();
		},
	};
}

/** Fade a block in the first time it scrolls into view. */
export function reveal(node: HTMLElement) {
	node.classList.add('reveal');
	if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
		node.dataset.shown = '';
		return;
	}
	const io = new IntersectionObserver(
		([e]) => {
			if (e.isIntersecting) {
				node.dataset.shown = '';
				io.disconnect();
			}
		},
		{ rootMargin: '0px 0px -6% 0px' },
	);
	io.observe(node);
	return { destroy: () => io.disconnect() };
}

/** Scroll a side panel so the link for the active section stays visible. */
export function keepInPanel(root: HTMLElement | undefined, id: string | null) {
	if (!root || !id) return;
	const link = root.querySelector<HTMLElement>(`a[href="#${CSS.escape(id)}"]`);
	const viewport = link?.closest<HTMLElement>('[data-slot=scroll-area-viewport]');
	if (!link || !viewport) return;
	const l = link.getBoundingClientRect();
	const v = viewport.getBoundingClientRect();
	if (l.top >= v.top + 48 && l.bottom <= v.bottom - 48) return;
	viewport.scrollTo({ top: viewport.scrollTop + (l.top - v.top) - v.height / 3, behavior: 'smooth' });
}

/** Report which of the observed sections sits in the reading zone of the viewport. */
export function trackActive(sections: HTMLElement[], onActive: (id: string) => void) {
	const io = new IntersectionObserver(
		(entries) => {
			for (const e of entries) if (e.isIntersecting) onActive(e.target.id);
		},
		{ rootMargin: '-30% 0px -60% 0px' },
	);
	sections.forEach((s) => io.observe(s));
	return () => io.disconnect();
}
