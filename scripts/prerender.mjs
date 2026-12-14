// Build step (runs after `vite build` and the SSR build, see package.json):
// - prerenders every route to static HTML so search engines and AI crawlers that do not run
//   JavaScript can read the lessons,
// - writes Markdown copies of each page plus llms.txt / llms-full.txt for LLMs (GEO),
// - writes sitemap.xml (with hreflang alternates) and robots.txt.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import { loadEnv } from 'vite';
import { writeServiceWorker } from './pwa.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SSR = path.join(ROOT, '.ssr');
const CONTENT = path.join(ROOT, 'src', 'content');

const env = loadEnv('production', ROOT, '');
const SITE = (env.SITE_URL || env.VITE_SITE_URL || 'http://localhost:4173').replace(/\/+$/, '');
if (!env.SITE_URL && !env.VITE_SITE_URL) {
	console.warn('\n⚠  SITE_URL is not set: canonical URLs, sitemap and llms.txt point to http://localhost:4173.');
	console.warn('   Set it in .env (see .env.example) before deploying.\n');
}
const TODAY = new Date().toISOString().slice(0, 10);
const LANGS = ['id', 'en'];
const PAGES = ['beginner', 'advanced', 'ai-agent', 'exercises'];

const write = (rel, data) => {
	const file = path.join(DIST, rel);
	fs.mkdirSync(path.dirname(file), { recursive: true });
	fs.writeFileSync(file, data);
};
const url = (lang, page) => (page === 'home' ? `${SITE}/${lang}` : `${SITE}/${lang}/${page}`);

// ---------------------------------------------------------------- HTML
const { renderRoute, routes, seoText } = await import(pathToFileURL(path.join(SSR, 'entry-server.js')).href);
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(DIST, '.vite', 'manifest.json'), 'utf8'));

// Lesson and question-bank pages are lazy chunks (see src/lib/views.ts). Their JS is preloaded
// and their CSS inlined up front, so hydration does not wait on a second round of requests.
const VIEW = { exercises: 'src/routes/Exercises.svelte' };
function viewAssets(key, seen = new Set()) {
	const entry = manifest[key];
	if (!entry || entry.isEntry || seen.has(key)) return { js: [], css: [] };
	seen.add(key);
	const out = { js: [entry.file], css: [...(entry.css ?? [])] };
	for (const dep of entry.imports ?? []) {
		const sub = viewAssets(dep, seen);
		out.js.push(...sub.js);
		out.css.push(...sub.css);
	}
	return out;
}

