# Split Bar: design spec

One horizontal bar split into gapped segments, with a legend table beneath: label, value and share.

- **Code:** `packages/ui/src/charts/split-bar/split-bar.tsx` (client component, DOM only)
- **Demo data:** `packages/ui/src/charts/split-bar/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/split-bar
- **Category:** Charts · **Style:** Calm

---

## 1. Anatomy

| Part (`data-slot`) | Spec |
|---|---|
| `split-bar` | `role="figure"` named by the title. |
| `split-bar-total` | Total (`display-3`, tabular) and an optional label. |
| `split-bar-bar` | 12px tall, 4px gaps. `aria-hidden`: the table is the readable form. |
| `split-bar-segment` | `rounded-full`, width by value (`flex-grow`), at least 6px. |
| `split-bar-table` | A real, visible `<table>` with a caption, `label-mono` column headers and hairline rows. |
| `split-bar-row-button` | `<button>` in the row header: colour key (a 4 × 12px bar) and the label. |

### Colour

`chart-1` to `chart-6`, in order, by position in `data`. A seventh and later category folds into "Other": `fg-subtle`, hatched, so it differs by texture as well as colour.

## 2. Motion

On highlight, the other segments fade to 25% and the active one grows to 1.34 in height (`scale`), 300ms `ease-standard`. Table rows fade to 50% in 200ms. Segment widths do not animate: width is layout. `motion-reduce` removes the transitions.

## 3. Accessibility

- The table is the data. Hover a row or a segment to preview; focus or click the row button to pin (`aria-pressed`).
- Tab moves between row buttons.
- Every segment has a table row with label, value and share.

## 4. API

```tsx
<SplitBar
  data={[{ id: "organic", label: "Organic search", value: 3482 }, …]}
  title="Signups by source, November" totalLabel="new workspaces"
  categoryHeader="Source" valueHeader="Signups" otherLabel="Other"
  defaultActiveId={null}       // or activeId + onActiveChange
  format={…} locale="en-US"
/>
```
