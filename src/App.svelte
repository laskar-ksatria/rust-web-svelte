<script lang="ts">
	import { ModeWatcher } from 'mode-watcher';
	import { getPage, type BankData, type CourseData } from '$lib/content';
	import { router } from '$lib/router.svelte';
	import { views } from '$lib/views';
	import Landing from './routes/Landing.svelte';
	import NotFound from './routes/NotFound.svelte';
</script>

<ModeWatcher defaultMode="dark" />

{#if router.ready}
	{@const { lang, page } = router.route}
	{#key `${lang}/${page}`}
		{#if page === 'home'}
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
