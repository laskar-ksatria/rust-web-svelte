<script lang="ts">
	import Seo from '$lib/components/app/Seo.svelte';
	import { seoFor } from '$lib/seo';
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import ExerciseNav from '$lib/components/app/ExerciseNav.svelte';
	import MobileBar from '$lib/components/app/MobileBar.svelte';
	import NavSheet from '$lib/components/app/NavSheet.svelte';
	import RailLayout from '$lib/components/app/RailLayout.svelte';
	import SiteFooter from '$lib/components/app/SiteFooter.svelte';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import * as Card from '$lib/components/ui/card/index.js';
	import { Checkbox } from '$lib/components/ui/checkbox/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import * as ToggleGroup from '$lib/components/ui/toggle-group/index.js';
	import type { BankData, Question } from '$lib/content';
	import { dict, type QType } from '$lib/i18n';
	import { lesson, reveal, trackActive } from '$lib/lesson';
	import { progress } from '$lib/progress.svelte';
	import { router } from '$lib/router.svelte';
	import { cn } from '$lib/utils.js';

	let { data }: { data: BankData } = $props();

	const lang = $derived(router.route.lang);
	const t = $derived(dict[lang]);
	const labels = $derived({ copy: t.course.copy, copied: t.course.copied });

	const TYPES: QType[] = ['pg', 'out', 'dbg', 'kode'];
	const TONE: Record<QType, string> = {
		pg: 'bg-accent text-primary',
		out: 'bg-info-soft text-info',
		dbg: 'bg-warn-soft text-warn',
		kode: 'bg-oxide-soft text-oxide',
	};

	let filter = $state<'all' | QType>('all');
	const matches = (q: Question) => filter === 'all' || q.type === filter;
	const visibleCount = $derived(data.topics.reduce((n, tp) => n + tp.questions.filter(matches).length, 0));

	let list: HTMLElement | undefined = $state();
	let allOpen = $state(false);
	function toggleAll() {
		allOpen = !allOpen;
		list?.querySelectorAll<HTMLDetailsElement>('details.kunci').forEach((d) => (d.open = allOpen));
	}

	let active = $state<string | null>(null);
	const sections: HTMLElement[] = $state([]);
	$effect(() =>
		trackActive(
			sections.filter(Boolean),
			(id) => {
				active = id;
				router.anchor = id;
			},
		),
	);
</script>

<Seo meta={seoFor(lang, 'exercises', data)} />

<MobileBar letter="R" title={data.brand} />

