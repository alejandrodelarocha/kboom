# kboom.js

**Drop-in canvas particle effects.** Explosions, confetti, sparks, smoke. One file, zero dependencies, no assets.

```html
<script src="kboom.js"></script>
<script>
  kboom.fire({ x: 400, y: 300, preset: "explosion" });
</script>
```

## Why

Because you want a satisfying *boom* when a user clicks "Subscribe" and shipping a 2MB sprite sheet is overkill. kboom is ~7KB, renders client-side on a fullscreen overlay canvas, and cleans itself up when the last particle dies.

## Install

**CDN (recommended):**

```html
<script src="https://unpkg.com/kboom@0.1.0/kboom.js"></script>
```

**npm:**

```bash
npm install kboom
```

```js
import "kboom"; // attaches window.kboom
```

## Usage

### Fire a preset

```js
kboom.fire({ x: 400, y: 300, preset: "explosion" });
kboom.fire({ x: 200, y: 200, preset: "confetti", count: 150 });
kboom.fire({ x: 600, y: 400, preset: "spark" });
kboom.fire({ x: 100, y: 100, preset: "smoke" });
```

### Wire to a click

```js
document.querySelector("#buy-button").addEventListener("click", (e) => {
  kboom.fire({ x: e.clientX, y: e.clientY, preset: "confetti" });
});
```

### Fire at the viewport center

```js
kboom.fire({ preset: "explosion" }); // defaults to center of the window
```

### Clear in-flight particles

```js
kboom.clear();
```

## Presets

| Preset      | Feel                                        |
|-------------|---------------------------------------------|
| `explosion` | Radial burst with gravity + central flash.  |
| `confetti`  | Upward paper shower, rotates, falls down.   |
| `spark`     | Short bright streaks, quick fade.           |
| `smoke`     | Slow rising puffs, gradient fade.           |

## Options

| Option   | Type      | Default              | Notes                               |
|----------|-----------|----------------------|-------------------------------------|
| `x`      | number    | `innerWidth / 2`     | Screen-space X (page, not canvas).  |
| `y`      | number    | `innerHeight / 2`    | Screen-space Y.                     |
| `preset` | string    | `"explosion"`        | One of the presets above.           |
| `count`  | number    | preset-specific      | Override particle count.            |

## Palette

Ships with the RochaStudios palette: `#0A1628` navy, `#00687A` teal, `#1FA3B8` teal-light, `#FFD54F` yellow, `#FFFFFF` white. Palette is defined in one object at the top of `kboom.js` — fork and swap if you need different colors.

## How it works

- Lazily creates a single `<canvas>` pinned to `position: fixed; inset: 0; pointer-events: none`.
- Each `fire()` appends particles to a shared pool.
- One `requestAnimationFrame` loop advances physics (velocity, drag, gravity) and redraws.
- When the pool is empty, the loop stops and the canvas clears.

## Demo

Open `demo/index.html` in a browser, or:

```bash
npm run demo
# → http://localhost:8080
```

## License

MIT — see [LICENSE](LICENSE).

Made with 💥 by [RochaStudios](https://rochastudios.ai).
