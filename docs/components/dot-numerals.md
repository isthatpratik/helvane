# Dot Numerals: design spec

A number drawn as a dot matrix, like a departure board. When the value changes, only the dots that differ flip, one diagonal after the next.

- **Code:** `packages/ui/src/motion/dot-numerals/dot-numerals.tsx` (one file, React and `@helvane/core` only)
- **Demo:** `packages/ui/src/motion/dot-numerals/examples/default.tsx` (a build queue card)
- **Live QA page:** http://localhost:3100/components/dot-numerals
- **Category:** Motion · **Style:** Calm

---

## 1. Anatomy

| Part (`data-slot`) | Spec |
|---|---|
| `dot-numerals` | Inline flex row. Takes its colour from the text colour (`currentColor`). |
| `dot-numerals-label` | sr-only text with the real value. `aria-live` is `off` by default. |
| `dot-numerals-char` | One character: a 5 × 7 grid for digits, `%` and `$`; narrower for `. , : - + /` and space. `aria-hidden`. |
| `dot-numerals-dot` | A round dot. `data-state="on"` or `"off"`. Unlit dots show at 15% (`ghost`, default) or not at all. |

Sizes: `sm` 3px dots, `md` 4px, `lg` 6px, with gaps to match. Characters with no glyph show as a blank, three dots wide.

## 2. Motion

Each dot has a CSS transition on `opacity` and `scale` (off is 0.6), 200ms `ease-standard`. The delay is `(column + row) × stagger` (default 14ms), so a change runs across the glyph from the top left. Dots stay mounted: a new value mid-flip retargets each dot from where it is. No frame loop. Reduced motion removes the transitions.

## 3. No layout shift

Every digit cell has the same width. Characters are keyed by their place from the right, so the ones digit is always the same node. Set `minChars` to the longest value you expect: shorter values are padded on the left with blank cells and the width never changes.

## 4. Accessibility

Screen readers get the formatted text, never the dots. Use `aria-live="polite"` only for numbers people wait on. `forced-colors` draws the dots in `CanvasText`.

## 5. API

```tsx
<DotNumerals
  value={1284}             // number, or a string such as "12:45"
  format={{ style: "percent" }} locale="en-US"
  minChars={5}
  size="md"                // "sm" | "md" | "lg"
  ghost stagger={14}
  aria-live="off"
/>
```

## 6. Open items

- No letters (so no compact notation such as "1.2K").
