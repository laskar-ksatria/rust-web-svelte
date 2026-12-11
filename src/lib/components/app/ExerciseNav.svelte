<script lang="ts">
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import BrandMark from '$lib/components/app/BrandMark.svelte';
	import LangSwitch from '$lib/components/app/LangSwitch.svelte';
	import RailClose from '$lib/components/app/RailClose.svelte';
	import ThemeToggle from '$lib/components/app/ThemeToggle.svelte';
	import { Progress } from '$lib/components/ui/progress/index.js';
	import type { BankData } from '$lib/content';
	import { dict } from '$lib/i18n';
	import { keepInPanel } from '$lib/lesson';
	import { progress } from '$lib/progress.svelte';
	import { pathFor, router } from '$lib/router.svelte';
	import { cn } from '$lib/utils.js';

	let {
		data,
		active,
		showControls = true,
		onnavigate,
	}: {
		data: BankData;
		active: string | null;
		showControls?: boolean;
		onnavigate?: (e: MouseEvent) => void;
	} = $props();

	const lang = $derived(router.route.lang);
	const t = $derived(dict[lang]);
	const score = $derived(progress.questions());
	const pct = $derived(score.total ? Math.round((score.done / score.total) * 100) : 0);

	let root: HTMLElement | undefined = $state();
	$effect(() => keepInPanel(root, active));
</script>

<div class="px-4 pt-5 pb-10" bind:this={root}>
	<a
		href={pathFor(lang, 'home')}
		onclick={onnavigate}
		class="font-display flex items-center gap-2.5 rounded-md text-lg leading-tight font-extrabold"
	>
		<BrandMark />
		{data.brand}
	</a>

	{#if showControls}
		<div class="mt-4 flex items-center gap-2">
			<LangSwitch />
			<ThemeToggle />
			<RailClose />
		</div>
	{/if}

	<div class="mt-4 flex flex-col items-start gap-1.5 text-sm font-medium">
		<a href={pathFor(lang, 'beginner')} onclick={onnavigate} class="text-primary inline-flex items-center gap-1.5 rounded-md">
			<ArrowLeftIcon class="size-3.5" />
			{t.bank.backToLessons}
		</a>
		<a href={pathFor(lang, 'home')} onclick={onnavigate} class="text-primary inline-flex items-center gap-1.5 rounded-md">
			<ArrowLeftIcon class="size-3.5" />
			{t.course.allLevels}
		</a>
	</div>

	<div class="mt-4 rounded-lg border px-3 py-2.5">
		<div class="text-muted-foreground flex justify-between text-[0.8rem] tabular-nums">
			<span>{t.bank.score}</span>
			<span>{pct}%</span>
		</div>
		<div class="mt-0.5">
			<b class="font-display text-[1.4rem] font-extrabold tabular-nums">{score.done}</b>
			<span class="text-muted-foreground text-sm">{t.bank.scoreCount(score.done, score.total)}</span>
		</div>
		<Progress value={score.done} max={score.total} class="mt-2" aria-label={t.bank.score} />
	</div>

	<div class="text-muted-foreground mt-5 px-2 py-1 text-[0.74rem] font-semibold tracking-[0.06em] uppercase">
		{t.bank.topics}
	</div>
	<ol>
		{#each data.topics as topic (topic.id)}
			{@const right = topic.questions.filter((q) => progress.has('exercises', q.n)).length}
			<li>
				<a
					href="#{topic.id}"
					onclick={onnavigate}
					aria-current={active === topic.id ? 'location' : undefined}
					class={cn(
						'grid grid-cols-[28px_1fr_auto] items-start gap-1.5 rounded-md px-2 py-1.5 text-[0.9rem] leading-snug transition-colors',
						active === topic.id ? 'bg-accent text-accent-foreground font-semibold' : 'hover:bg-muted',
					)}
				>
					<span class="text-muted-foreground pt-0.5 font-mono text-xs">{topic.num.replace(/\D+/g, '') || '★'}</span>
					<span>{@html topic.title}</span>
					<span
						class={cn(
							'rounded-full px-1.5 py-px font-mono text-[0.72rem] tabular-nums transition-colors',
							right === topic.questions.length ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
						)}
					>
						{right ? `${right}/${topic.questions.length}` : topic.questions.length}
					</span>
				</a>
			</li>
		{/each}
	</ol>
</div>
