<script lang="ts">
	// Who makes this site and where to reach them, at the bottom of the landing page, lessons, and question bank.
	import type { Snippet } from 'svelte';
	import SocialLinks from '$lib/components/app/SocialLinks.svelte';
	import { dict } from '$lib/i18n';
	import { router } from '$lib/router.svelte';
	import { AUTHOR } from '$lib/site';
	import { cn } from '$lib/utils.js';

	interface Props {
		note: string;
		/** One low row: on phones the links show only their logos. */
		compact?: boolean;
		class?: string;
		children?: Snippet;
	}
	let { note, compact = false, class: className = '', children }: Props = $props();
</script>

<footer class={cn('group flex items-center justify-between gap-x-6 gap-y-4', !compact && 'max-sm:flex-wrap', className)}>
	<!-- On phones the install button, and then its steps, take the room of the note and the name. -->
	<div class={cn('min-w-0', compact && 'max-sm:group-has-[[role=status]]:hidden')}>
		<p class="text-[0.85rem]">{dict[router.route.lang].credit.madeBy} <b class="font-semibold whitespace-nowrap">{AUTHOR.name}</b></p>
		<p class={cn('text-muted-foreground mt-0.5 text-xs', compact && 'max-sm:group-has-[button]:hidden tiny:hidden')}>{note}</p>
	</div>
	<div class="flex shrink-0 items-center gap-2 group-has-[[role=status]]:shrink">
		{@render children?.()}
		<SocialLinks {compact} class="shrink-0" />
	</div>
</footer>
