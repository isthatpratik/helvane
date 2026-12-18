# Morph Matrix: design spec

A small dot grid that holds one shape at a time (bar, pill, circle, panel) and morphs to the next. Use it for a status or loading moment where the shape stands for a phase.

- **Code:** `packages/ui/src/motion/morph-matrix/morph-matrix.tsx` (one file, React and `@helvane/core` only)
- **Demo:** `packages/ui/src/motion/morph-matrix/examples/default.tsx` (a deploy status card)
- **Live QA page:** http://localhost:3100/components/morph-matrix
- **Category:** Motion · **Style:** Calm

---

## 1. Anatomy

| Part (`data-slot`) | Spec |
|---|---|
| `morph-matrix` | Inline grid of `size` × `size` dots (7 to 25, default 15). `data-shape` holds the shape name. The box never changes size. |
| `morph-matrix-dot` | `data-state` `on` / `off`, `data-tone` `strong` / `soft` / `accent`. |

Shapes are rounded rectangles centred in the grid: `bar` (1 × 0.2), `pill` (0.78 × 0.4, fully round), `circle` (1 × 1, fully round), `panel` (0.6 × 1). Pass `{ width, height, radius }` for your own.

Texture: lit dots use the text colour at full or 35% strength. A share of columns (`accent`, default 0.25) carries the accent, so the texture reads as vertical bands. `seed` changes the texture; the same seed gives the same result on the server and in the browser.

## 2. Motion

Each dot has a CSS transition on `opacity` and `scale` (off is 0.4): 300ms in, 200ms out, `ease-standard`. The delay grows with the distance from the centre, up to `spread` ms (default 220), so a morph spreads outward. A new shape mid-morph retargets every dot. No frame loop, nothing runs between morphs. Reduced motion cuts to the new shape.

## 3. Accessibility

With `label` the root is `role="img"` with that name. Without it the matrix is decorative (`aria-hidden`). The shape must not be the only signal: show the phase as text next to it.

## 4. API

```tsx
<MorphMatrix shape="pill" size={15} scale="md" accent={0.25} seed={1} spread={220} label="Building" />
```

## 5. Performance

`size`² DOM nodes (225 at the default). Only `opacity` and `scale` change.