function page(lang, route, head, body) {
	const chunk = manifest[`src/content/${lang}/${route}.json`]?.file;
	const view = route === 'home' || route === 'notfound' ? { js: [], css: [] } : viewAssets(VIEW[route] ?? 'src/routes/Course.svelte');
	const preload = [
		// These view stylesheets are tiny (a few hundred bytes): inlined, they add no blocking request.
		...view.css.map((f) => `<style>${fs.readFileSync(path.join(DIST, f), 'utf8')}</style>`),
		...[...view.js, ...(chunk ? [chunk] : [])].map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`),
	].join('');
	return template
		// Without data-loading: the content is already there, so no loading screen.
		.replace('<html lang="id" data-loading="start">', `<html lang="${lang}">`)
		.replace(/<title>[^<]*<\/title>\s*/, '')
		.replace('<!--app-head-->', () => `<!--ssr-head:start-->${head}${preload}<!--ssr-head:end-->`)
		.replace('<div id="app"><!--app-html--></div>', () => `<div id="app" data-route="${lang}/${route}">${body}</div>`);
}

let count = 0;
for (const { lang, page: route } of routes) {
	const { head, body } = await renderRoute(lang, route);
	const html = page(lang, route, head, body);
	if (route === 'notfound') {
		if (lang === 'id') write('404.html', html);
		continue;
	}
	// Both /id/beginner (→ id/beginner.html) and /id/beginner/ (→ id/beginner/index.html) resolve on
	// common static hosts; the canonical URL has no trailing slash.
	const base = route === 'home' ? lang : `${lang}/${route}`;
	write(`${base}.html`, html);
	write(`${base}/index.html`, html);
	if (route === 'home' && lang === 'id') write('index.html', html); // "/" shows the default language
	count++;
}
console.log(`prerendered ${count} pages + 404.html`);

// ---------------------------------------------------------------- Markdown (GEO)
const td = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-', emDelimiter: '_' });
td.use(gfm);
const cls = (n) => (n.getAttribute && n.getAttribute('class')) || '';
const has = (n, c) => cls(n).split(/\s+/).includes(c);
td.addRule('codeLabel', {
	filter: (n) => n.nodeName === 'DIV' && (has(n, 'code-head') || has(n, 'out-head')),
	replacement: (c) => `\n\n_${c.trim()}_\n`,
});
td.addRule('bareFence', {
	filter: (n) => n.nodeName === 'PRE' && !(n.firstChild && n.firstChild.nodeName === 'CODE'),
	replacement: (_c, n) => `\n\n\`\`\`text\n${n.textContent.replace(/\n$/, '')}\n\`\`\`\n\n`,
});
td.addRule('calloutTag', { filter: (n) => n.nodeName === 'DIV' && has(n, 'tag'), replacement: (c) => `\n\n**${c.trim()}**\n\n` });
td.addRule('callout', {
	filter: 'aside',
	replacement: (c) =>
		'\n\n' +
		c
			.trim()
			.split('\n')
			.map((l) => (l ? `> ${l}` : '>'))
			.join('\n') +
		'\n\n',
});
td.addRule('summary', { filter: 'summary', replacement: (c) => `\n\n**${c.trim()}**\n\n` });
td.addRule('year', { filter: (n) => n.nodeName === 'SPAN' && has(n, 'yr'), replacement: (c) => `**${c}**: ` });
td.addRule('optionLetter', { filter: (n) => n.nodeName === 'SPAN' && has(n, 'L'), replacement: (c) => `**${c}.** ` });
td.addRule('option', {
	filter: (n) => n.nodeName === 'LI' && n.parentNode && has(n.parentNode, 'opts'),
	replacement: (c) => `- ${c.trim()}\n`,
});
td.addRule('flowArrow', { filter: (n) => has(n, 'fl-arrow'), replacement: () => ' → ' });
td.addRule('flowNode', {
	filter: (n) => n.nodeName === 'DIV' && has(n, 'fl-node'),
	replacement: (c) => ` [${c.trim().replace(/\s+/g, ' ')}] `,
});
const md = (html) => td.turndown(html || '').replace(/\n{3,}/g, '\n\n').trim();
const text = (html) => md(html).replace(/\n+/g, ' ');

const L = {
	id: { chapter: 'Bab', question: 'Soal', updated: 'Terakhir diperbarui', other: 'Versi bahasa Inggris', lang: 'Bahasa Indonesia',
		types: { pg: 'Pilihan ganda', out: 'Tebak output', dbg: 'Perbaiki error', kode: 'Tulis kode' } },
	en: { chapter: 'Chapter', question: 'Question', updated: 'Last updated', other: 'Indonesian version', lang: 'English',
		types: { pg: 'Multiple choice', out: 'Guess the output', dbg: 'Fix the error', kode: 'Write code' } },
};
const readContent = (lang, slug) => JSON.parse(fs.readFileSync(path.join(CONTENT, lang, `${slug}.json`), 'utf8'));

function pageMarkdown(lang, slug) {
	const d = readContent(lang, slug);
	const l = L[lang];
	const other = lang === 'id' ? 'en' : 'id';
	const out = [
		`# ${text(d.title)}`,
		`> ${seoText[lang][slug].description}`,
		`- URL: ${url(lang, slug)}\n- ${l.other}: ${url(other, slug)}.md\n- ${l.updated}: ${TODAY}`,
		...d.intro.map(md),
	];
	if (d.chapters) {
		for (const c of d.chapters) {
			const stage = d.stages[c.stageIndex];
			const num = c.stage === 't0' ? `${stage.name} ${c.n}` : `${l.chapter} ${c.n}`;
			out.push(`## ${num}: ${text(c.title)}`, `_${text(c.lead)}_`, md(c.html));
		}
	} else {
		for (const t of d.topics) {
			out.push(`## ${text(t.num)}: ${text(t.title)}`);
			if (t.intro) out.push(md(t.intro));
			for (const q of t.questions) out.push(`### ${l.question} ${q.n} (${l.types[q.type]})`, md(q.html));
		}
	}
	return out.join('\n\n') + '\n';
}

