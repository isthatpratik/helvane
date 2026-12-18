# Halftone Image: design spec

Prints any picture as a two-tone halftone: dots in one colour (the ink) on a flat second colour (the paper). An optional second ink prints the midtones.

- **Code:** `packages/ui/src/components/halftone-image/halftone-image.tsx` (one file, canvas 2D, `useEffectCanvas`)
- **Demo:** `packages/ui/src/components/halftone-image/examples/default.tsx` (a captioned figure; the picture is generated, no image file)
- **Live QA page:** http://localhost:3100/components/halftone-image
- **Category:** Effects · **Style:** Calm

---

## 1. Anatomy

| Part (`data-slot`) | Spec |
|---|---|
| `halftone-image` | `role="img"` named by `alt`. Holds `aspectRatio` from the first paint, `rounded-container`, the paper colour as its CSS background, and an inner hairline. `data-state`: `loading`, `ready`, `error`. |
| `halftone-image-canvas` | The dots. `aria-hidden`. |
| `halftone-image-fallback` | The `alt` text, shown if the picture can not be read. |

## 2. How it prints

1. The source (`src`, or a `paint` function) is copied once to a working canvas, at most 512px on its long side.
2. For each draw it is scaled to one pixel per dot (cover fit), and the luminance of each pixel sets the dot radius. Dots never close up fully, so shadows stay a texture.
3. **Polarity follows the theme.** If the ink is lighter than the paper (the dark theme), dots stand for light, so the picture is never a negative.
4. **Two inks.** With `accent`, the accent prints the midtones on a screen shifted half a step and the ink keeps the shadows.

Defaults: ink `--hv-color-fg`, paper `--hv-color-surface-raised`, accent `--hv-color-accent`. Any token pair works, for example a tone's `fg` on its `fill`.

## 3. Motion and layout

It is a still. It draws on mount, on resize, and when the theme, the source or a prop changes. There is no frame loop (`useEffectCanvas` runs paused). The box has its final size before the picture arrives. A picture that loads from `src` fades in (opacity, 300ms).

## 4. Accessibility

`alt` is required. An empty string marks the picture as decoration.

## 5. API

```tsx
<HalftoneImage
  src="/team.jpg"          // or paint={(ctx, w, h) => …}
  alt="The team at the 2026 offsite"
  aspectRatio={16 / 9} pitch={5}
  ink="var(--hv-color-fg)" paper="var(--hv-color-surface-raised)"
  accent                   // true, or a CSS colour
  contrast={1.1}
  onStateChange={(state) => {}}
/>
```

`src` must be same-origin or served with CORS headers, because the component reads pixels. Keep `paint` stable (define it outside the component).

## 6. Performance

One draw is two batched fills. Measured at 494 × 278 CSS px, 2x: 0.8 to 3.2 ms per draw for pitches 16 to 4px (dev build).
