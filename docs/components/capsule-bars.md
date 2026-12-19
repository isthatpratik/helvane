# Capsule Bars: design spec

A column chart for one series over time, drawn as segmented meter columns. Each column is a stack of short ticks on a ruled baseline. A value lights the ticks from the bottom. One column is highlighted in the accent, with a mono value tag on a hairline leader, and the header readout counts to its value.

- **Code:** `packages/ui/src/charts/capsule-bars/capsule-bars.tsx` (client component, DOM only, no chart library)
- **Demo data:** `packages/ui/src/charts/capsule-bars/examples/default.tsx`
- **Live page:** http://localhost:3100/components/capsule-bars
- **Category:** Charts · **Style:** Calm

---

## 1. Anatomy

```
Production deploys
2,836  deploys  July 2026 · +95% vs Jun
                    ┌─────┐
                    │2,836│
                    └──┬──┘
 ▬▬  ▬▬  ▬▬  ▬▬  ▬▬    │    ▬▬
 ▬▬  ▬▬  ▬▬  ██  ▬▬  ████  ▬▬      ▬▬ faint track ticks
 ██  ██  ▬▬  ██  ██  ████  ██      ██ lit ticks (fg-subtle)
 ██  ██  ██  ██  ██  ████  ██      ████ highlighted column (accent)
 ──────────────────────────────    ruled baseline
 J   F   M   A   M   J   J
```

| Part (`data-slot`) | Spec |
|---|---|
| `capsule-bars` | `role="figure"` named by the title. A size container. |
| `capsule-bars-readout` | Value of the highlighted column (`display-3`, tabular), the unit, the full period name and the change against the previous column ("+95% vs Jun"). Always rendered, so the plot never moves. |
| `capsule-bars-column` | A `<button>` per column: tag row, track, baseline and axis label. The bar is at most 24px wide. |
| `capsule-bars-tag` | Mono value tag at the top of the plot (`bg-surface`, 1px `border-strong`, `rounded-inner`). Its row is reserved, so it never pushes the plot. The first and last columns align it to the edge so it cannot overflow. |
| `capsule-bars-leader` | 1px `border-strong` hairline from the tag down to the top lit tick. |
| `capsule-bars-track` | The column's full height in `tone-neutral-fill`, cut into ticks by a mask (`pitch` px per tick, 2px gap). |
| `capsule-bars-fill` | Full-height `fg-subtle` layer that slides up to the lit height. The highlighted one cross-fades to `accent`. Any value above zero lights at least one tick; zero lights none. |
| `capsule-bars-label` | Axis label, `caption-5`. With more than 8 columns in a container under `@sm`, it shortens to the first letter. |
| `capsule-bars-table` | sr-only table with the same data. |

The plot is a whole number of ticks tall, so the ticks line up with the baseline. Heights snap to ticks: the exact value is in the readout, the tag and the table, not in the bar height. The accent appears once: the highlighted column.

## 2. Behaviour

- Hover, focus or click a column to highlight it.
- The columns are one tab stop. Arrow Left/Right, Home and End move the highlight (scrubbing).

## 3. Motion

| Change | Motion |
|---|---|
| First paint | Each fill slides up from the baseline, 500 ms `ease-standard`, 24 ms stagger per column (at most 300 ms). |
| Highlight moves | Accent layer, tag and leader cross-fade: 200 ms in, 150 ms out. The tag also rises 2px. |
| Readout | Counts from the old value to the new one in 300 ms (ease-out cubic). It writes text to the element directly, so React does not re-render in the frame loop. |

Only `translate` and `opacity` animate (the label colour uses a 200 ms colour transition). With reduced motion, every transition is off and the readout cuts to the new value.

## 4. Accessibility

- Each column has a full label ("July 2026: 2,836 deploys") and `aria-current` when highlighted.
- The readout and the tags are `aria-hidden`; the sr-only table carries the data.
- The highlight is shown by the tag and the label colour as well as the accent.
- Focus ring: `ring-2 ring-ring` with an offset on the surface.
- Known gap: with 12 columns at phone width, each column is about 30px wide, under the 44px touch target. The table is the full alternative.

## 5. API

```tsx
<CapsuleBars
  data={[{ id, label, name?, value }]}
  title="Production deploys"
  unit="deploys"
  format={{ notation: "compact" }}  // Intl.NumberFormat options
  locale="en-US"
  max={3000}             // default: largest value
  height={176}           // plot height in px, rounded down to whole ticks
  pitch={6}              // tick + gap in px (new)
  showChange             // "+95% vs Jun" in the readout (new, default true)
  activeId / defaultActiveId / onActiveChange
/>
```

## 6. Performance

DOM only. About four elements per column, no per-tick elements: the ticks come from one CSS mask per column. The readout tween uses one `requestAnimationFrame` loop that stops after 300 ms.
