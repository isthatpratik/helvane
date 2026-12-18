# Activity Grid: design spec

A weeks × days heat grid. Cells use five steps of one tone. You can walk the cells with the keyboard, and a readout names the day.

- **Code:** `packages/ui/src/charts/activity-grid/activity-grid.tsx` (client component, DOM only)
- **Demo data:** `packages/ui/src/charts/activity-grid/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/activity-grid
- **Category:** Charts · **Style:** Calm

---

## 1. Anatomy

| Part (`data-slot`) | Spec |
|---|---|
| `activity-grid-readout` | Total and day count by default; the value and date of the active day on hover or focus. One line is always reserved. |
| `activity-grid-months` | A month name over the week that holds the 1st. |
| `activity-grid-weekdays` | Every second weekday name. |
| `activity-grid-cells` | `role="grid"`: 7 rows (weekdays), one column per week. Cells are square, at most 16px, `rounded-inner`, 3px apart. They shrink to fit the container. |
| `activity-grid-cell` | `role="gridcell"` with `data-level` 0 to 4 and a full label ("Thursday, October 8, 2026: 13 deploys"). |
| `activity-grid-legend` | "Less ▢▢▢▢▢ More". |

### Colour

One tone, sequential: step 0 is `fg-faint`; steps 1 to 4 are the accent at 28%, 52%, 76% and 100% (`color-mix` with `transparent`, so the steps sit right on any surface in both themes). No rainbow, no second hue. The level is `ceil(value / max × 4)`.

Dates are parsed and formatted in UTC with a fixed locale, so the server and the browser render the same grid.

## 2. Motion

None. The highlight ring follows the pointer 1:1 over many small cells; a transition would lag behind it.

## 3. Accessibility

- One tab stop (roving `tabindex`, starts on the last day). Up/Down move one day, Left/Right one week, Home/End to the start and end of the week, Page Up/Down to the first and last day.
- Each cell's label has the full date and the count with its unit. The visual readout is `aria-hidden`.
- The active cell has a `fg` ring; keyboard focus has the accent focus ring.
- Level is not colour alone for assistive tech (the label has the number). Sighted readers get the readout.

## 4. API

```tsx
<ActivityGrid
  data={[{ date: "2026-08-17", value: 9 }, …]}   // one entry per day, oldest first
  title="Deploys per day" unit={["deploy", "deploys"]}
  weekStart={1} max={undefined} locale="en-US"
  onActiveChange={(day) => {}}
/>
```

## 5. Open items

- Cells are smaller than a 44px touch target by design. On touch, tap a cell to read it. A drag-to-scrub gesture is not built.
