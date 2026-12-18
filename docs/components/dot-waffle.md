# Dot Waffle: design spec

Part-to-whole as a 10 × 10 grid of dots. One dot is one percent. A legend highlights a category and dims the rest.

- **Code:** `packages/ui/src/charts/dot-waffle/dot-waffle.tsx` (client component, DOM only)
- **Demo data:** `packages/ui/src/charts/dot-waffle/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/dot-waffle
- **Category:** Charts · **Style:** Calm

---

## 1. Anatomy

| Part (`data-slot`) | Spec |
|---|---|
| `dot-waffle` | `role="figure"` named by the title. A size container: grid beside the legend at `@md`, stacked below. |
| `dot-waffle-grid` | 100 dots in reading order, `size` px wide (default 180), never wider than its container. `aria-hidden`. |
| `dot-waffle-dot` | A circle in its category colour. Dots are shared out by the largest-remainder method, so the grid always sums to 100. |
| `dot-waffle-caption` | `label-mono`. "1 dot = 1%", or "28 of 100 · Safari" for the highlighted category. One line is always reserved. |
| `dot-waffle-legend-item` | `<button>` with swatch, label, value and share (mono, tabular). |
| `dot-waffle-table` | sr-only table with the same data. |

### Colour

`chart-1` to `chart-6`, in order. Colour follows the position in `data`. More than `maxCategories` folds the rest into "Other": `fg-subtle`, drawn as a ring, so it differs by shape as well as colour.

## 2. Motion

Dimmed dots go to 25% opacity and scale to 0.75 over 300ms `ease-standard`. Legend rows fade to 50% in 200ms and press to 0.98. `motion-reduce` removes the transitions.

## 3. Accessibility

- Hover or focus a legend row to preview; click to pin (`aria-pressed`). Dots respond to hover and click too.
- Arrow keys and Home/End move focus between legend rows.
- Every category has a label, value and share next to its swatch.

## 4. API

```tsx
<DotWaffle
  data={[{ id: "chrome", label: "Chrome", value: 48210 }, …]}
  title="Preview sessions by browser, last 30 days"
  maxCategories={6} otherLabel="Other" size={180}
  defaultActiveId={null}       // or activeId + onActiveChange
  format={…} locale="en-US"
/>
```

## 5. Open items

- A category under 0.5% can get zero dots. The legend still lists it.
