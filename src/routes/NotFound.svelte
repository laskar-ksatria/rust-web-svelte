<script lang="ts">
	import Seo from '$lib/components/app/Seo.svelte';
	import { seoFor } from '$lib/seo';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import BrandMark from '$lib/components/app/BrandMark.svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import { dict } from '$lib/i18n';
	import { pathFor, router } from '$lib/router.svelte';

	const lang = $derived(router.route.lang);
	const t = $derived(dict[lang]);
</script>

<Seo meta={seoFor(lang, 'notfound')} />

<main class="grid min-h-dvh place-items-center px-6">
	<div class="max-w-md text-center">
		<BrandMark class="mx-auto mb-6 size-12 text-2xl" />
		<p class="text-oxide font-mono text-sm">error[E0404]: 404</p>
		<h1 class="font-display mt-2 text-4xl font-extrabold">{t.notFound.title}</h1>
		<p class="text-muted-foreground mt-3">{t.notFound.text}</p>
		<Button href={pathFor(lang, 'home')} class="mt-6" size="lg">
			<ArrowLeftIcon />
			{t.notFound.back}
		</Button>
	</div>
</main>
