# Route Grid: design and motion spec

A dot grid where signals travel like traces on a circuit board. Each pulse leaves a port, runs along the grid lines, turns only at right angles, lights the dots it passes and leaves a fading trail. The same `seed` always routes the same way.

- **Code:** `packages/ui/src/motion/route-grid/route-grid.tsx` (one file, Canvas 2D, depends only on React and `@helvane/core`)
- **Demo:** `packages/ui/src/motion/route-grid/examples/default.tsx` (an event-relay panel, with `interactive` on)
- **Live QA page:** `pnpm dev`, then http://localhost:3100/components/route-grid
- **Category:** Motion · Effects · Backgrounds

---

## 1. Anatomy

```
┌──────────────────────────────┐  root     data-slot="route-grid", relative, isolate, overflow hidden
│  layer   (aria-hidden, -z-10) │  data-slot="route-grid-layer": bg-dots + edge mask
│    canvas                    │  data-slot="route-grid-canvas": pulses only
│  children (content on top)   │
└──────────────────────────────┘
```

## 2. The routes

1. **Grid.** The dots are the `bg-dots` motif with `--hv-dots-size` set to `pitch`. Grid nodes sit at the centre of each cell, where the CSS dots are. The canvas never redraws the dots.
2. **Ports.** The seed places `max(3, ceil(density × 0.75))` ports, one node in from the edge.
3. **Pulses.** `density` pulses. Each has its own seeded random stream. It leaves a port in one of four directions and moves one node every 120 ms (at `speed` 1). At each node it goes straight, or turns 90° left or right (26% chance). It never turns back. At the edge it turns along the edge. After 10 to 31 steps it stops, its trail fades, and it rests 250 to 1650 ms before it leaves again.
4. **Trail and lit dots.** Each visited node is kept with its time. Segments and lit dots fade over 1100 ms.
5. **Interactive.** With `interactive`, new pulses leave toward the pointer, and at each node a pulse takes the turn that heads for the pointer 70% of the time. The pointer is stored in a ref, never in React state.
6. **Determinism.** The simulation moves in whole grid steps from per-pulse seeded streams. The routes do not depend on the frame rate. Without `interactive`, the same seed and size give the same routes.

No 45° moves and no diamond lattice: all motion is along rows and columns.

## 3. Motion

- **Edge fade.** A `mask-image` (two linear gradients, `mask-composite: intersect`) fades the dots and the pulses over `fade` px at every edge. Content is not masked.
- **Reduced motion:** one still frame: the routes as they stand after 1.2 s.
- **Paused:** the last frame stays. Theme and prop changes still repaint once.

Node centres sit on a half pixel, so the 3px dots and the thin lines are sharp at 1x and at 2x. With `interactive`, a touch that ends clears the pointer target (`pointerup`, `pointercancel`).

## 4. Props

| Prop | Default | Notes |
|---|---|---|
| `colors` | `["var(--hv-color-accent)"]` | Any CSS colours. Pulses take them in turn. |
| `speed` | 1 | 1 = one step every 120 ms. |
| `quality` | `"medium"` | See Performance. |
| `paused` | false | |
| `seed` | 1 | Same seed, same ports and routes. |
| `pitch` | 24 | Grid spacing in px. |
| `density` | 6 | Pulses at once. |
| `interactive` | false | Pulses head for the pointer. |
| `fade` | 64 | Edge fade in px. 0 turns it off. |
| `children` | | Content on top. |

Plus every `<div>` prop. `className` is merged with `cn()`.

## 5. Accessibility

- The layer and canvas are `aria-hidden` and never take the pointer. With `interactive`, pointer events are read on the root; nothing is focusable.
- Reduced motion gives a still frame.

## 6. Performance

- The loop is the shared `useEffectCanvas`: it pauses off-screen, in a hidden tab and while `paused`, and draws one still frame for reduced motion.
- The dots cost nothing per frame (CSS background). Each frame clears the canvas and draws only the trails: about one short line and one 3 px square per lit node, plus the heads.
- `low` caps at 30 fps and drops the glow. `medium` runs at the display rate. `high` adds a pre-made glow sprite stamped with `drawImage` (no per-frame gradients).

Measured on 2026-12-18 on the QA page (Chrome, Apple silicon laptop, DPR 2, panel about 766 × 384 CSS px), by timing every animation-frame callback for 2 s. Script time only.

| Setting | Average per callback | p95 | Max |
|---|---|---|---|
| `low`, 6 pulses, pitch 24 | 0.15 ms | 0.3 ms | 0.3 ms |
| `medium`, 6 pulses, pitch 24 | 0.16 ms | 0.3 ms | 0.4 ms |
| `high`, 6 pulses, pitch 24 | 0.16 ms | 0.3 ms | 0.4 ms |
| `high`, 14 pulses, pitch 16 | 0.51 ms | 1.3 ms | 1.9 ms |

Cost grows with `density` and with lit nodes per trail (smaller `pitch`). Check on a mid-range phone before you raise both. Size: about 3.1 KB minified and gzipped.
