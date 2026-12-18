# Copy Chip: design and motion spec

A mono chip for a value people copy: an API key, a command, an ID. The copy icon turns into a check, a quiet "Copied" is announced, and the chip goes back after 1.6 s.

- **Code:** `packages/ui/src/motion/copy-chip/copy-chip.tsx` (one file)
- **Demo data:** `packages/ui/src/motion/copy-chip/examples/default.tsx`
- **Live QA page:** `pnpm dev`, then http://localhost:3100/components/copy-chip (use "Clipboard blocked" to check the fallback)
- **Category:** Motion · micro · **Style:** Calm

---

## 1. Anatomy

```
  ┌────────────────────────────────┐
  │ hv_live_51Qm…G1hJ          [⧉] │   idle
  └────────────────────────────────┘
  ┌────────────────────────────────┐
  │ hv_live_51Qm…G1hJ          [✓] │   copied (1.6 s)
  └────────────────────────────────┘
  ┌────────────────────────────────────────────┐
  │ hv_live_51Qm9vR2xT8kL…  Press ⌘C       [⧉] │   failed (4 s): full value, selected
  └────────────────────────────────────────────┘
```

| Part | Spec |
|---|---|
| **Root** (`copy-chip`) | `inline-flex`, `rounded-control` (8px), 1px `border`, `bg-surface`, Geist Mono. `data-state`: `idle`, `copied` or `failed`. `data-size`: `sm` or `md`. |
| **Value** (`copy-chip-value`) | Truncates at the end if space runs out. `title` holds the full value. |
| **Hint** (`copy-chip-hint`) | Failed state only: "Press ⌘C" (or "Press Ctrl+C" off Apple devices), Caption 5, `fg-subtle`. |
| **Button** (`copy-chip-button`) | `rounded-inner` (4px), 4px inset from the chip edge, so the corners nest (8 = 4 + 4). Hover: `tone-neutral-fill`. Press: 96% scale. Focus: 2px `ring`. |
| **Icons** (`copy-chip-icon`) | Rune Icons `Copy` and `Check`, both mounted in one grid cell. The check uses `accent-fg`. |
| **Status** (`copy-chip-status`) | `role="status"`, `sr-only`, outside the button. |

| Size | Chip | Button | Icon | Text |
|---|---|---|---|---|
| `sm` | 28px | 20px (hit area 36 × 40px) | 14px | 12px |
| `md` | 32px | 24px | 16px | 14px |

**Middle truncation:** `truncate={{ start: 12, end: 4 }}` shows `hv_live_51Qm…G1hJ`. The full value stays in the tooltip, for screen readers (an `sr-only` copy) and on the clipboard.

---

Hit area: the button's `::after` extends it to 40px tall (40 × 40 at `md`, 36 × 40 at `sm`) and 44px tall on touch screens. On the left it stops at the gap, so it never covers the value text. Keep at least 8px between stacked chips.

## 2. Motion

The icon swap is the only motion. Both icons stay mounted.

| Icon | Leaving | Arriving |
|---|---|---|
| Ingredients | opacity → 0, scale → 0.25, blur → 4px | opacity → 1, scale → 1, blur → 0 |
| Duration | 150ms | 200ms |

- Curve: `ease-standard`. Properties: `opacity`, `scale`, `filter` (named, never `all`).
- **Repeat clicks** restart the 1.6 s timer. The button is never disabled, so focus stays and a retry always works.
- **Reduced motion:** opacity only, no scale or blur.

---

## 3. Clipboard failure

`navigator.clipboard.writeText` can be missing (no HTTPS) or refused. Then the chip:

1. shows the whole value (not the shortened one),
2. selects it, so a manual ⌘C or Ctrl+C copies all of it,
3. shows "Press ⌘C" and announces "Copy failed. Press ⌘C to copy.",
4. goes back to idle after 4 s.

---

## 4. Accessibility

| Need | How |
|---|---|
| Button name | `aria-label="Copy {label}"`, e.g. "Copy production API key" |
| Feedback | A `role="status"` region outside the button, cleared when the chip goes back to idle |
| Repeats | VoiceOver skips a repeat of the same words, so a repeat gets a no-break space added |
| Not colour alone | The icon changes shape (copy → check), not only colour |
| Focus | `focus-visible:ring-2 ring-ring` on the button |

---

## 5. API

```tsx
<CopyChip
  value="hv_live_51Qm9vR2xT8kLp0aZ3cY7nW4bD6fG1hJ"
  label="production API key"          // button: "Copy production API key"
  truncate={{ start: 12, end: 4 }}    // optional middle truncation
  size="md"                           // "sm" | "md"
  onCopy={(value) => track("key_copied")}
  onCopyError={(error) => report(error)}
/>
```

---

## 6. Not built yet
- A masked mode for secrets (show `hv_live_••••G1hJ` until revealed).
- Automated tests.
