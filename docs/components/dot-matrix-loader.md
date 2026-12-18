# Dot Matrix Loader: design and motion spec

One loader made of a small grid of dots. A tiny pattern function decides how lit each dot is at each moment. It ships with five patterns and takes your own.

- **Code:** `packages/ui/src/motion/dot-matrix-loader/dot-matrix-loader.tsx` (one file)
- **Demo data:** `packages/ui/src/motion/dot-matrix-loader/examples/default.tsx`
- **Live QA page:** `pnpm dev`, then http://localhost:3100/components/dot-matrix-loader
- **Category:** Motion · micro · **Style:** Calm

---

## 1. Anatomy

```
  · · ● ● ·
  · ● ● · ·      size × size dots (3 to 7, default 5)
  ● ● · · ·      lit dot: opacity 1, scale 1
  ● · · · ·      unlit dot: opacity 0.14, scale 0.65
  · · · · ·
```

| Part | Spec |
|---|---|
| **Root** (`dot-matrix-loader`) | `role="status"`, `inline-grid`. Colour is `currentColor` unless `color` is set. |
| **Label** | An `sr-only` span with `label` (default "Loading"). |
| **Dot** (`dot-matrix-loader-dot`) | `rounded-full bg-current`, `aria-hidden`. Sizes: sm 3px with 2px gaps, md 4px with 3px gaps, lg 6px with 4px gaps. |

---

## 2. Motion

A pattern is `(x, y, t, size) => 0..1`. `x` and `y` are whole numbers from the top left, `t` is seconds.

| Pattern | What it shows |
|---|---|
| `sweep` (default) | A soft diagonal band, top left to bottom right. Good for builds. |
| `pulse` | Rings that open from the centre. Good for waiting on something outside. |
| `spiral` | A short trail circling the centre. Good for syncs. |
| `scan` | A line moving down and back up. Good for indexing and reading. |
| `thinking` | Dots lighting up one by one, out of step. Good for an agent at work. |

Every pattern is periodic, so each loop ends where it began.

- **Rendering:** plain DOM dots. One `requestAnimationFrame` loop writes `opacity` and `transform: scale()` straight to each dot's `style`. React never re-renders per frame. 49 dots at most.
- **Pausing:** the loop stops while the loader is off-screen (`IntersectionObserver`) or the tab is hidden, and continues from the same time.
- **Values:** `LIGHT.floor` 0.14 keeps unlit dots visible so the grid reads as one shape. `LIGHT.shrink` 0.35 shrinks unlit dots to 65%.
- **Reduced motion:** the pattern keeps moving at a quarter speed, with opacity only (no scale). The user still sees that work is going on.
- **Forced colours:** `forced-color-adjust: none` and `CanvasText` dots, so the loader does not disappear.

---

When `pattern` changes, each dot blends from the light it had to the new pattern over 300ms (ease out). The dots never jump.

## 3. Accessibility

| Need | How |
|---|---|
| What is happening | `role="status"` with the `label` as text inside, e.g. "Building dpl_7Hq2xKcN4m" |
| Dots | `aria-hidden` |
| Motion | Slower and opacity-only under reduced motion |

---

## 4. API

```tsx
<DotMatrixLoader
  size={5}                       // 3 to 7 dots per side
  pattern="thinking"             // "sweep" | "pulse" | "spiral" | "scan" | "thinking" | (x, y, t, size) => number
  speed={1}                      // multiplier
  scale="md"                     // "sm" | "md" | "lg"
  color="var(--hv-color-accent)" // default currentColor
  label="Agent is thinking"
/>
```

The built-in patterns are exported as `DOT_PATTERNS`, so you can wrap or combine them. A custom function must be pure and cheap: it runs for every dot on every frame.

---

## 5. Not built yet
- Automated tests.
