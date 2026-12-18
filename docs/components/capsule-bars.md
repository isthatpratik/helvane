# Capsule Bars: design spec

A column chart drawn as tall capsules on faint full-height tracks. One column is highlighted in the accent and shows its value.

- **Code:** `packages/ui/src/charts/capsule-bars/capsule-bars.tsx` (client component, DOM only, no chart library)
- **Demo data:** `packages/ui/src/charts/capsule-bars/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/capsule-bars
- **Category:** Charts · **Style:** Calm

---

## 1. Anatomy

| Part (`data-slot`) | Spec |
|---|---|
| `capsule-bars` | `role="figure"` named by the title. A size container. |
| `capsule-bars-readout` | Value of the highlighted column (`display-3`, tabular) plus unit and full name. Always rendered, so the plot never moves. |
| `capsule-bars-column` | A `<button>` per column: track, fill, value tag and axis label. At most 28px wide. |
| `capsule-bars-track` | Full-height capsule, `tone-neutral-fill`, `rounded-full`, clips the fill. |
| `capsule-bars-fill` | A full-height capsule that slides down inside the track. `fg-subtle`; the highlighted one cross-fades to `accent`. Never shorter than its own width, so a small value reads as a dot. Zero draws nothing. |
| `capsule-bars-tag` | Inverted ink tag (`bg-fg text-bg`, `rounded-inner`) just above the highlighted capsule. The first and last columns align it to the edge so it cannot overflow. |
| `capsule-bars-label` | Axis label, `caption-5`. With more than 8 columns in a container under `@sm`, it shortens to the first letter. |
| `capsule-bars-table` | sr-only table with the same data. |

The accent appears once: the highlighted column.

## 2. Motion

| What | Value |
|---|---|
| Fill height (data change) | `translate`, 500ms `ease-standard`. The capsule moves; it is not scaled, so the cap stays round. |
| Highlight colour | Accent layer `opacity`, 200ms in, 150ms out. |
| Value tag | `opacity` and 4px `translate`, 200ms in after 75ms, 150ms out. |

No entrance animation. All motion is CSS transitions, so a fast pointer sweep interrupts cleanly. `motion-reduce` removes the transitions.

## 3. Accessibility

- Hover, focus and click move the highlight. One tab stop (roving `tabindex`); Left/Right and Home/End walk the columns.
- Each column button is named "July 2026: 2,836 deploys". The highlighted one has `aria-current`.
- The readout and tag are `aria-hidden`; the sr-only table carries the data.
- The highlight is never colour alone: the tag and the readout name the value.

## 4. API

```tsx
<CapsuleBars
  data={[{ id: "2026-07", label: "Jul", name: "July 2026", value: 2836 }, …]}
  title="Production deploys" unit="deploys"
  defaultActiveId="2026-07"     // or activeId + onActiveChange
  height={176} max={undefined} format={…} locale="en-US"
/>
```

## 5. Open items

- Column hit areas are full height but can be narrower than 44px on a phone with 12 columns. The whole plot works as one scrub area on touch.
