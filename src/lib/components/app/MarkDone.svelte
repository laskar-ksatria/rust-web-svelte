<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check';
	import { Button } from '$lib/components/ui/button/index.js';

	let { done, onclick, label, doneLabel }: { done: boolean; onclick: () => void; label: string; doneLabel: string } =
		$props();
</script>

<Button
	variant={done ? 'default' : 'outline'}
	size="lg"
	aria-pressed={done}
	{onclick}
	class={done ? 'px-4' : 'border-primary text-primary hover:bg-accent hover:text-primary px-4'}
>
	{#if done}
		<CheckIcon class="animate-in zoom-in-50 fade-in-0 duration-300" />
		{doneLabel}
	{:else}
		{label}
	{/if}
</Button>
