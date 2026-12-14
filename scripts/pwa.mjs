// Writes dist/sw.js: the service worker (scripts/sw.js) with the file lists of this build.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ICONS = ['/favicon.svg', '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png', '/site.webmanifest'];

/**
 * @param {{ dist: string, shell: string, manifest: Record<string, any> }} build
 * `shell` is the page without prerendered content; `manifest` is Vite's build manifest.
 */
export function writeServiceWorker({ dist, shell, manifest }) {
	// Every browser with service workers reads woff2, so the older woff copies are left out.
	const files = fs.readdirSync(path.join(dist, 'assets')).filter((f) => !f.endsWith('.woff')).map((f) => `/assets/${f}`);

	// Needed on every visit: the app, its lesson pages and the Latin fonts.
	const core = new Set(files.filter((f) => /-latin-(wght|\d+)-(normal|italic)-[^/]+\.woff2$/.test(f)));
	const seen = new Set();
	const add = (key) => {
		const chunk = manifest[key];
		if (!chunk || seen.has(key)) return;
		seen.add(key);
		for (const f of [chunk.file, ...(chunk.css ?? [])]) core.add(`/${f}`);
		for (const dep of chunk.imports ?? []) add(dep);
	};
	add(Object.keys(manifest).find((k) => manifest[k].isEntry));
	add('src/routes/Course.svelte');

	const pages = {};
	for (const [key, chunk] of Object.entries(manifest)) {
		const m = key.match(/^src\/content\/(id|en)\/(.+)\.json$/);
		if (m) pages[`${m[1]}/${m[2]}`] = `/${chunk.file}`;
	}
	const content = new Set(Object.values(pages));
	const extra = files.filter((f) => /\.(js|css)$/.test(f) && !core.has(f) && !content.has(f));

	const build = { core: [...core], icons: ICONS, pages, extra, files, shell };
	const version = createHash('sha256').update(JSON.stringify(build)).digest('hex').slice(0, 12);
	const source = fs.readFileSync(path.join(import.meta.dirname, 'sw.js'), 'utf8');
	const line = /const BUILD = \/\*__BUILD__\*\/ .*;/;
	if (!line.test(source)) throw new Error('scripts/sw.js: BUILD placeholder not found');
	fs.writeFileSync(path.join(dist, 'sw.js'), source.replace(line, () => `const BUILD = ${JSON.stringify({ version, ...build })};`));

	const kb = (list) => Math.round(list.reduce((sum, f) => sum + fs.statSync(path.join(dist, f)).size, 0) / 1024);
	console.log(`wrote sw.js (${version}): ${core.size} core files ${kb([...core])} KB, ${content.size} pages ${kb([...content])} KB, ${extra.length} extra files ${kb(extra)} KB`);
}
