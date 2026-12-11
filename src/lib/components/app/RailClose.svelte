<script lang="ts">
	import PanelLeftCloseIcon from '@lucide/svelte/icons/panel-left-close';
	import { Button } from '$lib/components/ui/button/index.js';
	import { dict } from '$lib/i18n';
	import { rail } from '$lib/rail.svelte';
	import { router } from '$lib/router.svelte';

	const t = $derived(dict[router.route.lang]);
</script>

<Button
	variant="ghost"
	size="icon-sm"
	onclick={() => rail.setOpen(false)}
	aria-label={t.rail.close}
	title={t.rail.close}
	class="text-muted-foreground ml-auto"
>
	<PanelLeftCloseIcon />
</Button>
