# Metric Delta: design spec

A KPI tile: label, value, period-over-period change, an optional range, and a sparkline with the comparison period as a faint line.

- **Code:** `packages/ui/src/charts/metric-delta/metric-delta.tsx` (client component, plain SVG)
- **Demo data:** `packages/ui/src/charts/metric-delta/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/metric-delta
- **Category:** Charts · **Style:** Calm

---

## 1. Anatomy

```
┌──────────────────────────────────┐
│ Median build time                │ ← label, caption-4, fg-muted
│ 71.4s  ± 1.2%                    │ ← value display-3 tabular · range mono fg-subtle
│ [↘ −9.5%] vs previous 14 days    │ ← change chip (tone + arrow + sign) · comparison label
│ ╲_╱‾╲__/‾‾╲___ · · · · ●         │ ← sparkline 48px: fg line, dashed comparison, accent end point
│ Dec 4                     Dec 17 │ ← first / last label; hover shows the point's label and value
└──────────────────────────────────┘
```

| Part (`data-slot`) | Spec |
|---|---|
| `metric-delta` | `role="group"` named by the label. `rounded-card`, `bg-surface`, hairline border, padding 20px. `data-state` = ready, loading, empty or error. |
| `metric-delta-value` | `display-3`, tabular, formatted with `Intl.NumberFormat(locale, format)`. |
| `metric-delta-range` | A number becomes "± 1.2%". A string is shown as is. |
| `metric-delta-change` | Arrow icon + signed percent + tone fill. Tone follows `goodDirection`: a fall in build time is success. Changes under 0.05% are flat (neutral, dash icon). sr-only "Up", "Down" or "No change". |
| `metric-delta-sparkline` | SVG stretched to the tile (`preserveAspectRatio="none"`, `non-scaling-stroke`). Current line 1.5px `fg`. Comparison line 1.5px dashed `border-strong`. Both share one y scale. The end point is an HTML dot (stays round) in the accent. |
| `metric-delta-skeleton` | Blocks shaped like the value, change and chart. `motion-safe:animate-pulse`. |
| `metric-delta-empty` / `-error` | Empty: a dash and a message. Error: danger icon + message (`role="alert"`) + optional "Try again" button. |

## 2. Motion

- The value rolls to a new number in 500ms. It writes to the text node (no React state per frame), starts from the value on screen, and cuts to the end under reduced motion.
- The skeleton pulses (opacity), off under reduced motion. Each skeleton row has the height of the part it stands in for, so the tile keeps its height when the data arrives.
- Hover or the arrow keys move the dot and a 1px guide with no delay. The guide stays mounted and fades (150ms in, 100ms out).
- The retry button presses to 0.96.

## 3. Accessibility

- The change is never colour alone: arrow, sign and sr-only direction word.
- The sparkline is a `role="slider"` with one tab stop. Left/Right and Home/End pick a point; `aria-valuetext` reads its label and value. Blur resets it. `touch-pan-y` keeps page scroll working on phones.
- The trend summary is an sr-only paragraph next to the slider: "Median build time trend: from 79s to 71.4s over 14 points, with the comparison period as a faint line."
- The visible hover readout is `aria-hidden`.
- `aria-busy` while loading. The error message is announced once.

## 4. API

```tsx
<MetricDelta
  label="Median build time"
  value={71.4}
  previous={78.9}              // or change={-0.095}
  format={{ style: "unit", unit: "second", unitDisplay: "narrow" }}
  goodDirection="down"
  comparisonLabel="vs previous 14 days"
  range={0.012}                // or "4.1K to 4.6K"
  series={[…]} comparisonSeries={[…]} seriesLabels={[…]}
  state="ready"                // loading | empty | error
  onRetry={() => refetch()}
  locale="en-US"
/>
```

## 5. Not built yet

- Keyboard stepping through sparkline points.
