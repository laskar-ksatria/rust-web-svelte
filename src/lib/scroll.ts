// Smooth scrolling to an element with a bounded duration, so jumping across many
// chapters takes about as long as jumping to the next one.
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

let stopCurrent: (() => void) | null = null;

function targetY(el: HTMLElement) {
	const root = getComputedStyle(document.documentElement);
	const offset = (parseFloat(root.scrollPaddingTop) || 0) + (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
	const max = document.documentElement.scrollHeight - window.innerHeight;
	return Math.max(0, Math.min(el.getBoundingClientRect().top + window.scrollY - offset, max));
}

export function scrollToElement(el: HTMLElement, smooth: boolean) {
	stopCurrent?.();
	if (!smooth || reducedMotion()) {
		window.scrollTo(0, targetY(el));
		return;
	}
	const startY = window.scrollY;
	const distance = Math.abs(targetY(el) - startY);
	if (distance < 2) return;
	const duration = Math.min(1100, 380 + Math.sqrt(distance) * 6);
	const t0 = performance.now();
	let raf = 0;

	// Any user scroll input takes over from the animation.
	const stop = () => {
		cancelAnimationFrame(raf);
		window.removeEventListener('wheel', stop);
		window.removeEventListener('touchstart', stop);
		window.removeEventListener('keydown', stop);
		if (stopCurrent === stop) stopCurrent = null;
	};
	window.addEventListener('wheel', stop, { passive: true });
	window.addEventListener('touchstart', stop, { passive: true });
	window.addEventListener('keydown', stop);

	const step = (now: number) => {
		const p = Math.min(1, (now - t0) / duration);
		// Re-read the target every frame in case content above it changes height.
		window.scrollTo(0, startY + (targetY(el) - startY) * easeInOutCubic(p));
		if (p < 1) raf = requestAnimationFrame(step);
		else stop();
	};
	raf = requestAnimationFrame(step);
	stopCurrent = stop;
}
