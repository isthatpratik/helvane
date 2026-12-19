# Sheet Fill: design spec

An empty table with a prompt under it. You press Generate, a band of lime dither rises from the prompt through the sheet, then pulls back down, and each row resolves behind its edge.

- **Code:** `packages/ui/src/ai/sheet-fill/sheet-fill.tsx` (client component)
- **Demo data:** `packages/ui/src/ai/sheet-fill/examples/default.tsx` (an invented Q4 sales pipeline)
- **Live page:** http://localhost:3100/components/sheet-fill
- **Category:** AI patterns · **Style:** Calm

---

## 1. Anatomy

```
┌──────────────────────────────────────────────────────────────┐
│ Account          Region   Owner    Deal size  Stage   Close  │ ← sticky header
│ Halden Freight   EMEA     Priya R.  $148,320  [Negot] Nov 14 │ ← filled row
│ ▬▬▬▬▬▬▬          ▬▬▬      ▬▬▬▬▬       ▬▬▬▬    ▬▬▬▬    ▬▬▬▬   │ ← placeholder row
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Fill this sheet with our 12 largest open deals for Q4 …  │ │ ← prompt
│ │ ● ROW 5 OF 12                                  [◌ Stop]  │ │ ← status + action
│ └──────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

| Part (`data-slot`) | Spec |
|---|---|
| `sheet-fill` | `<section>`, `data-state` = `idle` / `generating` / `done`. `rounded-card`, border, `p-1`. |
| `sheet-fill-viewport` | Scroll region (`role="region"`, `tabIndex=0`), `rounded-container`. Scrolls sideways under 640px; `maxHeight` caps the height. |
| `sheet-fill-table` | Real `<table>` with a sr-only caption, `scope="col"` headers and the first column as `scope="row"` headers. `aria-busy` while generating. |
| `sheet-fill-header` | Sticky to the top. The first header and first column are also sticky to the left. |
| `sheet-fill-row` | `data-state` = `empty` / `filled`. 36px high in both states. |
| `sheet-fill-placeholder` | A `fg-faint` bar in each empty cell. Width varies per cell; it aligns with the column. |
| `sheet-fill-value` | The value. Stacked in the same grid cell as the placeholder, so filling causes no layout shift. |
| `sheet-fill-badge` | Optional, from `column.tone`. `tone-*` fill and text; the label is always visible. |
| `sheet-fill-wash` | Canvas over the table, `pointer-events: none`, `aria-hidden`. |
| `sheet-fill-prompt` | The request, a mono status line and the action button. |
| `sheet-fill-status` | `Empty · 6 columns`, the thinking label, `Row 5 of 12`, `12 rows added` or `Stopped · 4 of 12 rows`. |
| `sheet-fill-action` | One button: Generate (ink fill), Stop with a spinner, Clear. The three labels share one grid cell, so the width never changes. |

## 2. Motion

| Moment | Value |
|---|---|
| Think (`thinkDuration`, default 1100ms) | The wash rises from the bottom edge, near the prompt, to the header (ease-out cubic). |
| Write (`rowInterval`, default 150ms per row) | The wash edge moves down one row per interval. Row *i* fills when the edge reaches its top. |
| Row fill | Value: opacity 0→1, `translate-y` 4px→0, blur 4px→0, 300ms `ease-standard`. Placeholder fades out in 150ms. Blur (`filter`) animates on purpose, with a comment in the code: the value resolves out of the dither. |
| Clear | Values fade back to placeholders in 150ms (exit shorter than entrance). |
| Stop or end | The wash fades out in 240ms. Then the canvas is cleared and the loop pauses. |
| Button label | Cross-fade with a 2px rise, 200ms in, 150ms out. Press scales to 0.97. |

The wash is an ordered (4×4 Bayer) dither of small accent squares. It is strongest at the edge and almost gone behind it, with a slow shimmer. Its colour is read from `--hv-color-accent`, so it follows the theme. `pitch` (default 5px) sets the dot pitch and the cost.

Reduced motion: no wash and no think time. Generate writes all rows at once, and the transitions are off.

## 3. Accessibility

| Need | How |
|---|---|
| Table semantics | `<table>`, caption from `label`, column and row headers. |
| Hidden values | Unfilled values are `aria-hidden`; placeholders are always `aria-hidden`. |
| Scrolling | The viewport is focusable with a visible ring, so keyboard users can scroll it. |
| Announcements | A polite live region says "12 rows added" when a fill you started ends, or "Stopped. 4 of 12 rows added" after Stop. Nothing is announced while rows arrive. |
| Stop | The button, or Escape anywhere in the component (`aria-keyshortcuts="Escape"`). |
| Not colour alone | Badges keep their text. The status line says what is happening. |
| Touch | The action button is 44px high on coarse pointers. |

## 4. API

```tsx
<SheetFill
  label="Q4 open deals"
  columns={[
    { key: "account", label: "Account" },
    { key: "amount", label: "Deal size", align: "end", format: (v) => money.format(v as number) },
    { key: "stage", label: "Stage", tone: (v) => STAGE_TONE[v as Stage] },
    { key: "close", label: "Expected close", mono: true },
  ]}
  rows={deals}
  prompt="Fill this sheet with our 12 largest open deals for Q4 …"
  onGenerate={() => {}}
  onStop={(rowsAdded) => {}}
  onClear={() => {}}
/>
```

- `status` / `defaultStatus` / `onStatusChange`: controlled or uncontrolled, `idle | generating | done`. Setting `generating` from outside starts a fill. Setting `done` during a fill stops it and keeps the rows written so far. Setting `idle` clears.
- Rows appear in array order. Pass the real rows once your agent returns them; the component plays the reveal.
- `thinkDuration`, `rowInterval`, `pitch`, `maxHeight`, `thinkingLabel`.

## 5. Performance

- Rows are written by `setTimeout`, one React update per row, never per frame.
- The canvas uses `useEffectCanvas`: it runs only during a fill, pauses off-screen and in hidden tabs, caps the pixel ratio at 1.5, and draws nothing between plays.
- The accent colour is read from computed style at most every 500ms.
