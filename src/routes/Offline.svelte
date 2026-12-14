<script lang="ts">
	import { onMount } from 'svelte';
	import RotateCwIcon from '@lucide/svelte/icons/rotate-cw';
	import BrandMark from '$lib/components/app/BrandMark.svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import { dict, PAGE_SLUGS, type PageSlug } from '$lib/i18n';
	import { savedPages } from '$lib/pwa.svelte';
	import { pathFor, router } from '$lib/router.svelte';

	const lang = $derived(router.route.lang);
	const t = $derived(dict[lang]);

	let saved = $state<PageSlug[]>([]);
	onMount(() => {
		void savedPages(lang, PAGE_SLUGS).then((list) => (saved = list));
		const timer = setInterval(resume, 4000);
		return () => clearInterval(timer);
	});
	// A fresh load, because browsers may remember a module that failed to load.
	const retry = () => location.reload();
	// "Online" only means there is a network; go on once the site itself answers.
	async function resume() {
		if (!navigator.onLine) return;
		const res = await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' }).catch(() => null);
		if (res) retry();
	}
</script>

<svelte:window ononline={resume} />
<svelte:head><title>{t.offline.title} · {t.site}</title></svelte:head>

<main class="grid min-h-dvh place-items-center px-6 py-12">
	<div class="w-full max-w-md text-center">
		<BrandMark class="mx-auto mb-6 size-12 text-2xl" />
		<p class="text-oxide font-mono text-sm">Err(ConnectionError)</p>
		<h1 class="font-display mt-2 text-4xl font-extrabold">{t.offline.title}</h1>
		<p class="text-muted-foreground mt-3">{t.offline.text}</p>
		<Button class="mt-6" size="lg" onclick={retry}>
			<RotateCwIcon />
			{t.offline.retry}
		</Button>
		{#if saved.length}
			<h2 class="mt-10 text-base font-semibold">{t.offline.saved}</h2>
			<ul class="mt-3 grid gap-2 text-left">
				{#each saved as slug (slug)}
					<li>
						<Button href={pathFor(lang, slug)} variant="outline" class="h-11 w-full justify-start">{t.levels[slug].name}</Button>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</main>
