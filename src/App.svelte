<script lang="ts">
	import { ModeWatcher } from 'mode-watcher';
	import { getPage, type BankData, type CourseData } from '$lib/content';
	import { router } from '$lib/router.svelte';
	import { views } from '$lib/views';
	import Landing from './routes/Landing.svelte';
	import NotFound from './routes/NotFound.svelte';
	import Offline from './routes/Offline.svelte';
</script>

<!-- themeColors: the status bar on phones and the title bar of the installed app -->
<ModeWatcher defaultMode="dark" themeColors={{ dark: '#0e1115', light: '#f4f5f7' }} />

{#if router.ready}
	{@const { lang, page } = router.route}
	{#key `${lang}/${page}/${router.offline}`}
		{#if router.offline}
			<Offline />
		{:else if page === 'home'}
			<Landing />
		{:else if page === 'notfound'}
			<NotFound />
		{:else if page === 'exercises'}
			<!-- The router loads these views before switching to the route. -->
			<views.exercises data={getPage(lang, page) as BankData} />
		{:else}
			<views.course data={getPage(lang, page) as CourseData} />
		{/if}
	{/key}
{/if}
