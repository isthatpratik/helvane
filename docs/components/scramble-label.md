# Scramble Label: design and motion spec

Text that resolves out of quiet glyphs when its value changes. Characters settle one by one, left to right, so the eye reads the new word as it lands.

- **Code:** `packages/ui/src/motion/scramble-label/scramble-label.tsx` (one file)
- **Demo data:** `packages/ui/src/motion/scramble-label/examples/default.tsx`
- **Live QA page:** `pnpm dev`, then http://localhost:3100/components/scramble-label
- **Category:** Motion · micro · **Style:** Calm

---

## 1. Anatomy

```
 Status
 Buil=*_<        ← scramble-label-text (aria-hidden): settled characters, then glyphs
 Building        ← sr-only copy: what screen readers read, always the real value
```

| Part | Spec |
|---|---|
| **Root** (`data-slot="scramble-label"`) | `inline-block`, Geist Mono, `tabular-nums`, `whitespace-pre`. `data-state` is `idle` or `scrambling`. |
| **Visible text** (`scramble-label-text`) | One text node. The animation writes its `nodeValue`. `aria-hidden`. |
| **Screen reader text** | An `sr-only` span with `value`. It never shows glyphs. |

The font must be monospaced (or have fixed character cells). Each glyph then takes the same width as a letter, so the label never jitters. The default glyphs are ASCII marks (`- _ : = + * / \ < > .`), which every mono font has.

---

## 2. Motion

| Constant | Value | Why |
|---|---|---|
| `duration` (prop) | 700ms | Time until the last character settles. |
| `SCRAMBLE.lead` | 0.3 | The first 30% is all glyphs; the rest settles left to right, evenly spaced. |
| `SCRAMBLE.cycle` | 60ms | A glyph changes every 60ms, not every frame. It flickers calmly instead of buzzing. |

- **Spaces stay spaces** during the scramble, so words keep their shape.
- **Length changes:** the scramble uses the longer of the old and new text. Extra characters settle to nothing at their turn.
- **No React state per frame.** A `requestAnimationFrame` loop writes `nodeValue` only when the glyph tick changes. A `useLayoutEffect` writes the first scrambled frame before paint, so the new value never flashes.
- **Interruption:** a new value while scrambling starts a new scramble from the old value. The loop stops on unmount.

### Triggers
| `trigger` | Plays |
|---|---|
| `change` (default) | Every time `value` changes after the first render. |
| `mount` | On first render, then on every change. |
| `hover` | When a mouse enters the label, or the nearest link, button or `summary` it sits in. Touch never plays it. Changes to `value` swap at once. |
| `inView` | Once, the first time the label is on screen, then on every change. |

### Reduced motion
No scramble: the text swaps at once.

---

In a hidden tab the scramble is skipped and the new text shows at once.

## 3. Accessibility

| Need | How |
|---|---|
| Real text | `sr-only` copy of `value`; the scrambling text is `aria-hidden` |
| Announcements | None by default. Wrap the label in your own live region if a change must be announced |
| Motion | `prefers-reduced-motion: reduce` turns the scramble off |

---

## 4. API

```tsx
<ScrambleLabel
  value="Building"         // string
  trigger="change"         // "change" | "mount" | "hover" | "inView"
  duration={700}           // ms until the last character settles
  glyphs="-_:=+*/\\<>."    // characters to cycle through
  className="title-3"
/>
```

All other `<span>` props pass through to the root.

---

## 5. Not built yet
- A `direction` option (right to left, or from the centre).
- Automated tests.
