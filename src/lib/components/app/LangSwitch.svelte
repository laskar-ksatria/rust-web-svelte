<script lang="ts">
	import * as ToggleGroup from '$lib/components/ui/toggle-group/index.js';
	import { dict, isLang, LANGS } from '$lib/i18n';
	import { navigate, pathFor, router } from '$lib/router.svelte';
	import { cn } from '$lib/utils.js';

	let { class: className = '' }: { class?: string } = $props();

	const t = $derived(dict[router.route.lang]);

	function change(value: string) {
		if (!isLang(value) || value === router.route.lang) return;
		// Stay on the same chapter when the page has one in view.
		const hash = router.anchor ? `#${router.anchor}` : '';
		navigate(pathFor(value, router.route.page) + hash);
	}
</script>

<ToggleGroup.Root
	type="single"
	variant="outline"
	size="sm"
	value={router.route.lang}
	onValueChange={change}
	aria-label={t.language}
	class={cn('bg-card', className)}
>
	{#each LANGS as lang (lang)}
		<ToggleGroup.Item
			value={lang}
			lang={lang}
			aria-label={dict[lang].langName}
			class="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground min-w-10 font-mono text-xs font-semibold uppercase"
		>
			{lang}
		</ToggleGroup.Item>
	{/each}
</ToggleGroup.Root>
