# Rolling Counter: design and motion spec

An odometer for live numbers. Each digit column rolls up or down to its new digit, the shortest way. Digits that do not change stay still.

- **Code:** `packages/ui/src/motion/rolling-counter/rolling-counter.tsx` (one file)
- **Demo data:** `packages/ui/src/motion/rolling-counter/examples/default.tsx`
- **Live QA page:** `pnpm dev`, then http://localhost:3100/components/rolling-counter
- **Category:** Motion · micro · **Style:** Calm

---

## 1. Anatomy

```
  $ 4 8 , 2 1 6 . 4 0
  │ │ │ │           └── rolling-counter-digit → rolling-counter-column (clips a strip of 30 digits)
  │ │ │ └── rolling-counter-symbol (",", ".", "%", "K", "+", "-")
  └─┴─┴── from Intl.NumberFormat, so currency, compact and percent all work
```

| Part | Spec |
|---|---|
| **Root** (`rolling-counter`) | `inline-flex`, `tabular-nums`. Inherits font and colour from the parent. |
| **Label** (`rolling-counter-label`) | `sr-only`, the full formatted text with prefix and suffix. `aria-live` is `off` by default. |
| **Digit** (`rolling-counter-digit`) | One cell, keyed by its place counted from the right (the ones digit is always the same column). |
| **Column** (`rolling-counter-column`) | An invisible "0" sets the cell size. A strip of 0–9 three times is positioned absolutely and clipped with `overflow: clip`, which keeps the text baseline. |
| **Symbol** (`rolling-counter-symbol`) | Separators, signs and units. Keyed by place and character, so a change (K → M) cross-fades. |
| **Prefix / suffix** | Plain text before and after the number. |

---

## 2. Motion

| Move | Ingredients |
|---|---|
| **Digit roll** | CSS `transform: translateY` on the strip, `duration` (default 500ms), curve `ease-standard`. At most 5 steps either way: 9 → 0 rolls one step forward, not nine back. |
| **Snap home** | When a roll ends, the strip jumps to the middle copy of the same digit with no transition. It looks the same, and the next roll has room both ways. |
| **Width change** (99 → 100) | Motion `layout="position"`: the other cells slide over on a transform. The new cell fades in from 25% above; a leaving cell fades out 25% down in 60% of the time (exits are shorter). |

- **Interruption:** CSS transitions retarget from where the strip is. A fast run of changes re-centres the strip if it nears an edge.
- **No per-frame React work:** React renders once per value change. The browser runs the transitions.
- **Reduced motion:** the strip has `motion-reduce:transition-none` and `MotionConfig reducedMotion="user"` turns layout moves into instant changes. Digits swap; opacity fades remain.

---

While a digit rolls, its column has `data-state="rolling"` and a mask fades the top and bottom 16%, so digits slide in and out without a hard cut. At rest (`data-state="idle"`) there is no mask. Reduced motion removes the mask.

## 3. Accessibility

| Need | How |
|---|---|
| One readable value | The visual digits are `aria-hidden`; one `sr-only` label holds "$48,216.40" |
| Announcements | `aria-live="off"` by default. Pass `aria-live="polite"` only for numbers people wait on |
| Not colour alone | Signs come from `signDisplay`, so "+37" and "-4" read correctly without colour |

---

## 4. API

```tsx
<RollingCounter
  value={48216.4}
  format={{ style: "currency", currency: "USD" }}   // any Intl.NumberFormatOptions
  locale="en-US"                                    // default, so server and browser agree
  prefix="~"
  suffix="/s"
  duration={500}                                    // ms per roll
  aria-live="off"                                   // or "polite"
  className="display-2"
/>
```

Only ASCII digits roll. Other numbering systems render as static symbols.

---

## 5. Not built yet
- Aligning columns on the decimal separator when the number of decimals changes.
- Automated tests.
