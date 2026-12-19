<script lang="ts">
	import Seo from '$lib/components/app/Seo.svelte';
	import { seoFor } from '$lib/seo';
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import CourseNav from '$lib/components/app/CourseNav.svelte';
	import MarkDone from '$lib/components/app/MarkDone.svelte';
	import MobileBar from '$lib/components/app/MobileBar.svelte';
	import NavSheet from '$lib/components/app/NavSheet.svelte';
	import RailLayout from '$lib/components/app/RailLayout.svelte';
	import SiteFooter from '$lib/components/app/SiteFooter.svelte';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import type { Chapter, CourseData } from '$lib/content';
	import { dict, type CourseSlug, type PageSlug } from '$lib/i18n';
	import { lesson, reveal, trackActive } from '$lib/lesson';
	import { progress } from '$lib/progress.svelte';
	import { pathFor, router } from '$lib/router.svelte';
	import { cn } from '$lib/utils.js';

	let { data }: { data: CourseData } = $props();

	const lang = $derived(router.route.lang);
	const t = $derived(dict[lang]);
	const labels = $derived({ copy: t.course.copy, copied: t.course.copied });

	let active = $state<string | null>(null);
	const sections: HTMLElement[] = $state([]);
	$effect(() =>
		trackActive(sections, (id) => {
			active = id;
			router.anchor = id;
		}),
	);

	const RELATED: Record<CourseSlug, PageSlug[]> = {
		beginner: ['exercises', 'advanced', 'ai-agent'],
		advanced: ['beginner', 'exercises', 'ai-agent'],
		'ai-agent': ['beginner', 'advanced', 'exercises'],
	};

	const stageOf = (c: Chapter) => data.stages[c.stageIndex];
	const numLabel = (c: Chapter) => (c.stage === 't0' ? `${stageOf(c).name} ${c.n}` : `${t.course.chapter} ${c.n}`);
	const badgeTone = (stage: string) =>
		stage === 't0'
			? 'bg-foreground text-background'
			: stage === 't4'
				? 'bg-oxide text-white dark:text-[#1a0e08]'
				: 'bg-primary text-primary-foreground';
	const roadmapTone = (tone: string) =>
		tone === 't0' ? 'border-t-muted-foreground' : tone === 't4' ? 'border-t-oxide' : 'border-t-primary';
	const swatch: Record<string, string> = { oxide: 'bg-oxide', primary: 'bg-primary', warn: 'bg-warn' };
</script>

<Seo meta={seoFor(lang, data.slug, data)} />

<MobileBar letter={data.brandLetter} title={data.brand} />

<RailLayout>
	{#snippet panel()}
		<CourseNav {data} {active} />
	{/snippet}

	<main class="px-4 pb-28 lg:px-6 lg:pb-20">
		<div class="mx-auto max-w-[780px]">
			<header class="border-b pt-10 pb-7 lg:pt-14">
				<div class="text-oxide font-mono text-[0.8rem]">{data.eyebrow}</div>
				<h1 class="font-display mt-1 mb-3 text-[clamp(2rem,5vw,3.1rem)] font-extrabold tracking-[-0.01em]">
					{@html data.title}
				</h1>
				<div class="lesson text-muted-foreground">
					{#each data.intro as p, i (i)}
						<p>{@html p}</p>
					{/each}
				</div>

				<div class="mt-6 grid grid-cols-1 gap-2.5 min-[461px]:grid-cols-2 md:grid-cols-[repeat(auto-fit,minmax(140px,1fr))]">
					{#each data.stages as stage (stage.label)}
						<div class={cn('bg-card rounded-lg border border-t-[3px] px-3 pt-3 pb-2.5', roadmapTone(stage.tone))}>
							<span class="text-muted-foreground block font-mono text-[0.72rem]">{stage.label}</span>
							<strong class="font-display text-[0.98rem]">{stage.name}</strong>
							<ul class="mt-2 text-[0.82rem] leading-[1.45]">
								{#each stage.items as item (item.id)}
									<li>
										<a href="#{item.id}" class="text-muted-foreground hover:text-primary hover:underline">
											{@html item.label}
										</a>
									</li>
								{/each}
							</ul>
						</div>
					{/each}
				</div>

				<div class="text-muted-foreground mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[0.86rem]">
					{#each t.course.legend as l (l.name)}
						<span class="inline-flex items-center gap-1.5">
							<i class={cn('inline-block size-2.5 rounded-[2px]', swatch[l.tone])}></i>
							<b class="text-foreground font-semibold">{l.name}</b>
							{l.text}
						</span>
					{/each}
				</div>
				<div class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.86rem]">
					<span class="text-muted-foreground">{t.course.related}:</span>
					{#each RELATED[data.slug] as slug (slug)}
						<a href={pathFor(lang, slug)} class="text-primary inline-flex items-center gap-1 font-semibold hover:underline">
							{t.levels[slug].name}
							<ArrowRightIcon class="size-3.5" />
						</a>
					{/each}
				</div>
			</header>

			{#each data.chapters as c, i (c.id)}
				{@const next = data.chapters[i + 1]}
				{@const done = progress.has(data.slug, c.id)}
				<section id={c.id} bind:this={sections[i]} class="border-b pt-14 pb-7" use:reveal>
					<header>
						<div class="flex flex-wrap items-center gap-3 text-[0.8rem]">
							<Badge class={cn('h-auto rounded-[5px] px-2 py-0.5 font-mono text-[0.8rem] font-semibold', badgeTone(c.stage))}>
								{numLabel(c)}
							</Badge>
							<span class="text-muted-foreground">{stageOf(c).label} · {stageOf(c).name}</span>
						</div>
						<h2 class="font-display mt-2 mb-1.5 text-[clamp(1.6rem,3.6vw,2.15rem)] font-extrabold tracking-[-0.01em]">
							{@html c.title}
						</h2>
						<p class="lesson-inline text-muted-foreground mb-5 text-[1.08rem]">{@html c.lead}</p>
					</header>

					<div class="lesson" use:lesson={labels}>{@html c.html}</div>

					<footer class="mt-8 flex flex-wrap items-center justify-between gap-3">
						<MarkDone
							{done}
							label={t.course.markDone}
							doneLabel={t.course.done}
							onclick={() => progress.toggle(data.slug, c.id)}
						/>
						{#if next}
							<a href="#{next.id}" class="text-primary inline-flex items-center gap-1.5 text-[0.92rem] font-semibold hover:underline">
								<span>{t.course.next}: {@html next.title}</span>
								<ArrowRightIcon class="size-4 shrink-0" />
							</a>
						{/if}
					</footer>
				</section>
			{/each}

			<SiteFooter note={t.course.footer} class="pt-8" />
		</div>
	</main>
</RailLayout>

<NavSheet label={t.course.chapterList}>
	{#snippet children(follow)}
		<CourseNav {data} {active} showControls={false} onnavigate={follow} />
	{/snippet}
</NavSheet>
