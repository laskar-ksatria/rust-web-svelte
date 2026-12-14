// Service worker. scripts/pwa.mjs fills in the BUILD object and writes the result to dist/sw.js.
//
// - Pages: always from the network, so a new deploy shows at once. Without a connection the app shell
//   answers, and the app renders the page from the saved files.
// - /assets: the file names carry a content hash, so a saved copy is always right and is used first.
// - Everything else (other sites, Markdown, images) is left to the browser.
const BUILD = /*__BUILD__*/ { version: '', core: [], icons: [], pages: {}, extra: [], files: [], shell: '' };
const CACHE = 'belajar-rust';
const SAVED = '/__saved'; // page → file, as of the build that wrote it
const SLOW = 5000;

const find = (cache, url) => cache.match(url, { ignoreVary: true });

async function save(cache, url, fresh = false) {
	if (!fresh && (await find(cache, url))) return;
	const res = await fetch(url, fresh ? { cache: 'reload' } : undefined);
	if (!res.ok) throw new Error(`${url}: ${res.status}`);
	await cache.put(url, res);
}
const tryToSave = (cache, urls, fresh) => Promise.allSettled(urls.map((u) => save(cache, u, fresh)));

self.addEventListener('install', (event) => {
	event.waitUntil(
		(async () => {
			const cache = await caches.open(CACHE);
			await Promise.all(BUILD.core.map((u) => save(cache, u)));
			await tryToSave(cache, BUILD.icons, true);
			// Pages saved from the previous build get their new version.
			const old = (await (await cache.match(SAVED))?.json()) ?? {};
			const again = [];
			for (const [page, file] of Object.entries(old)) if (BUILD.pages[page] && (await find(cache, file))) again.push(BUILD.pages[page]);
			await tryToSave(cache, again);
			await self.skipWaiting();
		})(),
	);
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		(async () => {
			const cache = await caches.open(CACHE);
			await cache.put(SAVED, new Response(JSON.stringify(BUILD.pages)));
			const known = new Set([...BUILD.files, ...BUILD.icons, SAVED]);
			for (const req of await cache.keys()) if (!known.has(new URL(req.url).pathname)) await cache.delete(req);
			await self.registration.navigationPreload?.enable();
			await self.clients.claim();
		})(),
	);
});

self.addEventListener('message', (event) => {
	const { type, lang, urls } = event.data ?? {};
	event.waitUntil(
		(async () => {
			const cache = await caches.open(CACHE);
			if (type === 'keep') {
				const paths = urls.map((u) => new URL(u)).filter((u) => u.origin === location.origin).map((u) => u.pathname);
				await tryToSave(cache, BUILD.files.filter((f) => paths.includes(f)));
			} else if (type === 'save-all') {
				const pages = Object.keys(BUILD.pages).filter((p) => p.startsWith(`${lang}/`));
				await tryToSave(cache, [...pages.map((p) => BUILD.pages[p]), ...BUILD.extra]);
			} else if (type === 'saved') {
				const out = [];
				for (const [page, file] of Object.entries(BUILD.pages)) if (await find(cache, file)) out.push(page);
				event.ports[0].postMessage(out);
			}
		})(),
	);
});

async function asset(request, path) {
	const cache = await caches.open(CACHE);
	const hit = await find(cache, path);
	if (hit) return hit;
	const res = await fetch(request);
	if (res.status === 200 && BUILD.files.includes(path)) await cache.put(path, res.clone());
	return res;
}

async function page(event, path) {
	const network = (async () => (await event.preloadResponse) || fetch(event.request))();
	network.catch(() => {});
	const name = path.replace(/^\/|\/$/g, '');
	const file = BUILD.pages[name];
	const saved = !name.includes('/') || (file && (await find(await caches.open(CACHE), file)));
	try {
		// On a connection that barely works, a saved page beats waiting for the network.
		return await (saved ? Promise.race([network, new Promise((_, no) => setTimeout(no, SLOW))]) : network);
	} catch {
		return new Response(BUILD.shell, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
	}
}

self.addEventListener('fetch', (event) => {
	const { request } = event;
	const url = new URL(request.url);
	if (request.method !== 'GET' || url.origin !== location.origin) return;
	if (request.mode === 'navigate') {
		if (/^\/(?:(?:id|en)(?:\/[a-z0-9-]+)?\/?)?$/.test(url.pathname)) event.respondWith(page(event, url.pathname));
	} else if (url.pathname.startsWith('/assets/')) event.respondWith(asset(request, url.pathname));
	else if (BUILD.icons.includes(url.pathname)) event.respondWith(fetch(request).catch(async () => (await caches.match(url.pathname)) ?? Response.error()));
});
