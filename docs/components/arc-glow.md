# Arc Glow: design spec

A hero backdrop: one wide arc of light, drawn as a grid of small squares, that breathes slowly.

- **Code:** `packages/ui/src/motion/arc-glow/arc-glow.tsx` (one file, canvas 2D, `useEffectCanvas`)
- **Demo:** `packages/ui/src/motion/arc-glow/examples/default.tsx` (a hero)
- **Live QA page:** http://localhost:3100/components/arc-glow
- **Category:** Effects · **Style:** Calm

---

## 1. Anatomy

`data-slot="arc-glow"` is a positioned box with `data-slot="arc-glow-canvas"` behind its children (`aria-hidden`, no pointer events).

The arc is the top of a circle. The circle is wide enough to leave a wide box at the sides; in a narrow box it stays a dome (radius at most 62% of the width). `apex` sets where its top sits. Each grid cell gets a strength from two parts: a rim (sharp outside, soft inside) and a faint haze inside the circle. Strength sets both the size and the opacity of the square. The gap between squares never closes, so the grid always shows.

Colour: one token, default `--hv-color-accent`. It is read from the element, so it follows the theme.

## 2. Motion

One breath takes 8 s at `speed` 1: the rim and the haze swell a quarter turn apart, and a faint shimmer runs along the rim. All three are whole sine turns, so the loop ends where it began. Reduced motion shows one still frame.

## 3. Props

| Prop | Default | Notes |
|---|---|---|
| `color` | accent token | Any CSS colour. |
| `speed` | 1 | 0 holds it still. |
| `quality` | `medium` | `low` 11px squares at 20fps (1x), `medium` 8px at 30fps, `high` 6px at 60fps. |
| `paused` | false | Keeps the last frame. |
| `intensity` | 0.9 | 0 to 1. |
| `apex` | 0.12 | Top of the arc, as a share of the height. |

## 4. Accessibility

Decorative. Put text over the dark inside of the arc, below the rim, and check its contrast.

## 5. Performance

The shape is worked out once per size. Each frame scales it and draws up to 12 batched fills. It pauses off-screen and in hidden tabs. Measured at 1102 × 521 CSS px, 2x, `medium`: 0.5 ms average, 1.1 ms p95 per drawn frame (dev build).
