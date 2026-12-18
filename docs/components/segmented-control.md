# Segmented Control: design spec

A switcher for two to five options of one setting. One indicator slides under the selected option.

- **Code:** `packages/ui/src/components/segmented-control/segmented-control.tsx` (one file, React and `@helvane/core` only)
- **Demo:** `packages/ui/src/components/segmented-control/examples/default.tsx` (a plan card with a billing switch and a time range)
- **Live QA page:** http://localhost:3100/components/segmented-control
- **Category:** Motion · **Style:** Calm

---

## 1. Anatomy

```
┌─────────────────────────────────┐  track      data-slot="segmented-control", role="radiogroup"
│ ┌─────────┐                     │  indicator  data-slot="segmented-control-indicator" (aria-hidden)
│ │ Monthly │  Yearly             │  option     data-slot="segmented-control-option" (<label>, data-state)
│ └─────────┘                     │  input      data-slot="segmented-control-input" (native radio, invisible)
└─────────────────────────────────┘  label      data-slot="segmented-control-label"
```

| Part | Spec |
|---|---|
| Track | `bg-surface-raised`, hairline `ring-border`, `rounded-container` (12px), 4px padding. `sm` 32px tall, `md` 40px, 44px on touch screens. |
| Indicator | `rounded-control` (8px = 12 − 4). `bg-surface` in light, `bg-fg-faint` in dark (a selected surface is lighter than the track in the dark theme). Hairline ring, no shadow. |
| Option | Equal-width grid columns. Text `fg-muted`, selected `fg`, disabled `fg-subtle`. Long labels truncate. |

## 2. Semantics: a radio group, not tabs

The control picks one value. It does not own panels, so it is not a tab list. Each option is a native `<input type="radio">` inside a `<label>`. The browser gives arrow-key movement (which skips disabled options), one tab stop, form posts (`name`) and screen reader output. If you switch panels with it, link them yourself.

## 3. Motion

| What | Value |
|---|---|
| Indicator | `translate` by whole multiples of its own width, 300ms `ease-standard`. A CSS transition, so a new choice mid-slide retargets from where the indicator is. |
| Text colour | 200ms `ease-standard`. |
| Press | The label scales to 0.96, 150ms. |

Every segment has the same width, so the indicator is one segment wide. Nothing is measured, no layout property animates, and the first paint is already correct (no flash after hydration). Reduced motion removes the transitions.

## 4. Accessibility

- `role="radiogroup"` needs `aria-label` or `aria-labelledby`.
- Focus ring (`ring-2 ring-ring`) on the option that holds keyboard focus.
- Selection is shown by the indicator and the text tone, not by colour alone.
- Hit area: `md` is 40px tall. `sm` is 32px tall and each option reaches 4px past the track for 40px. Both are 44px on touch screens.

## 5. API

```tsx
<SegmentedControl
  aria-label="Billing period"
  options={[{ value: "monthly", label: "Monthly" }, { value: "yearly", label: "Yearly", icon, disabled }]}
  value={period} onValueChange={setPeriod}   // or defaultValue
  name="period"        // posts with a form
  size="md"            // "sm" | "md"
  fullWidth={false}
  disabled={false}
/>
```

## 6. Open items

- Options with very different label lengths share the widest width. A variable-width mode would need measuring.
