/**
 * The mascot of the home page (components/Mascot.astro), drawn with loose squares on a canvas.
 *
 * At the top of the page the squares form the engraving of Mercury, in the place the hero keeps
 * for it. As the page scrolls, the figure comes down to the corner and the same squares rearrange
 * into a small Mercury (winged helmet, two eyes, feet) that follows the visitor to the end.
 *
 * At the top the engraving is not a still picture: every few seconds a band of light crosses it (the
 * squares it touches grow) and a light wind moves the wings and the helmet, which settle back.
 *
 * The squares move away from the pointer and spring back all the time. Once it is the small
 * Mercury it is alive: it breathes, blinks, looks at the pointer and beats its wings while the page
 * moves. In the corner it says one line about each section, and a click on it opens the assistant's
 * panel ("Ask about João") just above it, and closes it again; the assistant's own button is not
 * shown on this page. At the top, a click sends a wave through the squares.
 *
 * Sections say which line is theirs with `data-say`. With "reduce motion" nothing flies: the
 * engraving stands at the top, and the small Mercury in the corner once the page has scrolled.
 */
type Part = 'body' | 'hat' | 'foot' | 'wing';

/** One square of the small Mercury, on its 32-unit drawing grid. */
interface Cell {
	part: Part;
	/** Rest place on the grid; for a wing, across and along the wing from its root. */
	bx: number;
	by: number;
	/** -1 for the left wing, 1 for the right one, 0 for the rest. */
	side: number;
}

/** One loose square: it has a place in the engraving and a square of the small Mercury to become. */
interface Dot {
	ax: number;
	ay: number;
	size: number;
	cell: number;
	/** 0 to 1: how late it leaves the engraving on the way down. */
	late: number;
	x: number;
	y: number;
	vx: number;
	vy: number;
	/** Frames to wait before it starts moving to its place. */
	wait: number;
}

const GRID = 32;
const FLOOR = 32; // the feet stand on the bottom edge
const STEP = 3; // distance between the engraving's squares, in CSS pixels
const SPRING = 0.1;
// The engraving's idle life, in seconds: the band of light and the wind.
const SHEEN_EVERY = 5.4;
const SHEEN_TAKES = 1.8;
const SHEEN_FIRST = 2.2;
const GUST_TAKES = 0.7;
const DRAG = 0.8;
const EYES = [
	{ x: 12.3, y: 21 },
	{ x: 19.7, y: 21 },
];

/** The small Mercury, as rest places on the grid. */
function drawing(): Cell[] {
	const cells: Cell[] = [];
	for (let gy = 0; gy < GRID; gy++) {
		for (let gx = 0; gx < GRID; gx++) {
			const x = gx + 0.5;
			const y = gy + 0.5;
			const dx = Math.abs(x - 16);
			// Helmet: a dome over a wide brim.
			const dome = gy >= 5 && gy <= 11 && (dx / 7.4) ** 2 + ((y - 12.6) / 7.4) ** 2 <= 1;
			const brim = (gy === 12 && dx <= 11.6) || (gy === 13 && dx <= 10.6);
			// Body: one rounded block under the brim.
			const body = gy >= 14 && gy <= 29 && (dx / 9.3) ** 3.4 + (Math.abs(y - 21.4) / 8.7) ** 3.4 <= 1;
			const foot = (gy === 30 && dx >= 2 && dx <= 5) || (gy === 31 && dx >= 2 && dx <= 6);
			if (dome || brim) cells.push({ part: 'hat', bx: x, by: y, side: 0 });
			else if (body) cells.push({ part: 'body', bx: x, by: y, side: 0 });
			else if (foot) cells.push({ part: 'foot', bx: x, by: y, side: 0 });
		}
	}
	// Each row is one step along the wing: where it starts across, and how many squares it has. The
	// back edge steps in and out, which is what makes the feathers.
	const rows: [number, number][] = [[-1, 3], [-1.5, 4], [-2, 5], [-2.5, 6], [-1.5, 5], [-2.5, 6], [-1.5, 5], [-2, 5], [-1, 4], [-1.5, 4], [-0.5, 3], [0, 2], [0.5, 1]];
	for (const side of [-1, 1]) {
		rows.forEach(([start, count], along) => {
			for (let i = 0; i < count; i++) cells.push({ part: 'wing', bx: start + i, by: along, side });
		});
	}
	return cells;
}

