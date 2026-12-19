# Source Chips: design spec

Citation chips for an answer, in one card. Each chip previews its source in one area below the row: the site, the date, the title, and the passage the answer used, with the cited words marked.

- **Code:** `packages/ui/src/ai/source-chips/source-chips.tsx` (client component; React, `@helvane/core`, `runeicons-react`)
- **Demo data:** `packages/ui/src/ai/source-chips/examples/default.tsx`
- **Live page:** http://localhost:3100/components/source-chips
- **Category:** AI · **Style:** Calm

---

## 1. Anatomy

```
┌──────────────────────────────────────────────────────────────┐
│ Sources                                             4 CITED  │
│ [1 iso.org] [2 docs.stripe.com] [3 github.com] [4 handbook…] │
├──────────────────────────────────────────────────────────────┤
│ [3] github.com  Dec 16, 2026                         PINNED  │
│ src/billing/totals.ts ↗                                      │
│ │ invoiceTotal() ▒rounds each line and then adds the lines▒. │
│ │ Three lines that each round down lose one yen…             │
└──────────────────────────────────────────────────────────────┘
```

| Part (`data-slot`) | Spec |
|---|---|
| `source-chips` | `<section>` named by the heading. `rounded-card`, 1px `border`, `bg-surface`, like Change Feed. `data-state`: `idle`, `previewing`, `pinned`. |
| `source-chips-header` | 44px row: `title-4` label and a `label-mono` count ("4 cited"). |
| `source-chips-chip` | `<button>`, 28px (44px on touch), `rounded-control`, 4px left padding so the 20px mark (`rounded-inner`) nests concentrically. Shows the domain (`caption-4`, truncates at 144px, full title in `title`). |
| `source-chips-mark` | The citation number in mono on a 20px tile. Quiet when idle, full text colour while previewed, ink fill (`bg-fg text-bg`) when pinned. |
| `source-chips-panel` | `bg-surface-raised`, one hairline above it. The hint and every preview share one grid cell. |
| `source-chips-preview` | Meta row (mark, domain, `<time>` in mono, "Pinned" label), the title as a link that opens in a new tab, and the passage. |
| `source-chips-quote` | `<blockquote>` with a 1px `border-strong` rule on the left, `body-6`, `fg-muted`. |
| `source-chips-cite` | `<mark>` around `cite` inside `snippet`: `tone-accent-fill`, text in `fg`. The only use of the accent. |

Mono is used only for data: the numbers and the date.

## 2. Behaviour

- Hover (mouse) or focus a chip to preview its source. Click or tap to pin it; click again to unpin.
- Moving the pointer from a chip into the preview keeps it open, so you can reach the link.
- The chips are one tab stop (roving `tabindex`). Arrow Left/Right, Home and End move between chips. Escape clears the preview and unpins. Tab moves on to the link in the preview.
- The default example adds inline markers in the answer text. A marker and its chip share one pinned state through the controlled API (`activeId` and `onActiveChange`).

The preview is an inline disclosure, not a floating popover: it cannot be clipped on a narrow screen, and it works with touch.

## 3. Motion and layout stability

Every preview is mounted in one grid cell, so the area is always as tall as the tallest preview. Changing the source cross-fades with opacity and a 4px translate (200 ms in, 150 ms out). The "Pinned" label is always rendered and only fades. Nothing below the component moves. Chips and marks change colour in 150 ms. Chips scale to 0.97 while pressed. All of it is off with reduced motion.

## 4. Accessibility

- Chips are `<button aria-pressed>` with `aria-controls` on the panel and a full label ("Source 3: src/billing/totals.ts, github.com").
- Pinned is shown by the ink mark, the "Pinned" label and `aria-pressed`, not by colour alone.
- Hidden previews are `inert` and `aria-hidden`.
- Focus ring: `ring-2 ring-ring` with an offset on the surface.

## 5. API

```tsx
<SourceChips
  sources={[{ id, title, url, domain?, snippet?, cite?, date?, dateTime? }]}
  activeId / defaultActiveId / onActiveChange   // the pinned source, or null
  label="Sources"
/>
```

`cite` must be an exact substring of `snippet`. If it is not found, nothing is marked. `date` is display text, so the server and the browser render the same string.

## 6. Performance

DOM only, no effects, no network requests. State changes only on hover, focus and click.

## 7. Open items

- No favicon images: the mark is the citation number, so the component needs no network request.
