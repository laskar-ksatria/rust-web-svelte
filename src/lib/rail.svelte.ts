// Desktop side panel: width (drag to resize, within limits) and open/closed state,
// remembered in localStorage and shared by the lesson and question-bank pages.
export const RAIL_MIN = 240;
export const RAIL_MAX = 460;
export const RAIL_DEFAULT = 300;

const WIDTH_KEY = 'belajar-rust:rail-width';
const OPEN_KEY = 'belajar-rust:rail-open';

/** The panel never takes more than this share of the window. */
const maxFor = () =>
	typeof window === 'undefined' ? RAIL_MAX : Math.max(RAIL_MIN, Math.min(RAIL_MAX, Math.floor(window.innerWidth * 0.42)));
const clamp = (w: number) => Math.round(Math.min(maxFor(), Math.max(RAIL_MIN, w)));

function readWidth() {
	try {
		const w = Number(localStorage.getItem(WIDTH_KEY));
		return w ? clamp(w) : RAIL_DEFAULT;
	} catch {
		return RAIL_DEFAULT;
	}
}

function readOpen() {
	try {
		return localStorage.getItem(OPEN_KEY) !== '0';
	} catch {
		return true;
	}
}

class Rail {
	// Defaults first, like the prerendered HTML; load() then applies the saved values. Until then
	// the layout uses --rail-col0 / --rail-w0, set from storage by the script in index.html.
	width = $state(RAIL_DEFAULT);
	open = $state(true);
	loaded = $state(false);
	dragging = $state(false);

	load() {
		this.width = readWidth();
		this.open = readOpen();
		this.loaded = true;
	}

	get max() {
		return maxFor();
	}

	resize(w: number) {
		this.width = clamp(w);
	}

	save() {
		try {
			localStorage.setItem(WIDTH_KEY, String(this.width));
			localStorage.setItem(OPEN_KEY, this.open ? '1' : '0');
		} catch {
			// ignore unavailable storage
		}
	}

	setOpen(open: boolean) {
		this.open = open;
		this.save();
	}

	constructor() {
		// Keep the panel within its limits when the window shrinks.
		if (typeof window === 'undefined') return;
		window.addEventListener('resize', () => {
			if (this.width > maxFor()) this.width = maxFor();
		});
	}
}

export const rail = new Rail();
