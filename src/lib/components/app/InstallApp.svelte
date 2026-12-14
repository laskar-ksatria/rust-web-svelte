<script lang="ts">
	import DownloadIcon from '@lucide/svelte/icons/download';
	import { Button } from '$lib/components/ui/button/index.js';
	import { dict } from '$lib/i18n';
	import { install } from '$lib/pwa.svelte';
	import { router } from '$lib/router.svelte';

	const t = $derived(dict[router.route.lang].install);
	let steps = $state(false);
</script>

<!-- Only where the site can be installed and is not yet. Negative margins: the footer keeps its height. -->
{#if install.prompt || install.manual}
	{#if steps}
		<p role="status" class="text-foreground text-right">{t.ios}</p>
	{:else}
		<Button
			variant="outline"
			size="sm"
			title={t.text}
			class="hover:border-oxide/60 text-foreground -my-2.5 h-9 shrink-0"
			onclick={() => (install.prompt ? install.ask() : (steps = true))}
		>
			<DownloadIcon class="text-oxide" />
			<!-- the second word gives way on very narrow phones -->
			<span>{t.button} <span class="max-[385px]:sr-only">{t.app}</span></span>
		</Button>
	{/if}
{/if}
