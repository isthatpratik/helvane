# Dither Wave: design and motion spec

A halftone wave that carries an element from one state to the next. A pulse of square (or round) dots leaves a button, crosses the card in a gradient of colours, takes the old content with it, and leaves a fading tail and a shimmering dotted frame at the edge. Without a second state it's a plain overlay that sweeps across anything.

- **Code:** `packages/ui/src/motion/dither-wave/dither-wave.tsx` (one file, Canvas 2D, depends only on React and `@helvane/core`)
- **Demo:** `packages/ui/src/motion/dither-wave/examples/default.tsx` (three cards: a boarding pass, a release card and a call pill). Nothing plays on its own: each card plays when you press its button. Autoplay is an opt-in prop (`autoPlay`).
- **Live QA page:** `pnpm dev`, then http://localhost:3100/components/dither-wave
- **Category:** Motion · Effects · **Tier:** Pro candidate
- **Origin:** first built as a scan-button effect in an app prototype, rebuilt to Helvane's conventions (one file, no CSS import, `ref` as a prop, `colors`, `data-slot` hooks)

---

## 1. Anatomy

```
┌──────────────────────────────┐  root        data-slot="dither-wave", position relative, data-state
│ ┌──────────────────────────┐ │  stack       one grid cell holding both faces
│ │ face         (children)  │ │  first state: clipped away inside the front
│ │ reveal       (reveal)    │ │  next state: clipped to the inside of the front
│ └──────────────────────────┘ │
│  canvas  (aria-hidden, pointer-events none, z 4, radius inherits)
└──────────────────────────────┘
```

Inside the faces, three markers drive the choreography:

| Marker | Effect |
|---|---|
| `data-dw-origin` | The button the wave leaves from. With `trigger="origin"`, clicking it plays. It dips 4% on press, and the component sets `data-dw-pressed` on it until the wave has passed. The example turns it into a 4px checker of dots in the text colour, so the button becomes dots before the wave leaves it. A `data-dw-origin` in the `reveal` face plays the way back (see `reversible`). |
| `data-dw` (first state) | Pulled down 4px and shrunk 2% while pressed, with a chromatic split on its text, until the front takes it. |
| `data-dw` (reveal) | Rises 7px into place with a slight overshoot (650ms) when the front reaches it, with a 380ms chromatic split. |

## 2. The wave

Each frame is a pure function of time (`renderDitherWave`), so any frame can be drawn on demand (`seek`).

1. A grid of cells, `pitch` px apart (4 by default).
2. Each cell's distance to the front decides its dot:
   - **Front** (`band`, 22px): full-size bright dots in a Gaussian falloff.
   - **Sparkle** (`sparkle`, 14%): random bright dots just ahead of the front, re-rolled every `flicker` ms.
   - **Tail** (`trail`, 140px): dots shrink and fade behind the front (halftone).
   - **Frame** (`frameWidth`, 17px): once the wave has passed, a dotted border shimmers round the edge and fades over `fadeOut`.
3. **Colour:** depth behind the front picks a stop from `colors`, blended in HSL the short way round the hue wheel. The leftover frame slowly cycles round the whole ramp. Stops can be hex, any CSS colour, or a custom property such as `var(--hv-color-accent)`; custom properties are read from the element at the start of each play, so the wave follows light and dark. The example uses `THEME_RAMP`: accent, `--hv-chart-1`, `--hv-chart-5`, `--hv-chart-2`.
4. **Cover:** with `cover`, dark dots dissolve the old content under the front. `"auto"` uses the element's own background, so it follows the theme.

| Shape | Front |
|---|---|
| `dome` (default) | Taller than wide: a pulse leaving a button. Moves 0.8× upward, 1.25× downward. |
| `circle` | Even ellipse from the origin pill. |
| `horizontal` / `vertical` | A straight band sweeping across. |

## 3. Timing

