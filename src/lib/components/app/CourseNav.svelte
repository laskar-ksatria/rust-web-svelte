<script lang="ts">
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import CheckIcon from '@lucide/svelte/icons/check';
	import BrandMark from '$lib/components/app/BrandMark.svelte';
	import LangSwitch from '$lib/components/app/LangSwitch.svelte';
	import RailClose from '$lib/components/app/RailClose.svelte';
	import ThemeToggle from '$lib/components/app/ThemeToggle.svelte';
	import { Progress } from '$lib/components/ui/progress/index.js';
	import type { CourseData } from '$lib/content';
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
		data: CourseData;
		active: string | null;
		showControls?: boolean;
		onnavigate?: (e: MouseEvent) => void;
	} = $props();

	const lang = $derived(router.route.lang);
	const t = $derived(dict[lang]);
	const count = $derived(progress.chapters(data.slug));
	const byId = $derived(new Map(data.chapters.map((c) => [c.id, c])));
	const plain = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

	let root: HTMLElement | undefined = $state();
	$effect(() => keepInPanel(root, active));
</script>

<div class="px-4 pt-5 pb-10" bind:this={root}>
	<a
		href={pathFor(lang, 'home')}
		onclick={onnavigate}
		class="font-display flex items-center gap-2.5 rounded-md text-lg leading-tight font-extrabold"
	>
		<BrandMark letter={data.brandLetter} />
		{data.brand}
	</a>

	{#if showControls}
		<div class="mt-4 flex items-center gap-2">
			<LangSwitch />
			<ThemeToggle />
			<RailClose />
		</div>
	{/if}

	<div class="mt-5">
		<div class="text-muted-foreground mb-1.5 flex justify-between text-[0.8rem] tabular-nums">
			<span>{t.course.progress}</span>
			<span>{t.course.progressCount(count.done, count.total)}</span>
		</div>
		<Progress value={count.done} max={count.total} aria-label={t.course.progress} />
	</div>

	<a
		href={pathFor(lang, 'home')}
		onclick={onnavigate}
		class="text-primary mt-4 inline-flex items-center gap-1.5 rounded-md text-sm font-medium"
	>
		<ArrowLeftIcon class="size-3.5" />
		{t.course.allLevels}
	</a>

	{#each data.stages as stage (stage.label)}
		<div class="mt-5">
			<div class="text-muted-foreground px-2 py-1 text-[0.74rem] font-semibold tracking-[0.06em] uppercase">
				<span class="text-oxide mr-1.5">{stage.label}</span>{stage.name}
			</div>
			<ol>
				{#each stage.chapters as id (id)}
					{@const c = byId.get(id)}
					{@const done = progress.has(data.slug, id)}
					{#if c}
						<li class="relative">
							<a
								href="#{id}"
								onclick={onnavigate}
								aria-current={active === id ? 'location' : undefined}
								class={cn(
									'grid grid-cols-[34px_1fr] items-start gap-1.5 rounded-md py-1.5 pr-10 pl-2 text-[0.9rem] leading-snug transition-colors duration-200',
									active === id ? 'bg-accent text-accent-foreground font-semibold' : 'hover:bg-muted',
								)}
							>
								<span class="text-muted-foreground pt-0.5 font-mono text-xs">{c.n}</span>
								<span>{@html c.title}</span>
							</a>
							<!-- Separate from the link: clicking the circle ticks the chapter without leaving the page position. -->
							<button
								type="button"
								aria-pressed={done}
								aria-label={t.toggleDone(plain(c.title), done)}
								title={t.toggleDone(plain(c.title), done)}
								onclick={() => progress.toggle(data.slug, id)}
								class="group/chk hover:bg-muted absolute top-[3px] right-1.5 grid size-7 place-items-center rounded-full transition-colors"
							>
								<span
									class={cn(
										'grid size-4 place-items-center rounded-full border-[1.5px] transition-all duration-300',
										done
											? 'border-primary bg-primary text-primary-foreground'
											: 'border-border group-hover/chk:border-primary group-hover/chk:scale-110',
									)}
								>
									{#if done}
										<CheckIcon class="animate-in zoom-in-50 fade-in-0 size-2.5 duration-300" strokeWidth={4} />
									{/if}
								</span>
							</button>
						</li>
					{/if}
				{/each}
			</ol>
		</div>
	{/each}
</div>
