<script lang="ts">
	import Seo from '$lib/components/app/Seo.svelte';
	import { seoFor } from '$lib/seo';
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import CheckIcon from '@lucide/svelte/icons/check';	import BrandMark from '$lib/components/app/BrandMark.svelte';
	import Gear from '$lib/components/app/Gear.svelte';
	import HeroTerminal from '$lib/components/app/HeroTerminal.svelte';
	import InstallApp from '$lib/components/app/InstallApp.svelte';
	import LangSwitch from '$lib/components/app/LangSwitch.svelte';
	import SiteFooter from '$lib/components/app/SiteFooter.svelte';
	import ThemeToggle from '$lib/components/app/ThemeToggle.svelte';
	import { Progress } from '$lib/components/ui/progress/index.js';
	import { dict, type PageSlug } from '$lib/i18n';
	import { progress } from '$lib/progress.svelte';
	import { pathFor, router } from '$lib/router.svelte';
	import { cn } from '$lib/utils.js';
	import { onMount, type Component } from 'svelte';

	// The credit popup waits until the entrance is over, and loads only here.
	let Credit = $state.raw<Component>();
	onMount(() => {
		let gone = false;
		const popup = setTimeout(async () => {
			const m = await import('$lib/components/app/CreditDialog.svelte').catch(() => null); // offline and not saved yet
			if (!gone && m?.creditWanted()) Credit = m.default;
		}, 4000);
		return () => {
			gone = true;
			clearTimeout(popup);
		};
	});

	const lang = $derived(router.route.lang);
	const t = $derived(dict[lang]);

	interface Item {
		slug: PageSlug;
		step?: number;
		done: number;
		total: number;
		count: string;
	}

	// The levels form a sequence (1 → 2 → 3); the question bank branches off the beginner level.
	const items = $derived.by<Item[]>(() => {
		const b = progress.chapters('beginner');
		const q = progress.questions();
		const a = progress.chapters('advanced');
		const ai = progress.chapters('ai-agent');
		return [
			{ slug: 'beginner', step: 1, ...b, count: t.units.chapters(b.total) },
			{ slug: 'exercises', ...q, count: t.units.questions(q.total) },
			{ slug: 'advanced', step: 2, ...a, count: t.units.chapters(a.total) },
			{ slug: 'ai-agent', step: 3, ...ai, count: t.units.chapters(ai.total) },
		];
	});

	const chapters = $derived.by(() => {
		const all = items.filter((i) => i.step);
		return { done: all.reduce((s, i) => s + i.done, 0), total: all.reduce((s, i) => s + i.total, 0) };
	});
	const questions = $derived(items[1]);	const statusOf = (i: Item) => (i.done === 0 ? 'new' : i.done >= i.total ? 'complete' : 'started');

	// Faint Rust snippets drifting in the background (wide screens only).
	const TOKENS = [
		{ text: 'fn main() {', x: '5%', y: '15%', d: 0, cls: '' },
		{ text: 'let mut balance = 100;', x: '33%', y: '10%', d: -3, cls: 'max-lg:hidden' },
		{ text: 'Option<T>', x: '86%', y: '15%', d: -5, cls: '' },
		{ text: 'impl Display for Rupiah', x: '4%', y: '86%', d: -2, cls: '' },
		{ text: "&'a str", x: '42%', y: '91%', d: -6, cls: '' },
		{ text: 'match x { _ => () }', x: '70%', y: '90%', d: -4, cls: 'max-lg:hidden' },
		{ text: '#[derive(Debug)]', x: '58%', y: '6%', d: -7, cls: 'max-xl:hidden' },
		{ text: 'async fn', x: '93%', y: '52%', d: -1, cls: 'max-xl:hidden' },
		{ text: 'Vec<String>', x: '1.5%', y: '52%', d: -8, cls: 'max-xl:hidden' },
	];
</script>

<Seo meta={seoFor(lang, 'home')} />