<RailLayout>
	{#snippet panel()}
		<ExerciseNav {data} {active} />
	{/snippet}

	<main class="px-4 pb-28 lg:px-6 lg:pb-20">
		<div class="mx-auto max-w-[780px]">
			<header class="pt-10 pb-6 lg:pt-14">
				<div class="text-oxide font-mono text-[0.8rem]">{data.eyebrow}</div>
				<h1 class="font-display mt-1 mb-3 text-[clamp(2rem,5vw,3.1rem)] font-extrabold tracking-[-0.01em]">
					{@html data.title}
				</h1>
				<div class="lesson text-muted-foreground">
					{#each data.intro as p, i (i)}
						<p>{@html p}</p>
					{/each}
				</div>
				<div class="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
					{#each data.stats as s, i (i)}
						<div class="bg-card rounded-lg border px-3.5 py-3">
							<b class="font-display block text-[1.6rem] leading-tight font-extrabold tabular-nums">{s.count}</b>
							<span class="text-muted-foreground text-[0.82rem]">{s.label}</span>
						</div>
					{/each}
				</div>
			</header>

			<div
				class="bg-background/95 supports-[backdrop-filter]:bg-background/80 sticky top-14 z-20 -mx-4 flex items-center gap-2 overflow-x-auto border-y px-4 py-2.5 backdrop-blur [scrollbar-width:none] sm:flex-wrap sm:overflow-visible lg:top-0 lg:mx-0 lg:border-x-0 lg:px-0"
				role="toolbar"
				aria-label={t.bank.filter}
			>
				<ToggleGroup.Root
					type="single"
					variant="outline"
					size="sm"
					spacing={1}
					value={filter}
					onValueChange={(v: string) => (filter = (v || 'all') as 'all' | QType)}
					aria-label={t.bank.filter}
					class="shrink-0 sm:flex-wrap"
				>
					<ToggleGroup.Item value="all" class="data-[state=on]:bg-foreground data-[state=on]:text-background rounded-full px-3 text-[0.82rem]">
						{t.bank.all}
					</ToggleGroup.Item>
					{#each TYPES as type (type)}
						<ToggleGroup.Item value={type} class="data-[state=on]:bg-foreground data-[state=on]:text-background rounded-full px-3 text-[0.82rem]">
							{t.bank.types[type]}
						</ToggleGroup.Item>
					{/each}
				</ToggleGroup.Root>
				<span class="hidden flex-1 sm:block"></span>
				<Button variant="outline" size="sm" onclick={toggleAll} class="border-primary text-primary hover:bg-accent hover:text-primary shrink-0">
					{allOpen ? t.bank.closeAll : t.bank.openAll}
				</Button>
			</div>

			<div bind:this={list}>
				{#each data.topics as topic, ti (topic.id)}
					{@const shown = topic.questions.filter(matches)}
					<section
						id={topic.id}
						bind:this={sections[ti]}
						hidden={shown.length === 0}
						class="scroll-mt-32 pt-11 pb-2.5 lg:scroll-mt-20"
						use:reveal
					>
						<header class="mb-2 flex flex-wrap items-baseline gap-x-3.5 gap-y-1.5">
							<Badge
								class={cn(
									'h-auto rounded-[5px] px-2 py-0.5 font-mono text-[0.8rem] font-semibold',
									topic.final ? 'bg-oxide text-white dark:text-[#1a0e08]' : 'bg-primary text-primary-foreground',
								)}
							>
								{topic.num}
							</Badge>
							<h2 class="font-display m-0 basis-full text-[1.6rem] leading-tight font-extrabold sm:flex-1 sm:basis-auto">{@html topic.title}</h2>
							{#if topic.materi}
								<a href={topic.materi} class="text-primary inline-flex items-center gap-1 text-[0.85rem] font-semibold hover:underline">
									{t.bank.readLesson}
									<ArrowRightIcon class="size-3.5" />
								</a>
							{/if}
						</header>
						{#if topic.intro}
							<div class="lesson" use:lesson={labels}>{@html topic.intro}</div>
						{/if}

						{#each topic.questions as q (q.n)}
							{@const right = progress.has('exercises', q.n)}
							<Card.Root
								id="soal-{q.n}"
								hidden={!matches(q)}
								class={cn(
									'animate-in fade-in-0 slide-in-from-bottom-1 my-3.5 gap-0 rounded-xl px-[18px] pt-4 pb-2.5 shadow-none duration-300 motion-reduce:animate-none',
									right && 'border-primary/50',
								)}
							>
								<div class="flex items-center gap-2.5">
									<span class="text-muted-foreground min-w-[22px] font-mono text-[0.8rem] font-semibold">{q.n}</span>
									<Badge class={cn('h-auto rounded-[5px] px-2 py-0.5 font-mono text-[0.72rem] font-semibold', TONE[q.type])}>
										{t.bank.types[q.type]}
									</Badge>
									<div class="ml-auto flex items-center gap-2">
										<Checkbox
											id="benar-{q.n}"
											checked={right}
											onCheckedChange={(v) => progress.set('exercises', q.n, v === true)}
										/>
										<Label for="benar-{q.n}" class="text-muted-foreground cursor-pointer text-[0.8rem] font-normal">
											{t.bank.gotIt}
										</Label>
									</div>
								</div>
								<div class="lesson" use:lesson={labels}>{@html q.html}</div>
							</Card.Root>
						{/each}
					</section>
				{/each}
				{#if visibleCount === 0}
					<p class="text-muted-foreground py-16 text-center">{t.bank.empty}</p>
				{/if}
			</div>

			<SiteFooter note={t.bank.footer} class="mt-12 border-t pt-8" />
		</div>
	</main>
</RailLayout>

<NavSheet label={t.bank.topics}>
	{#snippet children(follow)}
		<ExerciseNav {data} {active} showControls={false} onnavigate={follow} />
	{/snippet}
</NavSheet>
