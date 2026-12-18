# Stat Band: design spec

A row of three or four large figures, each with a label and a short note, divided by hairlines. The figures can count up once when the band scrolls into view.

- **Code:** `packages/ui/src/blocks/stat-band/stat-band.tsx` (client component)
- **Demo data:** `packages/ui/src/blocks/stat-band/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/stat-band
- **Category:** Blocks · **Style:** Calm

---

## 1. Anatomy

| Part (`data-slot`) | Spec |
|---|---|
| `stat-band` | `<section>` named by its label, a size container. |
| `stat-band-label` | `label-mono`, `fg-subtle`. |
| `stat-band-frame / stat-band-grid` | Hairlines above and below. `<dl>`: one column, two at `@md`, one per stat at `@4xl`. The frame has `overflow-hidden` and the outer hairline. Cells draw only their right and bottom edge and the grid hangs 1px out of the frame (`-mr-px -mb-px`), so no line is doubled and a short row still closes. |
| `stat-band-figure` | `display-2` (`display-1` at `@6xl`), `tabular-nums`, no wrap. Prefix and suffix are `fg-muted`. |
| `stat-band-number` | The text the count writes to. The final value is in the markup. |
| `stat-band-stat-label` | `title-4`. `stat-band-note` is `caption-5`, `fg-subtle`, max width 320px. |

## 2. Motion

`countUp="enter"` (default): each figure counts from 0 to its value once, over `duration` ms (default 1200) with a decelerating curve, when 40% of the band is in view.

- A band that is already in view when the page loads does not count. The reader has seen the final value, and a reset would flash.
- A band below the fold is set to 0 while it is off-screen, then counts when it enters.
- `countUp="always"` also counts when the band is in view on mount. Use it only for bands you mount on the client.
- The count writes to the text node, not to React state. Digits are tabular and the columns are fixed, so nothing around the figure moves.
- Under `prefers-reduced-motion` (read after mount) there is no count.

## 3. Accessibility

- `<dl>` with `<dt>` and `<dd>`: each figure is tied to its label. The visual order (figure first) is set with CSS `order`.
- The animated text is `aria-hidden`. An `sr-only` copy always holds the final value.
- Numbers are formatted with a fixed locale (`en-US` by default), so the server and the browser agree.

## 4. API

```tsx
<StatBand
  label="Tessel in numbers"
  stats={[{ id: "build", value: 71, suffix: "s", label: "Median build time", note: "…" },
          { id: "uptime", value: 99.98, decimals: 2, suffix: "%", label: "Build service uptime" }]}
  countUp="enter"                // "enter" | "always" | false
  duration={1200}
  locale="en-US"
/>
```

## 5. Performance

One `IntersectionObserver`, disconnected after the first count. One animation-frame loop for about a second.

## 6. Not built yet

- A per-stat sparkline slot.
