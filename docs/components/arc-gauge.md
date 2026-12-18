# Arc Gauge: design spec

A half-circle gauge in plain SVG: gapped segments, a hairline needle, a centre value and a caption. Value changes tween.

- **Code:** `packages/ui/src/charts/arc-gauge/arc-gauge.tsx` (client component, no chart library)
- **Demo:** `packages/ui/src/charts/arc-gauge/examples/default.tsx` (with a time-range switch)
- **Live QA page:** http://localhost:3100/components/arc-gauge
- **Category:** Charts · **Style:** Calm

---

## 1. Anatomy

| Part (`data-slot`) | Spec |
|---|---|
| `arc-gauge` | `role="meter"` named by `label`, with `aria-valuenow` and `aria-valuetext`. At most `size` px wide (default 240). |
| `arc-gauge-track` | `segments` arcs (default 5, max 24) with round caps, `fg-faint`. The visible gap is exactly `gap` px (default 4). |
| `arc-gauge-fill` | One continuous accent sweep, cut into the same segments by an SVG mask. |
| `arc-gauge-needle` | A 2px `fg` hairline across the ring at the value. It reaches 3px past the ring on both sides. |
| `arc-gauge-value` | `display-2`, tabular, on the baseline of the arc. |
| `arc-gauge-range` | `min` and `max` under the arc ends, mono. Optional (`showRange`). |
| `arc-gauge-caption` | `caption-5`, `text-pretty`. |

The accent appears once: the fill.

## 2. Motion

A value change tweens the sweep, the needle and the number together for 600ms on an ease-out curve close to `ease-standard`. The frame loop writes to the DOM (`stroke-dashoffset`, a `rotate` attribute and the text node), never to React state. A new change starts from the value on screen, so changes interrupt cleanly.

`stroke-dashoffset` is not a transform. An arc cannot grow along its path with a transform alone, and the chart is small, so the paint cost is low.

Reduced motion (read with `matchMedia` in the effect): the gauge cuts to the new value. No motion on first paint.

## 3. Accessibility

- `role="meter"`: the value is clamped to `min`…`max` for `aria-valuenow`; `aria-valuetext` reads the formatted value and the caption.
- The SVG and the visible number are `aria-hidden`, so the value is read once.
- The gauge has no tab stop. Controls that change it (the demo's range switch) are normal buttons with `aria-pressed`.

## 4. API

```tsx
<ArcGauge
  value={0.912} min={0} max={1}
  label="Cache hit rate" caption="of edge requests, last 24 hours"
  format={{ style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }}
  segments={5} size={240} thickness={12} gap={4} showRange
  locale="en-US"
/>
```

Give `format` a fixed number of decimals, so the number keeps its width while it rolls.
