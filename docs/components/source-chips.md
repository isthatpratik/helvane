# Source Chips: design spec

Citation chips for an answer. Each chip previews its source in one panel below the row.

- **Code:** `packages/ui/src/ai/source-chips/source-chips.tsx` (client component; React, `@helvane/core`, `runeicons-react`)
- **Demo data:** `packages/ui/src/ai/source-chips/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/source-chips
- **Category:** AI · **Style:** Calm

---

## 1. Anatomy

```
SOURCES  [1 ISO 4217 currency codes…] [2 Zero-decimal currencies]
         [3 src/billing/totals.ts]    [4 RFC 0042: Round once…]
┌──────────────────────────────────────────────────────────────┐
│ [G] src/billing/totals.ts ↗                                   │
│     github.com                                                │
│     invoiceTotal() rounds each line and then adds the lines…  │
└──────────────────────────────────────────────────────────────┘
```

| Part (`data-slot`) | Spec |
|---|---|
| `source-chips` | `role="group"` named by `label`. |
| `source-chips-chip` | `<button>`, 28px (44px on touch), `rounded-control`, a mono number tile (`rounded-inner`) and the title (truncates at 160px). `aria-pressed` when pinned: ink border and ink number tile. |
| `source-chips-panel` | `bg-surface`, 1px `border`, `rounded-container`. Holds a hint and one preview per source, all in the same grid cell. |
| `source-chips-preview` | Letter tile (first letter of the domain), the title as a link that opens in a new tab, the domain in mono, and up to three lines of `snippet`. |

## 2. Behaviour

- Hover (mouse) or focus a chip to preview its source. Click or tap to pin it; click again to unpin.
- Moving the pointer from a chip into the panel keeps the preview, so you can reach the link.
- Arrow Left/Right, Home and End move between chips. Tab moves from the chips to the link in the panel.

The preview is an inline disclosure, not a floating popover: it cannot be clipped on a narrow screen and it works with touch.

## 3. Motion and layout stability

Every preview is mounted in one grid cell, so the panel is always as tall as the tallest preview. Changing the source cross-fades with opacity and a 4px translate (200 ms in, 150 ms out). Nothing below the component moves. Hidden previews are `inert`. Chips scale to 0.96 while pressed.

## 4. API

```tsx
<SourceChips
  sources={[{ id, title, url, domain?, snippet? }]}
  activeId / defaultActiveId / onActiveChange   // the pinned source, or null
  label="Sources"
/>
```

## 5. Open items

- No favicon images: the tile is a letter, so the component needs no network request.
