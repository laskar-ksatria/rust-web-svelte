<script lang="ts">
	import MoonIcon from '@lucide/svelte/icons/moon';
	import SunIcon from '@lucide/svelte/icons/sun';
	import { toggleMode } from 'mode-watcher';
	import { Button } from '$lib/components/ui/button/index.js';
	import { dict } from '$lib/i18n';
	import { router } from '$lib/router.svelte';

	const t = $derived(dict[router.route.lang]);
</script>

<Button variant="outline" size="icon-sm" onclick={toggleMode} aria-label={t.toggleTheme} title={t.toggleTheme} class="bg-card relative">
	<SunIcon class="scale-100 rotate-0 transition-transform duration-300 dark:scale-0 dark:-rotate-90" />
	<MoonIcon class="absolute scale-0 rotate-90 transition-transform duration-300 dark:scale-100 dark:rotate-0" />
</Button>
