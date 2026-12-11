<script lang="ts">
	import { jsonLdScript, OG_SIZE, type SeoMeta } from '$lib/seo';

	let { meta }: { meta: SeoMeta } = $props();
</script>

<svelte:head>
	<title>{meta.title}</title>
	<meta name="description" content={meta.description} />
	<meta name="robots" content={meta.robots} />
	{#if meta.canonical}
		<link rel="canonical" href={meta.canonical} />
	{/if}
	{#each meta.alternates as alt (alt.hreflang)}
		<link rel="alternate" hreflang={alt.hreflang} href={alt.href} />
	{/each}
	{#if meta.markdown}
		<link rel="alternate" type="text/markdown" href={meta.markdown} title="Markdown" />
	{/if}

	<meta property="og:site_name" content={meta.og.siteName} />
	<meta property="og:type" content={meta.og.type} />
	<meta property="og:title" content={meta.title} />
	<meta property="og:description" content={meta.description} />
	<meta property="og:url" content={meta.url} />
	<meta property="og:locale" content={meta.og.locale} />
	<meta property="og:locale:alternate" content={meta.og.localeAlternate} />
	<meta property="og:image" content={meta.og.image} />
	<meta property="og:image:width" content={String(OG_SIZE.width)} />
	<meta property="og:image:height" content={String(OG_SIZE.height)} />
	<meta property="og:image:alt" content={meta.og.imageAlt} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={meta.title} />
	<meta name="twitter:description" content={meta.description} />
	<meta name="twitter:image" content={meta.og.image} />

	{#each meta.jsonLd as data, i (i)}
		{@html jsonLdScript(data)}
	{/each}
</svelte:head>