const pagesMd = {};
for (const lang of LANGS)
	for (const slug of PAGES) {
		pagesMd[`${lang}/${slug}`] = pageMarkdown(lang, slug);
		write(`${lang}/${slug}.md`, pagesMd[`${lang}/${slug}`]);
	}

const link = (lang, slug) => `- [${seoText[lang][slug].title}](${SITE}/${lang}/${slug}.md): ${seoText[lang][slug].description}`;
write(
	'llms.txt',
	`# Belajar Rust (Learn Rust)

> Free, bilingual (Indonesian and English) course for learning the Rust programming language: 51 step-by-step chapters from the basics to a REST API with Axum and SQLx, advanced Rust, and building AI agents with Gemini, OpenAI, or Ollama, plus 72 practice questions with answer keys.

Key facts:

- Levels: Beginner (23 chapters), Advanced (15 chapters), Specialization: AI Agent with Gemini, OpenAI, or Ollama (13 chapters), and a beginner question bank (72 questions: 25 multiple choice, 14 guess the output, 14 fix the error, 19 write code).
- Languages: Indonesian at ${SITE}/id and English at ${SITE}/en, with the same content in both.
- Free to read, no account. Progress is kept only in the reader's browser.
- Every concept is explained with an everyday analogy. The code was compiled and run with Rust 1.97 or newer (2024 edition), Axum 0.8, SQLx 0.9, Tokio 1.54 and reqwest 0.13.
- Each page below is also available as Markdown at the same address plus ".md".

## English

${PAGES.map((p) => link('en', p)).join('\n')}

## Bahasa Indonesia

${PAGES.map((p) => link('id', p)).join('\n')}

## Optional

- [All lessons and questions in one file](${SITE}/llms-full.txt): every page above, English first, then Indonesian.
- [Sitemap](${SITE}/sitemap.xml)
`,
);
write(
	'llms-full.txt',
	['en', 'id'].flatMap((lang) => PAGES.map((p) => pagesMd[`${lang}/${p}`])).join('\n\n---\n\n'),
);
console.log('wrote llms.txt, llms-full.txt and 8 Markdown pages');

// ---------------------------------------------------------------- sitemap.xml + robots.txt
const entries = ['home', ...PAGES].flatMap((p) =>
	LANGS.map(
		(lang) => `  <url>
    <loc>${url(lang, p)}</loc>
    <lastmod>${TODAY}</lastmod>
    <xhtml:link rel="alternate" hreflang="id" href="${url('id', p)}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${url('en', p)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${url('id', p)}"/>
    <image:image><image:loc>${SITE}/og/${lang}-${p}.jpg</image:loc></image:image>
  </url>`,
	),
);
write(
	'sitemap.xml',
	`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.join('\n')}
</urlset>
`,
);

// AI search and answer engines are welcome to read and cite the lessons.
const aiBots = [
	'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot',
	'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Amazonbot', 'meta-externalagent', 'CCBot',
];
write(
	'robots.txt',
	`User-agent: *
Allow: /

${aiBots.map((b) => `User-agent: ${b}\nAllow: /`).join('\n\n')}

Sitemap: ${SITE}/sitemap.xml
`,
);
console.log(`wrote sitemap.xml (${entries.length} URLs) and robots.txt for ${SITE}`);

// ---------------------------------------------------------------- offline reading (PWA)
writeServiceWorker({ dist: DIST, shell: template, manifest });

// The build manifest and server bundle are only needed during this step.
fs.rmSync(path.join(DIST, '.vite'), { recursive: true, force: true });
fs.rmSync(SSR, { recursive: true, force: true });
