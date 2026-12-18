# Grain Field: design and motion spec

An ambient background. Soft, low-frequency clouds of the theme's colours drift slowly under a layer of fine film grain. It sits behind content like light through paper.

- **Code:** `packages/ui/src/motion/grain-field/grain-field.tsx` (one file, Canvas 2D, depends only on React and `@helvane/core`)
- **Demo:** `packages/ui/src/motion/grain-field/examples/default.tsx` (a launch panel)
- **Live QA page:** `pnpm dev`, then http://localhost:3100/components/grain-field
- **Category:** Motion · Effects · Backgrounds

---

## 1. Anatomy

```
┌──────────────────────────────┐  root     data-slot="grain-field", relative, isolate, overflow hidden
│  canvas  (aria-hidden, -z-10, pointer-events none)
│  children (content on top)   │
└──────────────────────────────┘
```

The root's own background (for example `bg-surface`) shows through where there are no clouds.

## 2. The field

1. **Clouds.** 2D value noise, seeded by `seed`. Two layers drift in different directions, so the clouds change shape as well as move. A third, slower field picks where along `colors` each cloud sits. A smoothstep threshold leaves clear paper between clouds.
2. **Colour.** `colors` takes any CSS colours. `var(--hv-…)` tokens are read from the element with `getComputedStyle`. They are read again when `class` or `data-theme` changes on the element or any ancestor, or when the OS colour scheme changes. The default is the faint ink, the accent and the info tone. The noise sits near the middle of the list most of the time, so the middle colour (the accent) leads.
3. **Grain.** One 128 × 128 tile of specks in `--hv-color-fg`, made once per theme. It is drawn as a repeating pattern in device pixels, at a new random offset at most 24 times a second.

## 3. Motion

- Drift is slow: about 0.045 noise cells a second at `speed` 1. `speed` 0 holds the clouds still; the grain keeps moving.
- **Reduced motion:** one still frame, no grain flicker.
- **Paused:** the last frame stays. Theme and prop changes still repaint once.

## 4. Props

| Prop | Default | Notes |
|---|---|---|
| `colors` | faint ink, accent, info tone | Any CSS colours, tokens included. |
| `speed` | 1 | Scales the drift. |
| `quality` | `"medium"` | See Performance. |
| `paused` | false | |
| `intensity` | 0.55 | 0 to 1. Cloud strength. |
| `grain` | 0.28 | 0 to 1. Grain opacity. 0 turns it off. |
| `seed` | 1 | Same seed, same clouds. |
| `children` | | Content on top. |

Plus every `<div>` prop. `className` is merged with `cn()`. Styling hooks: `data-slot` on the root and the canvas.

## 5. Accessibility

- The canvas is `aria-hidden` and never takes the pointer.
- Keep text contrast in mind: the clouds and the grain lower contrast a little. Keep `intensity` and `grain` at their defaults or lower behind small text.
- Reduced motion gives a still frame.

## 6. Performance

- The loop is the shared `useEffectCanvas`: it pauses off-screen, in a hidden tab and while `paused`, and draws one still frame for reduced motion.
- The clouds are computed at a fraction of the size and scaled up with image smoothing. The grain is one pre-made tile. No React state changes per frame.

| `quality` | Cloud scale | Frame cap | Noise octaves | Pixel-ratio cap |
|---|---|---|---|---|
| `low` | 1/12 | 20 fps | 1 | 1 |
| `medium` | 1/8 | 30 fps | 2 | 2 |
| `high` | 1/6 | 60 fps | 2 | 2 |

Measured on 2026-12-18 on the QA page (Chrome, Apple silicon laptop, DPR 2, panel about 766 × 387 CSS px), by timing every animation-frame callback for 2 s. This is script time on the main thread; the GPU work to composite the canvas is not included.

| `quality` | Average per callback | p95 | Max | Main thread busy |
|---|---|---|---|---|
| `low` | 0.09 ms | 0.2 ms | 0.3 ms | 0.5% |
| `medium` | 0.17 ms | 0.4 ms | 0.4 ms | 1.0% |
| `high` | 0.41 ms | 0.5 ms | 0.6 ms | 2.5% |

A laptop hides cost. Check on a mid-range phone before you use `high` on a full-screen hero. Size: about 2.4 KB minified and gzipped.