| Phase | Default |
|---|---|
| `startDelay` | 0ms. With autoplay or Replay, the example presses its cards at 400, 520 and 760ms. |
| Press | The first 160ms: the button dips. |
| `delay` | 160ms before the front leaves (280ms in the example, so the dotted button reads first). |
| `duration` | 1800ms to cross (1500ms in the example), shaped by `easing` (`sine`, `cubic`, `smooth`, `linear`, `expo`). |
| `fadeOut` | 1200ms of frame shimmer (1100ms in the example). |

`speed` scales every time value. Changing a prop while it plays takes effect on the next frame.

## 4. Props

| Prop | Default | Notes |
|---|---|---|
| `colors` | `DITHER_WAVE_COLORS.aurora` | Stops, wave edge first: hex, CSS colours or `var(--token)`. Ready-made ramps: `aurora`, `lime`, `lagoon`, `ember`, `sunset`, `bloom`, `nebula`, `ink`, `mono`. |
| `reveal` | none | The next state. Without it the wave is an overlay. |
| `reversible` | `true` | With `reveal`: when the next face shows, the next play goes back to the first face, from the origin in the next face. `false` makes every play start from the first face. |
| `trigger` | `"click"` | `click` and `hover` start under the pointer; `origin` = click on `data-dw-origin`; `mount`; `inView`; `manual`. |
| `shape` · `dot` · `easing` | `dome` · `square` · `sine` | |
| `pitch` · `band` · `trail` | 4 · 22 · 140 | px |
| `sparkle` · `flicker` | 0.14 · 160 | |
| `frame` · `frameWidth` · `fadeOut` | true · 17 · 1200 | |
| `duration` · `delay` · `speed` · `startDelay` | 1800 · 160 · 1 · 0 | ms |
| `origin` · `originSize` | centre · 24×16 | Used when no pointer or origin element starts it. |
| `cover` | `null` | Any CSS colour, or `"auto"`. |
| `glitch` | `true` | Chromatic split on `data-dw` text, in the accent and `--hv-chart-2`. |
| `maxDpr` | 2 | Pixel-ratio cap for the canvas (the quality setting, with `pitch`). |
| `loop` · `loopDelay` | false · 800 | |
| `radius` | `inherit` | Corner rounding of the wave layer. |
| `onStart` · `onProgress(p)` · `onComplete` · `onFaceChange(face)` | | `onFaceChange` fires when the wave has passed, with `"first"` or `"next"`. |
| `ref` | | `play(at?)`, `reset()`, `stop()`, `seek(ms, at?)`, `duration`, `face` |

Plus every `<div>` prop. `className` is merged with `cn()`. Styling hooks: `data-slot` on the root, stack, face, reveal and canvas. `data-state` on the root is `idle` (first face), `pressed`, `playing`, or `revealed` (next face).

## 5. Accessibility

- The canvas is `aria-hidden` and never takes the pointer.
- Only the face that's showing can be focused or read: the hidden one is `inert` and `aria-hidden`, and they swap when the wave finishes.
- If focus was in the old face when the wave finishes, it moves to the new face's origin element, else its first focusable element, else the root. So a keyboard user who pressed Join lands on Leave, and back.
- Nothing plays without a user action unless you opt in (`trigger="mount"`, `"inView"`, `loop`, or the example's `autoPlay`). The example page has an Autoplay toggle and a Reset button.
- **Reduced motion:** no wave is drawn. A state change cuts straight to the next state, and the example's autoplay doesn't run.
- The origin button in the example is a real `<button>`, with a keyboard focus ring.

## 6. Performance

- One `fillRect` per visible dot per frame. At pitch 4, a 280 × 440 card is about 7,700 cells; raise `pitch` for large areas.
- The frame loop is the shared `useEffectCanvas` from `@helvane/core`: it sizes the canvas (pixel ratio capped by `maxDpr`, default 2), pauses off-screen and in hidden tabs, and draws an empty still frame for reduced motion.
- Nothing runs between plays: the loop is paused and the canvas is cleared until a play starts.
- No React state changes inside the frame loop, except one `setPlaying(false)` when a play ends.
