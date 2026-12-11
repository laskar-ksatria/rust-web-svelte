<script lang="ts">
	import BrandMark from '$lib/components/app/BrandMark.svelte';
	import LangSwitch from '$lib/components/app/LangSwitch.svelte';
	import ThemeToggle from '$lib/components/app/ThemeToggle.svelte';
	import { dict } from '$lib/i18n';
	import { pathFor, router } from '$lib/router.svelte';

	let { letter, title }: { letter: string; title: string } = $props();
	const lang = $derived(router.route.lang);
	const t = $derived(dict[lang]);
</script>

<!-- Compact header for small screens; the desktop sidebar holds the same controls. -->
<div
	class="bg-background/85 supports-[backdrop-filter]:bg-background/70 sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b px-4 backdrop-blur lg:hidden"
>
	<a href={pathFor(lang, 'home')} class="font-display flex min-w-0 items-center gap-2 font-extrabold" aria-label={t.course.home}>
		<BrandMark letter={letter} class="size-7 text-[15px]" />
		<span class="truncate">{title}</span>
	</a>
	<div class="flex shrink-0 items-center gap-2">
		<LangSwitch />
		<ThemeToggle />
	</div>
</div>
