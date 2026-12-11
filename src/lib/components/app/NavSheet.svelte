<script lang="ts">
	import ListIcon from '@lucide/svelte/icons/list';
	import type { Snippet } from 'svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import { ScrollArea } from '$lib/components/ui/scroll-area/index.js';
	import * as Sheet from '$lib/components/ui/sheet/index.js';
	import { navigate } from '$lib/router.svelte';

	let {
		label,
		children,
	}: {
		label: string;
		/** Receives a click handler that closes the sheet before following the link. */
		children: Snippet<[(e: MouseEvent) => void]>;
	} = $props();

	let open = $state(false);

	// The sheet locks page scrolling while it is open, so close it first and navigate once it has gone.
	function follow(e: MouseEvent) {
		const a = (e.target as Element | null)?.closest('a');
		if (!a) return;
		e.preventDefault();
		open = false;
		const href = a.href;
		setTimeout(() => navigate(href), 240);
	}
</script>

<Sheet.Root bind:open>
	<Sheet.Trigger>
		{#snippet child({ props })}
			<Button
				{...props}
				class="fixed right-4 bottom-4 z-30 h-11 rounded-full px-4 shadow-lg shadow-black/20 lg:hidden"
			>
				<ListIcon />
				{label}
			</Button>
		{/snippet}
	</Sheet.Trigger>
	<Sheet.Content side="left" class="w-[min(320px,86vw)] gap-0 p-0">
		<Sheet.Header class="sr-only">
			<Sheet.Title>{label}</Sheet.Title>
		</Sheet.Header>
		<ScrollArea class="min-h-0 flex-1">
			{@render children(follow)}
		</ScrollArea>
	</Sheet.Content>
</Sheet.Root>
