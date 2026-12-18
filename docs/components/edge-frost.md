# Edge Frost: design spec

A progressive blur for the edge of a scroll area. Content that scrolls under the edge goes soft gradually, not at a hard line, then fades into the background.

- **Code:** `packages/ui/src/components/edge-frost/edge-frost.tsx` (one file, CSS only, depends only on React and `@helvane/core`)
- **Demo:** `packages/ui/src/components/edge-frost/examples/default.tsx` (a changelog list with a frosted top and bottom)
- **Live QA page:** `pnpm dev`, then http://localhost:3100/components/edge-frost
- **Category:** Components · Surfaces

---

## 1. Anatomy

```
┌ wrapper (relative) ─────────────┐
│ ┌ edge-frost (absolute, top) ─┐ │  data-slot="edge-frost", data-side, aria-hidden, pointer-events none
│ │  layer × N  (blur 1→8px)    │ │  data-slot="edge-frost-layer": backdrop-filter + mask band
│ │  tint       (fade to bg)    │ │  data-slot="edge-frost-tint" (optional)
│ └─────────────────────────────┘ │
│  scroll container               │
│ ┌ edge-frost (bottom) ────────┐ │
└─────────────────────────────────┘
```

Put Edge Frost in a positioned element that wraps the scroll container, not inside it. Give the scroll container padding equal to `size` at the frosted edges, so the first and last items start clear of the frost.

## 2. The ramp

- Each layer blurs what is behind it with `backdrop-filter: blur()`. The blur doubles from layer to layer and ends at `strength` at the outer edge. With 4 layers and `strength` 8: 1, 2, 4 and 8px.
- Each layer is masked to one band with a `linear-gradient` `mask-image`. The bands are in steps of 1 / (layers + 1). Each band ramps in over one step, holds over the next, and ramps out over the one after, so neighbours overlap by a full step and the steps blend. The last band holds to the edge.
- The optional tint is an eased gradient (four stops, mixed in oklab) from transparent to the tint colour at the edge, so the fade has no visible start line. `true` uses `--hv-color-bg`. On a card, pass `"var(--hv-color-surface)"`.

## 3. Props

| Prop | Default | Notes |
|---|---|---|
| `side` | `"top"` | `top`, `bottom`, `left`, `right`. |
| `size` | `"4rem"` | Depth from the edge, any CSS length. |
| `strength` | 8 | Blur at the edge in px. Capped at 32. |
| `layers` | 4 | Blur steps. Capped at 8. |
| `tint` | true | `true`, `false` or a CSS colour. |

Plus every `<div>` prop. `className` is merged with `cn()`.

## 4. Accessibility

- `aria-hidden` and `pointer-events: none`: it never hides content from assistive technology and never takes a click.
- Blurred content is still in the DOM. If the scroll area holds links or controls, keep the scroll padding so focused items can scroll clear of the frost. Set `scroll-padding-block` to `size` on the scroller if it uses scroll snapping.
- The demo's scroll container is focusable, with a visible focus ring, so keyboard users can scroll it.

- With `prefers-reduced-transparency: reduce` the blur layers are hidden and only the tint fade shows.

## 5. Performance: what `backdrop-filter` costs

- **No JavaScript, no state.** It renders on the server and costs nothing while idle.
- **Each layer is one more compositing pass** that reads back the pixels behind it and blurs them. The cost grows with the layer's area, the blur radius and the number of layers. It is paid on every frame the content behind it changes, which means every frame of a scroll.
- **Keep it small.** Use it on a band of 2–5rem, not on a whole panel. 4 layers is the default; 6 is the most you need. Above 16px blur the gain is small and the cost is not.
- **Do not animate the blur.** If you must, keep it under 20px; Safari is the slowest.
- **Safari and Firefox:** `backdrop-filter` is Baseline since September 2024 (Safari 18). Without it, only the tint fade shows, which is still a clean edge.
- **Mid-range phones:** stacked backdrop filters are the first thing to drop frames during fast scroll. Record a scroll on a real device before you put several frosted edges on one screen.
- Size: about 0.7 KB minified and gzipped.

Measured: not on a device. The QA page was checked visually in Chrome on a laptop at 4 and 6 layers. Scroll smoothness on a phone is not verified.