<div class="relative isolate flex h-dvh flex-col overflow-hidden">
	<div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
		<!-- dot grid fading out toward the edges -->
		<div
			class="absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_45%,black,transparent)] bg-[size:24px_24px] opacity-80"
		></div>
		<!-- soft glows: oxide behind the headline, teal behind the levels (large screens only: big blurs are costly on phones) -->
		<div class="animate-breathe bg-oxide/20 absolute -top-56 -left-48 size-[40rem] rounded-full blur-[130px] max-lg:hidden"></div>
		<div
			class="animate-breathe bg-primary/15 absolute -right-48 -bottom-64 size-[42rem] rounded-full blur-[140px] [animation-delay:-6s] max-lg:hidden"
		></div>
		<!-- slowly turning gears (static on phones and tablets) -->
		<div
			class="text-oxide/15 absolute top-1/2 right-[-15rem] size-[46rem] -translate-y-1/2 max-lg:top-auto max-lg:right-[-13rem] max-lg:bottom-[-17rem] max-lg:size-[30rem] max-lg:translate-y-0"
		>
			<Gear class="animate-spin-slow size-full max-lg:animate-none" />
		</div>
		<div class="text-primary/15 absolute top-[7%] right-[24rem] size-[13rem] max-lg:hidden">
			<Gear teeth={12} class="animate-spin-slow-reverse size-full" />
		</div>
		{#each TOKENS as tok (tok.text)}
			<span
				class="animate-float text-muted-foreground/35 absolute font-mono text-xs whitespace-nowrap max-md:hidden {tok.cls}"
				style="left:{tok.x}; top:{tok.y}; animation-delay:{tok.d}s"
			>
				{tok.text}
			</span>
		{/each}
	</div>
<header class="flex shrink-0 items-center justify-between gap-3 px-5 py-4 tiny:py-2.5 sm:px-8">
		<span class="font-display flex items-center gap-2.5 text-lg font-extrabold">
			<BrandMark />
			{t.site}
		</span>
		<div class="flex items-center gap-2">
			<LangSwitch />
			<ThemeToggle />
		</div>
	</header>

	<main
		class="mx-auto grid min-h-0 w-full max-w-6xl flex-1 content-center gap-7 px-5 tiny:gap-3 sm:px-8 sm:landscape:max-lg:grid-cols-2 sm:landscape:max-lg:items-center lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16"
	>		<section class="min-w-0">
			<span
				class="animate-in fade-in-0 slide-in-from-bottom-2 bg-card/60 text-muted-foreground mb-5 inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs duration-700 lg:backdrop-blur motion-reduce:animate-none max-lg:animate-none max-sm:[@media(max-height:820px)]:hidden tiny:hidden"
			>
				<span aria-hidden="true">🦀</span>
				{t.badge}
			</span>
			<h1
				class="from-foreground via-foreground to-muted-foreground bg-linear-to-b bg-clip-text text-transparent font-display animate-in fade-in-0 slide-in-from-bottom-3 max-w-[13ch] text-[clamp(2rem,6.2vw,4.4rem)] leading-[1.02] font-extrabold tracking-[-0.025em] duration-700 motion-reduce:animate-none max-lg:animate-none short:text-[clamp(1.85rem,5vw,3.6rem)] tiny:text-[clamp(1.5rem,4.4vw,2.6rem)]"
			>
				{t.landing.title}
			</h1>
			<p
				class="text-muted-foreground animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-both mt-4 max-w-[44ch] text-base delay-150 duration-700 motion-reduce:animate-none max-lg:animate-none tiny:hidden sm:text-lg"
			>
				{t.landing.lead}
			</p>
			<p
				class="text-muted-foreground animate-in fade-in-0 fill-mode-both mt-5 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[0.8rem] tabular-nums delay-300 duration-700 motion-reduce:animate-none max-lg:animate-none short:max-sm:hidden tiny:hidden"
			>
				<span>{t.landing.chaptersDone(chapters.done, chapters.total)}</span>				<span>{t.landing.questionsRight(questions.done, questions.total)}</span>
			</p>
			<div
				class="animate-in fade-in-0 slide-in-from-bottom-3 fill-mode-both mt-8 delay-500 duration-700 motion-reduce:animate-none max-lg:animate-none max-lg:hidden short:hidden"
			>
				<HeroTerminal output={t.terminal.output} label={t.terminal.label} />
			</div>
		</section>		<nav
			aria-label={t.landing.path}
			class="lg:bg-card/45 animate-in fade-in-0 fill-mode-both min-w-0 delay-200 duration-700 motion-reduce:animate-none max-lg:animate-none lg:rounded-2xl lg:border lg:p-3 lg:shadow-2xl lg:shadow-black/25 lg:backdrop-blur-md"
		>
			<ol class="relative">
				{#each items as item, i (item.slug)}
					{@const st = statusOf(item)}
					{@const branch = !item.step}
					<li
						class={cn(
							// Track segment: runs through every row, from the first node to the last one.
							'relative before:absolute before:top-0 before:bottom-0 before:left-[19px] before:w-0.5 before:origin-top before:animate-track motion-reduce:before:animate-none max-lg:before:animate-none',
							'first:before:top-8 last:before:bottom-auto last:before:h-8',
							st === 'complete' && !branch ? 'before:bg-oxide' : 'before:bg-border',
							branch &&
								"after:absolute after:top-[31px] after:left-[20px] after:h-0.5 after:w-[27px] after:origin-left after:animate-track-x motion-reduce:after:animate-none max-lg:after:animate-none",
							branch && (st === 'complete' ? 'after:bg-oxide' : 'after:bg-border'),
						)}
						style="--track-delay:{150 + i * 140}ms; --branch-delay:{350 + i * 140}ms"
					>
						<a
							href={pathFor(lang, item.slug)}
							class={cn(
								'group animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-both relative flex items-start gap-3 rounded-xl border border-transparent py-3 pr-3 duration-500 motion-reduce:animate-none max-lg:animate-none tiny:py-2',
								'hover:bg-card/80 hover:border-border focus-visible:bg-card transition-colors duration-200',
								branch ? 'pl-[78px]' : 'pl-[54px]',
							)}
							style="animation-delay:{260 + i * 120}ms"
						>
							<span
								aria-hidden="true"
								class={cn(
									'animate-node motion-reduce:animate-none max-lg:animate-none absolute grid place-items-center rounded-full border-2 font-mono font-semibold transition-colors',
									branch ? 'top-[22px] left-[47px] size-5 text-[0px]' : 'top-4 left-1 size-8 text-[0.8rem]',
									st === 'new' && 'bg-background border-border text-muted-foreground',
									st === 'started' &&
										'border-primary bg-accent text-primary shadow-[0_0_0_5px_color-mix(in_oklab,var(--primary)_16%,transparent)]',
									st === 'complete' && 'border-oxide bg-oxide text-white shadow-[0_0_20px_-2px_var(--oxide)] dark:text-[#1a0e08]',
								)}
								style="animation-delay:{320 + i * 120}ms"
							>
								{#if st === 'complete' && !branch}
									<CheckIcon class="size-4" strokeWidth={3} />
								{:else if item.step}
									{item.step}
								{/if}
							</span>

							<span class="min-w-0 flex-1">
								<span class="flex items-baseline justify-between gap-3">
									<span class={cn('font-display font-bold', branch ? 'text-base' : 'text-lg tiny:text-base sm:text-xl')}>
										{t.levels[item.slug].name}
									</span>
									<span class="text-muted-foreground shrink-0 font-mono text-xs tabular-nums">
										{item.done ? `${item.done}/${item.total}` : item.count}
									</span>
								</span>
								<span class="text-muted-foreground mt-0.5 block text-sm leading-snug max-lg:short:hidden tiny:hidden">
									{t.levels[item.slug].desc}
								</span>
								{#if item.done > 0}
									<Progress
										value={item.done}
										max={item.total}
										class={cn('mt-2 h-1', st === 'complete' && '[&>[data-slot=progress-indicator]]:bg-oxide')}
										aria-label={t.levels[item.slug].name}
									/>
								{/if}
							</span>

							<ArrowRightIcon
								class="text-muted-foreground group-hover:text-foreground mt-1.5 size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
							/>
						</a>
					</li>
				{/each}
			</ol>
		</nav>
	</main>

	<SiteFooter note={t.landing.saved} compact class="shrink-0 px-5 py-4 max-sm:gap-x-3 max-sm:py-2.5 tiny:py-2 sm:px-8">
		<InstallApp />
	</SiteFooter>
</div>

{#if Credit}<Credit />{/if}
