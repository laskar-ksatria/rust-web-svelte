<script lang="ts">
	import GripVerticalIcon from '@lucide/svelte/icons/grip-vertical';
	import PanelLeftOpenIcon from '@lucide/svelte/icons/panel-left-open';
	import type { Snippet } from 'svelte';
	import { fade } from 'svelte/transition';
	import { Button } from '$lib/components/ui/button/index.js';
	import { ScrollArea } from '$lib/components/ui/scroll-area/index.js';
	import { dict } from '$lib/i18n';
	import { RAIL_DEFAULT, RAIL_MIN, rail } from '$lib/rail.svelte';
	import { router } from '$lib/router.svelte';
	import { cn } from '$lib/utils.js';

	let { panel, children }: { panel: Snippet; children: Snippet } = $props();

	const t = $derived(dict[router.route.lang]);

	// Drag the right edge of the panel to resize it.
	function startDrag(e: PointerEvent) {
		if (e.button !== 0) return;
		e.preventDefault();
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
		rail.dragging = true;
		document.body.style.cursor = 'col-resize';
		document.body.style.userSelect = 'none';
	}
	function drag(e: PointerEvent) {
		if (rail.dragging) rail.resize(e.clientX);
	}
	function endDrag() {
		if (!rail.dragging) return;
		rail.dragging = false;
		document.body.style.cursor = '';
		document.body.style.userSelect = '';
		rail.save();
	}
	function keyResize(e: KeyboardEvent) {
		const step = e.shiftKey ? 48 : 16;
		const next: Record<string, number> = {
			ArrowLeft: rail.width - step,
			ArrowRight: rail.width + step,
			Home: RAIL_MIN,
			End: rail.max,
		};
		if (!(e.key in next)) return;
		e.preventDefault();
		rail.resize(next[e.key]);
		rail.save();
	}
	function reset() {
		rail.resize(RAIL_DEFAULT);
		rail.save();
	}
</script>

<div
	class={cn(
		'lg:grid lg:grid-cols-[var(--rail-col)_minmax(0,1fr)]',
		!rail.dragging && 'lg:transition-[grid-template-columns] lg:duration-300 lg:ease-[cubic-bezier(0.16,1,0.3,1)]',
	)}
	style="--rail-col: {rail.loaded ? `${rail.open ? rail.width : 0}px` : `var(--rail-col0, ${RAIL_DEFAULT}px)`}"
>
	<aside class="sticky top-0 hidden h-dvh lg:block" inert={!rail.open} aria-hidden={!rail.open}>
		<!-- Fixed inner width: the panel slides out instead of squeezing its text while closing. -->
		<div class="h-full overflow-hidden">
			<div class="bg-card h-full border-r" style="width: {rail.loaded ? `${rail.width}px` : `var(--rail-w0, ${RAIL_DEFAULT}px)`}">
				<ScrollArea class="h-full">
					{@render panel()}
				</ScrollArea>
			</div>
		</div>
		{#if rail.open}
			<!-- WAI-ARIA window splitter: a focusable separator that is resized with the arrow keys. -->
			<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
			<div
				role="separator"
				aria-orientation="vertical"
				aria-label={t.rail.resize}
				aria-valuemin={RAIL_MIN}
				aria-valuemax={rail.max}
				aria-valuenow={rail.width}
				tabindex="0"
				title={t.rail.resizeHint}
				data-dragging={rail.dragging || undefined}
				class="group absolute top-0 right-0 z-20 flex h-full w-3 translate-x-1/2 cursor-col-resize justify-center outline-none"
				transition:fade={{ duration: 150 }}
				onpointerdown={startDrag}
				onpointermove={drag}
				onpointerup={endDrag}
				onpointercancel={endDrag}
				ondblclick={reset}
				onkeydown={keyResize}
			>
				<!-- the border lights up while hovering or dragging -->
				<span
					class="group-hover:bg-primary/70 group-focus-visible:bg-primary group-data-dragging:bg-primary h-full w-0.5 bg-transparent transition-colors duration-150"
				></span>
				<!-- grip: always visible, so the edge reads as something to pull -->
				<span
					class="bg-card text-muted-foreground group-hover:border-primary group-hover:text-primary group-focus-visible:border-primary group-focus-visible:text-primary group-data-dragging:border-primary group-data-dragging:bg-primary group-data-dragging:text-primary-foreground absolute top-1/2 left-1/2 grid h-12 w-4 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border shadow-md shadow-black/30 transition-[color,background-color,border-color,scale] duration-200 group-hover:scale-110 group-data-dragging:scale-110"
				>
					<GripVerticalIcon class="size-3.5" />
				</span>
			</div>
		{/if}
	</aside>

	{@render children()}
</div>

{#if !rail.open}
	<Button
		variant="outline"
		size="icon"
		onclick={() => rail.setOpen(true)}
		aria-label={t.rail.open}
		title={t.rail.open}
		class="bg-card/80 animate-in fade-in-0 slide-in-from-left-2 fixed top-4 left-4 z-30 hidden backdrop-blur duration-300 lg:inline-flex"
	>
		<PanelLeftOpenIcon />
	</Button>
{/if}
