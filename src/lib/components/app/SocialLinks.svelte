<script lang="ts">
	import SocialMark from '$lib/components/app/SocialMark.svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import { dict } from '$lib/i18n';
	import { router } from '$lib/router.svelte';
	import { AUTHOR } from '$lib/site';
	import { cn } from '$lib/utils.js';

	let { class: className = '' }: { class?: string } = $props();
</script>

<ul aria-label={dict[router.route.lang].credit.follow} class={cn('flex flex-wrap gap-2', className)}>
	{#each AUTHOR.socials as { name, handle, url } (name)}
		<li>
			<Button
				href={url}
				target="_blank"
				rel="me noopener"
				variant="outline"
				aria-label="{name}: {handle}"
				class="hover:border-oxide/70 dark:hover:border-oxide/70 h-10 px-3 font-semibold sm:px-3.5"
			>
				<SocialMark {name} class="size-[1.15rem]" />
				{name}
			</Button>
		</li>
	{/each}
</ul>
