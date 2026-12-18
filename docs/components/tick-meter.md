# Tick Meter: design spec

A list of "share of a limit" rows. Each row is a meter made of thin vertical ticks, with the amount used and a status note.

- **Code:** `packages/ui/src/charts/tick-meter/tick-meter.tsx` (client component, DOM only)
- **Demo data:** `packages/ui/src/charts/tick-meter/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/tick-meter
- **Category:** Charts · **Style:** Calm

---

## 1. Anatomy

| Part (`data-slot`) | Spec |
|---|---|
| `tick-meter` | Optional title (`title-4`) and a `<ul>` of rows split by hairlines. |
| `tick-meter-row` | `data-state`: `ok`, `near` (share ≥ `nearAt`, default 0.85) or `over` (share > 1). |
| `tick-meter-track` | `role="meter"` with `aria-valuenow`, `aria-valuemax` and a full `aria-valuetext`. 48 ticks by default, 3px wide, 20px tall, spread edge to edge. |
| `tick-meter-tick` | Faint track tick (`fg-faint`) with a filled layer on top: `fg` ink, the newest tick in `accent`. Any use above zero lights at least one tick. |
| `tick-meter-note` | `caption-5`. Default text is the share left. `near` and `over` add an icon and the warning or danger tone, plus words. The share is at the right in mono. |

Status tones mark state only (near, over). They are never used as categories.

## 2. Motion

Filled layers fade in over 200ms `ease-standard`, 6ms apart in order (capped at 240ms). They fade out together in 100ms. Only `opacity` and the tick colour change. `motion-reduce` removes the transition and the delay. Nothing moves on first paint.

## 3. Accessibility

- Each meter is labelled by its row label. `aria-valuetext` reads "4,320 of 6,000, 72%. Resets on Jan 1".
- State is text plus an icon, not colour alone.
- The meter is not interactive, so it has no tab stop.

## 4. API

```tsx
<TickMeter
  title="Usage this month"
  rows={[{ id: "minutes", label: "Build minutes", value: 4320, limit: 6000, note: "Resets on Jan 1" }, …]}
  ticks={48} nearAt={0.85} format={…} locale="en-US"
/>
```

A row can carry its own `format` (for example gigabytes).
