<script lang="ts">
	import { cn } from '$lib/utils.js';

	let { letter = 'R', class: className = '' }: { letter?: string; class?: string } = $props();
</script>

<span
	aria-hidden="true"
	class={cn(
		'bg-oxide font-display grid size-8 shrink-0 place-items-center rounded-lg text-[17px] font-extrabold text-white dark:text-[#1a0e08]',
		className,
	)}
>
	{letter}
</span>
