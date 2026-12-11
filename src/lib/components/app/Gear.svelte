<script lang="ts">
	// Decorative gear outline drawn from code: `teeth` teeth around a ring.
	let { teeth = 18, class: className = '' }: { teeth?: number; class?: string } = $props();

	const path = $derived.by(() => {
		const root = 84;
		const tip = 100;
		const step = (Math.PI * 2) / teeth;
		const pts: string[] = [];
		for (let i = 0; i < teeth; i++) {
			const a = i * step;
			for (const [r, w] of [
				[root, -0.3],
				[tip, -0.18],
				[tip, 0.18],
				[root, 0.3],
			] as const) {
				const ang = a + w * step;
				pts.push(`${(Math.cos(ang) * r).toFixed(2)},${(Math.sin(ang) * r).toFixed(2)}`);
			}
		}
		return `M${pts.join('L')}Z`;
	});
</script>

<svg viewBox="-110 -110 220 220" fill="none" stroke="currentColor" aria-hidden="true" class={className}>
	<path d={path} stroke-width="1.6" stroke-linejoin="round" />
	<circle r="62" stroke-width="1.2" />
	<circle r="22" stroke-width="1.6" />
	{#each Array.from({ length: 6 }, (_, i) => i) as i (i)}
		<line
			x1={Math.cos((i * Math.PI) / 3) * 22}
			y1={Math.sin((i * Math.PI) / 3) * 22}
			x2={Math.cos((i * Math.PI) / 3) * 62}
			y2={Math.sin((i * Math.PI) / 3) * 62}
			stroke-width="1"
		/>
	{/each}
</svg>
