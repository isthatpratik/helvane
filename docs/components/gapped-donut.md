# Gapped Donut: design spec

A part-to-whole donut in plain SVG: slices with small gaps and round ends, a total in the centre, and a legend that highlights slices.

- **Code:** `packages/ui/src/charts/gapped-donut/gapped-donut.tsx` (client component, no chart library)
- **Demo data:** `packages/ui/src/charts/gapped-donut/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/gapped-donut
- **Category:** Charts · **Style:** Calm

---

## 1. Anatomy

```
Build minutes by stage, last 30 days        ← title, title-4
        ╭──  ──╮
      ╭╯ 54,880 ╰╮                           ← centre: total (display-3) + label;
      ╰╮ build  ╭╯                              active slice value + "label · share" on highlight
        ╰──  ──╯
● Install dependencies     18,437   33.6%    ← legend buttons
● Build                    14,206   25.9%
⁘ Other                     3,106    5.7%    ← dotted swatch and dotted arc
```

| Part (`data-slot`) | Spec |
|---|---|
| `gapped-donut` | `role="figure"` named by the title. A size container: chart beside the legend at `@md`, stacked below. |
| `gapped-donut-chart` | SVG, `size` px (default 200), never wider than its container. `aria-hidden`: the table carries the data. |
| `gapped-donut-slice` | A stroked arc on the ring centre line, `thickness` px (default 14), round caps. Each end is trimmed by half the gap plus half the thickness, so the visible gap is exactly `gap` px (default 4). A slice too small for an arc is a dot. |
| `gapped-donut-legend-item` | `<button>` with swatch, label, value and share (mono, tabular). |
| `gapped-donut-table` | sr-only `<table>` with caption, rows and a total. |

### Colour

Six fixed slots from the chart tokens, in order: `chart-1` to `chart-6` (`DONUT_COLORS`). More than `maxCategories` (max 6) folds the smallest into "Other": `fg-subtle`, drawn dotted (the halftone motif as a texture cue). Colour follows the entity's position in `data`, never its rank after a filter. Labels and values are always shown next to the swatch, so identity is never colour alone.

## 2. Motion

- Slice opacity 300ms `ease-standard` when the highlight changes. Dimmed slices go to 25%.
- Legend rows: background and opacity 200ms; press scales to 0.98.
- The centre number rolls to the new value in 220ms (total ↔ slice). It writes to the text node, starts from the value on screen, and cuts to the end under reduced motion.
- `motion-reduce` removes the transitions.

## 3. Accessibility

| Need | How |
|---|---|
| Data | sr-only table with caption, `scope` headers and a total. |
| Highlight | Hover or focus a legend button previews; click pins (`aria-pressed`). Slices respond to pointer hover and click too. |
| Keyboard | Arrow keys and Home/End move focus between legend buttons. |
| Not colour alone | Every slice has a legend label, value and share. "Other" is also dotted. |

## 4. API

```tsx
<GappedDonut
  data={[{ id: "build", label: "Build", value: 14206 }, …]}
  title="Build minutes by stage, last 30 days"
  totalLabel="build minutes"
  format={{ maximumFractionDigits: 0 }}
  maxCategories={6} otherLabel="Other"
  size={200} thickness={14} gap={4}
  defaultActiveId={null}       // or activeId + onActiveChange
  locale="en-US"
/>
```

## 5. Notes

- Shares show one fixed decimal ("28.0%"), so the share column lines up.
- Legend rows are 44px tall on coarse pointers. When stacked, the legend lines up with the title edge.
