<script lang="ts" module>
	// Who made this site, shown once per page load on the landing page until "don't show again" is ticked.
	const KEY = 'belajar-rust:credit';
	let shown = false;

	export function creditWanted() {
		if (shown) return false;
		try {
			return localStorage.getItem(KEY) !== 'off';
		} catch {
			return true;
		}
	}
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import BrandMark from '$lib/components/app/BrandMark.svelte';
	import SocialLinks from '$lib/components/app/SocialLinks.svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Checkbox } from '$lib/components/ui/checkbox/index.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { dict } from '$lib/i18n';
	import { router } from '$lib/router.svelte';
	import { AUTHOR } from '$lib/site';

	const t = $derived(dict[router.route.lang].credit);

	let open = $state(false);
	let never = $state(false);
	onMount(() => {
		shown = true;
		open = true; // opening after mount lets the dialog animate in
	});

	// However it is closed (button, Escape, or a click outside), the tick counts.
	function remember(isOpen: boolean) {
		if (isOpen || !never) return;
		try {
			localStorage.setItem(KEY, 'off');
		} catch {
			// ignore unavailable storage
		}
	}
</script>

<Dialog.Root bind:open onOpenChange={remember}>
	<Dialog.Content
		showCloseButton={false}
		class="gap-5 overflow-hidden duration-300 data-open:slide-in-from-bottom-6 motion-reduce:animate-none"
		onOpenAutoFocus={(e) => {
			// Focus the dialog itself, so no link inside starts out highlighted.
			e.preventDefault();
			(e.currentTarget as HTMLElement | null)?.focus();
		}}
	>
		<span aria-hidden="true" class="from-oxide to-primary absolute inset-x-0 top-0 h-1 bg-linear-to-r"></span>
		<Dialog.Header class="items-start gap-3 text-left">
			<BrandMark class="size-11" />
			<Dialog.Title class="font-display text-[1.45rem] leading-tight font-extrabold">{t.title} <span class="text-oxide inline-block whitespace-nowrap">{AUTHOR.name}</span></Dialog.Title>
			<Dialog.Description class="text-[0.95rem] leading-relaxed">{t.text}</Dialog.Description>
		</Dialog.Header>
		<SocialLinks />
		<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t pt-5">
			<Label class="cursor-pointer py-1 text-[0.92rem] font-normal">
				<Checkbox bind:checked={never} />
				{t.never}
			</Label>
			<Button class="h-10 px-5 font-semibold" onclick={() => ((open = false), remember(false))}>{t.close}</Button>
		</div>
	</Dialog.Content>
</Dialog.Root>
