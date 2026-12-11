<script lang="ts">
	// A small terminal that types out creating and running a first Rust program.
	let { output, label }: { output: string; label: string } = $props();

	interface Line {
		text: string;
		kind: 'cmd' | 'dim' | 'ok' | 'out';
	}
	const lines = $derived<Line[]>([
		{ kind: 'cmd', text: 'cargo new hello_rust' },
		{ kind: 'dim', text: '    Creating binary (application) `hello_rust` package' },
		{ kind: 'cmd', text: 'cd hello_rust && cargo run' },
		{ kind: 'ok', text: '   Compiling hello_rust v0.1.0' },
		{ kind: 'dim', text: '    Finished `dev` profile [unoptimized + debuginfo] in 0.42s' },
		{ kind: 'out', text: output },
	]);

	let current = $state(0); // index of the line being written
	let typed = $state(0); // characters typed on the current command line

	$effect(() => {
		const all = lines;
		current = 0;
		typed = 0;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			current = all.length;
			return;
		}
		let alive = true;
		const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
		(async () => {
			await wait(900);
			for (let i = 0; i < all.length && alive; i++) {
				current = i;
				typed = 0;
				if (all[i].kind === 'cmd') {
					for (let c = 1; c <= all[i].text.length && alive; c++) {
						typed = c;
						await wait(38 + Math.random() * 40);
					}
					await wait(380);
				} else {
					await wait(all[i].kind === 'out' ? 520 : 260);
				}
			}
			if (alive) current = all.length;
		})();
		return () => {
			alive = false;
		};
	});

	const tone: Record<Line['kind'], string> = {
		cmd: 'text-code-ink',
		dim: 'text-[#77828f]',
		ok: 'text-[#6fe0c8]',
		out: 'text-[#f2d48a] font-semibold',
	};
</script>

<div
	class="border-border/80 bg-code/90 w-full max-w-[30rem] overflow-hidden rounded-xl border shadow-2xl shadow-black/40 backdrop-blur"
	role="img"
	aria-label={`${label}: cargo new hello_rust, cargo run → ${output}`}
>
	<div class="flex items-center gap-1.5 border-b border-white/10 px-3.5 py-2.5" aria-hidden="true">
		<i class="size-2.5 rounded-full bg-[#ff5f57]"></i>
		<i class="size-2.5 rounded-full bg-[#febc2e]"></i>
		<i class="size-2.5 rounded-full bg-[#28c840]"></i>
		<span class="ml-2 font-mono text-[0.72rem] text-[#8d98a6]">~/hello_rust</span>
	</div>
	<pre class="m-0 overflow-hidden px-4 py-3.5 font-mono text-[0.78rem] leading-[1.7]" aria-hidden="true">{#each lines as line, i (i)}<span
				class="block whitespace-pre {tone[line.kind]} {i > current ? 'invisible' : ''}"
				>{#if line.kind === 'cmd'}<span class="text-oxide">$ </span>{/if}{line.kind === 'cmd' && i === current
					? line.text.slice(0, typed)
					: line.text}{#if i === current && line.kind === 'cmd'}<span class="animate-caret bg-code-ink ml-px inline-block h-[1.05em] w-[0.55em] translate-y-[0.18em]"></span>{/if}</span
			>{/each}<span class="block {current < lines.length ? 'invisible' : ''}"><span class="text-oxide">$ </span><span
				class="animate-caret bg-code-ink inline-block h-[1.05em] w-[0.55em] translate-y-[0.18em]"
			></span></span></pre>
</div>