const root = document.documentElement;
const buddy = document.querySelector<HTMLButtonElement>('button[data-buddy]');
const canvas = buddy?.querySelector('canvas');
const ctx = canvas?.getContext('2d');
const line = document.querySelector<HTMLElement>('[data-buddy-line]');
const home = document.querySelector<HTMLElement>('[data-buddy-home]');

if (buddy && canvas && ctx && line && home) {
	const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const lines: Record<string, string> = JSON.parse(buddy.dataset.lines ?? '{}');
	const sections = [...document.querySelectorAll<HTMLElement>('[data-say]')];
	const footer = document.querySelector<HTMLElement>('.site-footer');
	const launcher = () => document.querySelector<HTMLButtonElement>('[data-assistant-open]');
	const panel = document.querySelector<HTMLDialogElement>('#assistant-dialog');
	const cells = drawing();

	let dots: Dot[] = [];
	const spots = new Float32Array(cells.length * 2); // where each square of the small Mercury is this frame
	let wide = 0; // the figure at the top, in CSS pixels
	let tall = 0;
	let inset = 0; // the small Mercury is a square as tall as the figure, centered in it
	let unit = 0;
	let pad = 0;
	let ratio = 1;
	let built = 0;
	let ready = false;
	const colors = { fg: [245, 245, 242], muted: [155, 155, 149], bg: '#0A0A0B' };

	// Where it is now, on the way between the top and the corner. `down` goes from 0 (top) to 1 (corner).
	const now = { x: 0, y: 0, scale: 1, down: 0, set: false };
	let docked = false;
	let greeted = false;
	let chatting = false; // the assistant's panel is open above it
	let section = '';
	let hideLine = 0;

	// What keeps it alive.
	const pointer = { x: -9999, y: -9999, on: false };
	const look = { x: 0, y: 0 };
	let time = 0;
	let phase = 0;
	let lastScroll = scrollY;
	let speed = 0;
	let tilt = 0;
	let blinkAt = 2.5;
	let happyUntil = 0;
	let curiousUntil = 0;
	// Where the band of light is across the engraving (0 at its top left, about 1.2 at its bottom right); far away when there is none.
	let sheenAt = -9;
	let gustAt = 4;
	let lastStamp = 0;
	let frame = 0;

	const rgb = (name: string, fallback: string): number[] => {
		// The canvas turns any CSS color into #rrggbb.
		ctx.fillStyle = fallback;
		ctx.fillStyle = getComputedStyle(root).getPropertyValue(name).trim() || fallback;
		const hex = String(ctx.fillStyle);
		return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) || 0);
	};

	const readColors = () => {
		colors.fg = rgb('--fg', '#F5F5F2');
		colors.muted = rgb('--fg-muted', '#9B9B95');
		colors.bg = getComputedStyle(root).getPropertyValue('--bg').trim() || '#0A0A0B';
	};

	const dockSize = () => (innerWidth <= 640 ? 56 : 64);

	/** Where a square of the small Mercury rests right now, in canvas pixels: the body breathes and the wings swing. */
	const rest = (cell: Cell, breath: number, swing: number): [number, number] => {
		const sx = (x: number) => 16 + (x - 16) * (1 + breath * 0.5);
		const sy = (y: number) => FLOOR - (FLOOR - y) * (1 - breath);
		let x: number;
		let y: number;
		if (cell.part === 'wing') {
			// Leaning out from the helmet; a bigger angle brings the wing down.
			const angle = cell.side * (1.02 + swing);
			const vx = cell.bx * cell.side;
			const vy = -cell.by;
			x = sx(16 + cell.side * 6.6) + vx * Math.cos(angle) - vy * Math.sin(angle);
			y = sy(10.2) + vx * Math.sin(angle) + vy * Math.cos(angle);
		} else {
			x = sx(cell.bx);
			y = sy(cell.by);
		}
		return [pad + inset + x * unit, pad + y * unit];
	};

	const spot = (breath: number, swing: number) => {
		cells.forEach((cell, k) => {
			const [x, y] = rest(cell, breath, swing);
			spots[k * 2] = x;
			spots[k * 2 + 1] = y;
		});
	};

	/** The engraving's squares, read from the theme's own picture; empty if it cannot be read. */
	const sample = async (): Promise<Pick<Dot, 'ax' | 'ay' | 'size'>[]> => {
		const dark = root.dataset.theme !== 'light';
		const source = dark ? buddy.dataset.dark : buddy.dataset.light;
		if (!source) return [];
		const image = new Image();
		image.decoding = 'async';
		image.src = source;
		try {
			await image.decode();
		} catch {
			return [];
		}
		const cols = Math.floor(wide / STEP);
		const rows = Math.floor(tall / STEP);
		const small = document.createElement('canvas');
		small.width = cols;
		small.height = rows;
		const reader = small.getContext('2d', { willReadFrequently: true });
		if (!reader) return [];
		reader.imageSmoothingQuality = 'high';
		reader.drawImage(image, 0, 0, cols, rows);
		const data = reader.getImageData(0, 0, cols, rows).data;
		const left = pad + (wide - cols * STEP) / 2;
		const top = pad + (tall - rows * STEP) / 2;
		const found: Pick<Dot, 'ax' | 'ay' | 'size'>[] = [];
		for (let r = 0; r < rows; r++) {
			for (let c = 0; c < cols; c++) {
				const i = (r * cols + c) * 4;
				const light = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
				// Dark page: the lit statue, with its shadows deepened so the face keeps its lines.
				// Light page: only the ink.
				const alpha = data[i + 3] / 255;
				const ink = dark ? alpha * Math.min(1, Math.max(0, (light - 0.18) / 0.74)) ** 1.35 : alpha * (1 - light);
				if (alpha < 0.3 || (!dark && ink < 0.1)) continue;
				found.push({
					ax: left + c * STEP + STEP / 2,
					ay: top + r * STEP + STEP / 2,
					size: Math.max(1, Math.round(STEP * (0.26 + 0.74 * ink ** 0.9) * 2) / 2),
				});
			}
		}
		return found;
	};

	/** Sizes the canvas to the hero's place and gives every square its two places. */
	const build = async () => {
		const turn = ++built;
		const box = home.getBoundingClientRect();
		if (box.width < 40) return;
		const first = dots.length === 0;
		wide = box.width;
		tall = box.height;
		inset = (wide - tall) / 2;
		unit = tall / GRID;
		pad = Math.round(wide * 0.4);
		readColors();
		const found = await sample();
		if (turn !== built) return;

		spot(0, 0);
		// Without the picture, the small Mercury stands at the top too.
		const places = found.length >= cells.length ? found : cells.map((_, k) => ({ ax: spots[k * 2], ay: spots[k * 2 + 1], size: unit * 0.86 }));
		// Every square of the small Mercury takes the nearest loose square; the rest go to the nearest one.
		const target = new Int32Array(places.length).fill(-1);
		const nearest = (x: number, y: number, free: boolean) => {
			let best = -1;
			let bestDist = Infinity;
			if (free) {
				for (let i = 0; i < places.length; i++) {
					if (target[i] !== -1) continue;
					const d = (places[i].ax - x) ** 2 + (places[i].ay - y) ** 2;
					if (d < bestDist) (bestDist = d), (best = i);
				}
			} else {
				for (let k = 0; k < cells.length; k++) {
					const d = (spots[k * 2] - x) ** 2 + (spots[k * 2 + 1] - y) ** 2;
					if (d < bestDist) (bestDist = d), (best = k);
				}
			}
			return best;
		};
		cells.forEach((_, k) => {
			const i = nearest(spots[k * 2], spots[k * 2 + 1], true);
			if (i !== -1) target[i] = k;
		});
		dots = places.map((place, i) => {
			const cell = target[i] !== -1 ? target[i] : nearest(place.ax, place.ay, false);
			// On the first visit they arrive from all around and gather.
			const scatter = first && !still;
			return {
				...place,
				cell,
				late: Math.random(),
				x: scatter ? place.ax + (Math.random() - 0.5) * wide * 1.6 : place.ax,
				y: scatter ? place.ay + (Math.random() - 0.5) * wide * 1.2 : place.ay,
				vx: 0,
				vy: 0,
				wait: scatter ? Math.floor(Math.random() * 28) : 0,
			};
		});

		ratio = Math.min(devicePixelRatio || 1, 2);
		canvas.width = Math.round((wide + pad * 2) * ratio);
		canvas.height = Math.round((tall + pad * 2) * ratio);
		canvas.style.width = `${wide + pad * 2}px`;
		canvas.style.height = `${tall + pad * 2}px`;
		canvas.style.left = canvas.style.top = `${-pad}px`;
		buddy.style.width = `${wide}px`;
		buddy.style.height = `${tall}px`;
		if (!ready) {
			ready = true;
			buddy.hidden = false;
			buddy.setAttribute('aria-label', buddy.dataset.labelTop ?? '');
			// From here on the page shows the mascot in place of the plain picture and of the assistant's button.
			root.dataset.hasBuddy = '';
		}
		now.set = false;
		run();
	};

	/** Moves the whole figure between its place at the top and the corner, by how far the page scrolled. */
	const place = (smooth: number) => {
		const from = home.getBoundingClientRect();
		const size = dockSize();
		const margin = 20;
		const distance = Math.min(640, Math.max(360, innerHeight * 0.7));
		let t = Math.min(1, Math.max(0, scrollY / distance));
		if (still) t = t >= 0.5 ? 1 : 0;
		const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
		const scale = 1 + (size / tall - 1) * eased;
		// In the corner it is the small Mercury, not the wider box, that keeps the margin.
		const toX = root.clientWidth - margin - size - inset * (size / tall);
		const toY = innerHeight - margin - size;
		const x = from.left + (toX - from.left) * eased;
		const y = from.top + (toY - from.top) * eased;
		if (!now.set || smooth >= 1) {
			now.x = x;
			now.y = y;
			now.scale = scale;
			now.down = eased;
			now.set = true;
		} else {
			now.x += (x - now.x) * smooth;
			now.y += (y - now.y) * smooth;
			now.scale += (scale - now.scale) * smooth;
			now.down += (eased - now.down) * smooth;
		}
		buddy.style.transform = `translate3d(${now.x.toFixed(2)}px, ${now.y.toFixed(2)}px, 0) scale(${now.scale.toFixed(4)})`;
		setDocked(t >= 1);
	};

	const quiet = () => {
		clearTimeout(hideLine);
		line.classList.remove('on');
	};

	const say = (key: string) => {
		const text = lines[key];
		if (!text || chatting) return quiet();
		line.textContent = text;
		line.classList.add('on');
		clearTimeout(hideLine);
		hideLine = window.setTimeout(quiet, 6500);
	};

	const hop = () => {
		if (still) return;
		for (const dot of dots) dot.vy -= unit * (1.4 + Math.random() * 0.8);
	};

	const setDocked = (value: boolean) => {
		if (value === docked) return;
		docked = value;
		buddy.setAttribute('aria-label', (docked ? buddy.dataset.labelDock : buddy.dataset.labelTop) ?? '');
		if (docked && launcher()) {
			buddy.setAttribute('aria-haspopup', 'dialog');
			buddy.setAttribute('aria-controls', 'assistant-dialog');
			buddy.setAttribute('aria-expanded', String(chatting));
		} else {
			for (const name of ['aria-haspopup', 'aria-controls', 'aria-expanded']) buddy.removeAttribute(name);
		}
		if (!docked) {
			// The panel opens above the corner; when the mascot leaves the corner, the panel goes too.
			if (chatting) panel?.querySelector<HTMLButtonElement>('[data-assistant-close]')?.click();
			return quiet();
		}
		if (!greeted) {
			greeted = true;
			say('hero');
		}
	};

	const atFooter = () => !!footer && footer.getBoundingClientRect().top < innerHeight - 40;

	/** In the corner, a new section on screen gets its line, a hop and a curious look. */
	const follow = () => {
		if (!docked) return;
		if (atFooter()) return quiet();
		let key = '';
		for (const part of sections) {
			if (part.getBoundingClientRect().top <= innerHeight * 0.55) key = part.dataset.say ?? key;
		}
		if (key === section) return;
		const first = section === '';
		section = key;
		// The first line in the corner is the greeting, not the section it happened to land on.
		if (first) return;
		say(key);
		hop();
		curiousUntil = time + 1.4;
	};

	/** How far a square is on its way from the engraving to the small Mercury: some leave early, some late. */
	const turned = (dot: Dot) => Math.min(1, Math.max(0, now.down * 1.45 - dot.late * 0.45));

	const draw = (lift: number) => {
		ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		// The small Mercury leans a little into the movement, turning on its feet.
		ctx.translate(pad + wide / 2, pad + tall);
		ctx.rotate(tilt * now.down);
		ctx.translate(-(pad + wide / 2), -(pad + tall));
		// Loose squares on the way down; in the corner, where each one is two pixels wide, they close up.
		const full = unit * (0.86 + 0.16 * now.down);
		const resting = now.down < 0.001;
		const lit = sheenAt > -1 && now.down < 0.2;
		// The helmet turns gray on the way down; everything else keeps the text color.
		const gray = colors.fg.map((c, i) => Math.round(c + (colors.muted[i] - c) * now.down));
		for (const hat of [true, false]) {
			ctx.fillStyle = `rgb(${(hat ? gray : colors.fg).join(', ')})`;
			for (const dot of dots) {
				if ((cells[dot.cell].part === 'hat') !== hat) continue;
				let size = dot.size + (full - dot.size) * turned(dot);
				if (lit) {
					const d = (((dot.ax - pad) / wide) * 0.75 + ((dot.ay - pad) / tall) * 0.45 - sheenAt) / 0.085;
					if (d > -3 && d < 3) size = Math.min(STEP + 0.4, size * (1 + 0.55 * Math.exp(-d * d) * (1 - now.down * 5)));
				}
				let x = dot.x - size / 2;
				let y = dot.y - size / 2;
				if (resting) {
					// Snapped to the device's pixels so the engraving stays sharp.
					x = Math.round(x * ratio) / ratio;
					y = Math.round(y * ratio) / ratio;
				}
				ctx.fillRect(x, y, size, size);
			}
		}

		// The eyes come with the small Mercury: holes that look around, close for a blink and smile after a click.
		const open = Math.min(1, Math.max(0, (now.down - 0.78) / 0.2));
		if (open <= 0) return;
		ctx.globalAlpha = open;
		ctx.fillStyle = colors.bg;
		const blink = time > blinkAt && time < blinkAt + 0.13;
		const happy = chatting || time < happyUntil;
		const curious = time < curiousUntil;
		EYES.forEach((eye, i) => {
			const cx = pad + inset + eye.x * unit + look.x;
			const cy = pad + eye.y * unit + look.y + lift;
			if (happy) {
				const s = unit * 1.15;
				for (const [dx, dy] of [[-1, 0.5], [0, -0.5], [1, 0.5]] as const) {
					ctx.fillRect(cx + dx * unit - s / 2, cy + dy * unit - s / 2, s, s);
				}
				return;
			}
			const grow = curious ? (i === 1 ? 1.3 : 0.85) : 1;
			const w = unit * 2.3 * grow;
			const h = blink ? unit * 0.55 : unit * 3.5 * grow;
			ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
		});
		ctx.globalAlpha = 1;
	};

	const tick = (stamp: number) => {
		frame = 0;
		// The clock follows real time, so the light, the wind and the blinks keep their pace on any screen.
		time += lastStamp ? Math.min(0.05, (stamp - lastStamp) / 1000) : 1 / 60;
		lastStamp = stamp;
		if (time > blinkAt + 0.13) blinkAt = time + 2.2 + Math.random() * 3.6;

		// How fast the page is moving: the wings beat harder and the body leans.
		const delta = scrollY - lastScroll;
		lastScroll = scrollY;
		speed += (Math.min(1, Math.abs(delta) / 26) - speed) * 0.18;
		tilt += (Math.max(-0.22, Math.min(0.22, delta * 0.006)) - tilt) * 0.12;
		phase += (2.1 + speed * 26) / 60;
		const swing = still ? 0 : Math.sin(phase) * (0.1 + speed * 0.5);
		const breath = still ? 0 : Math.sin(time * 1.9) * 0.014;

		place(still ? 1 : 0.24);
		follow();
		spot(breath, swing);

		// The engraving's idle life, only at the top of the page.
		const idle = !still && now.down < 0.05;
		const since = (time + SHEEN_EVERY - SHEEN_FIRST) % SHEEN_EVERY;
		sheenAt = idle && since < SHEEN_TAKES ? -0.3 + (since / SHEEN_TAKES) * 1.8 : -9;
		if (time > gustAt + GUST_TAKES + 1.2) gustAt = time + 4.5 + Math.random() * 4;
		const gust = idle ? time - gustAt : -1;

		// The pointer, in the canvas's own pixels.
		const area = canvas.getBoundingClientRect();
		const px = (pointer.x - area.left) / now.scale;
		const py = (pointer.y - area.top) / now.scale;
		const reach = 78 + (unit * 6.5 - 78) * now.down;
		const push = 5.5 + (unit * 0.9 - 5.5) * now.down;
		const near = pointer.on && px > -reach && py > -reach && px < wide + pad * 2 + reach && py < tall + pad * 2 + reach;
		let lift = 0;
		let counted = 0;
		for (const dot of dots) {
			const m = turned(dot);
			const hx = dot.ax + (spots[dot.cell * 2] - dot.ax) * m;
			const hy = dot.ay + (spots[dot.cell * 2 + 1] - dot.ay) * m;
			if (still) {
				dot.x = hx;
				dot.y = hy;
				continue;
			}
			if (dot.wait > 0) {
				dot.wait--;
				continue;
			}
			if (gust > 0) {
				// The wind comes from the left and is felt more the higher the square is: wings and helmet.
				const local = gust - ((dot.ax - pad) / wide) * 0.4;
				if (local > 0 && local < GUST_TAKES) {
					const high = Math.max(0, 1 - (dot.ay - pad) / tall);
					const force = Math.sin((Math.PI * local) / GUST_TAKES) * 0.3 * high * Math.sqrt(high);
					dot.vx += force;
					dot.vy -= force * 0.35;
				}
			}
			if (near) {
				const dx = dot.x - px;
				const dy = dot.y - py;
				const dist = Math.hypot(dx, dy);
				if (dist < reach && dist > 0.01) {
					const force = (1 - dist / reach) ** 2 * push;
					dot.vx += (dx / dist) * force;
					dot.vy += (dy / dist) * force;
				}
			}
			dot.vx = (dot.vx + (hx - dot.x) * SPRING) * DRAG;
			dot.vy = (dot.vy + (hy - dot.y) * SPRING) * DRAG;
			dot.x += dot.vx;
			dot.y += dot.vy;
			// Almost there and almost stopped: it takes its place exactly.
			if (Math.abs(dot.vx) + Math.abs(dot.vy) <= 0.02 && Math.abs(hx - dot.x) + Math.abs(hy - dot.y) <= 0.05) {
				dot.x = hx;
				dot.y = hy;
			}
			if (cells[dot.cell].part === 'body') {
				lift += dot.y - hy;
				counted++;
			}
		}

		// The eyes look at the pointer; with none, at the page it is pointing to.
		const cx = now.x + (wide * now.scale) / 2;
		const cy = now.y + tall * now.scale * 0.62;
		let tx = docked ? -unit * 0.9 : 0;
		let ty = docked ? -unit * 0.3 : unit * 0.5;
		if (pointer.on) {
			const dx = pointer.x - cx;
			const dy = pointer.y - cy;
			const far = Math.hypot(dx, dy) || 1;
			const pull = Math.min(1, far / 260);
			tx = (dx / far) * pull * unit * 1.7;
			ty = (dy / far) * pull * unit * 1.3;
		}
		look.x += (tx - look.x) * (still ? 1 : 0.16);
		look.y += (ty - look.y) * (still ? 1 : 0.16);

		draw(counted ? lift / counted : 0);
		// It never sleeps: the engraving has its light and its wind, the small Mercury breathes.
		// (The loop stops by itself while the tab is hidden, see run.)
		if (!still) run();
	};

	// Nothing moves before the figure has its size (see build, above).
	const run = () => {
		if (ready && !frame && !document.hidden) frame = requestAnimationFrame(tick);
	};

	buddy.addEventListener('click', () => {
		const open = docked ? launcher() : null;
		if (open) {
			quiet();
			open.click();
			return;
		}
		happyUntil = time + 1.1;
		// A wave from the middle.
		if (!still) {
			const midX = pad + wide / 2;
			const midY = pad + tall * 0.58;
			const power = 16 + (unit * 2.4 - 16) * now.down;
			for (const dot of dots) {
				const dx = dot.x - midX;
				const dy = dot.y - midY;
				const dist = Math.hypot(dx, dy) || 1;
				const force = Math.max(0.15, 1 - dist / (wide * 0.9)) * power;
				dot.vx += (dx / dist) * force;
				dot.vy += (dy / dist) * force;
			}
		}
		if (docked && !atFooter()) say(section || 'hero');
		run();
	});

	const track = (event: PointerEvent) => {
		pointer.x = event.clientX;
		pointer.y = event.clientY;
		pointer.on = true;
		run();
	};
	const away = () => {
		pointer.on = false;
		run();
	};
	addEventListener('pointermove', track, { passive: true });
	addEventListener('pointerdown', track, { passive: true });
	addEventListener('pointerup', (event) => event.pointerType !== 'mouse' && away(), { passive: true });
	addEventListener('pointercancel', away, { passive: true });
	document.addEventListener('pointerleave', away);
	addEventListener('scroll', run, { passive: true });
	addEventListener('resize', () => {
		if (ready && Math.abs(home.getBoundingClientRect().width - wide) > 1) void build();
		now.set = false;
		run();
	});
	document.addEventListener('visibilitychange', run);
	// While the assistant's panel is open the mascot smiles and keeps quiet.
	if (panel) {
		new MutationObserver(() => {
			chatting = panel.open;
			if (docked) buddy.setAttribute('aria-expanded', String(chatting));
			if (chatting) quiet();
			run();
		}).observe(panel, { attributes: true, attributeFilter: ['open'] });
	}
	// A new theme means another picture and other colors.
	new MutationObserver(() => {
		if (ready) void build();
	}).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

	// It arrives once the intro loader is out of the way.
	const arrive = () => {
		if (root.classList.contains('intro')) return false;
		void build();
		return true;
	};
	if (!arrive()) {
		const waiting = new MutationObserver(() => {
			if (arrive()) waiting.disconnect();
		});
		waiting.observe(root, { attributes: true, attributeFilter: ['class'] });
	}
}

// A module of its own, so its names do not meet those of the other scripts.
export {};
