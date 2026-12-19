# Action Deck: design spec

A plus button that turns into a close button. It blurs and dims the region it sits in and lays a row of large action tiles under itself.

- **Code:** `packages/ui/src/ai/action-deck/action-deck.tsx` (client component, no motion library)
- **Demo:** `packages/ui/src/ai/action-deck/examples/default.tsx` (an invoicing dashboard with the deck scoped to it)
- **Live page:** http://localhost:3100/components/action-deck
- **Category:** AI patterns · **Style:** Calm

---

## 1. Anatomy

```
(+) [Search customers  ⌘K]          MO AK JS     ← the region; the trigger lives inside it
                     │ press
                     ▼
(×)                                               ← same button: icon turns 45°, fill inverts
┌──────────┐┌──────────┐┌──────────┐┌──────────┐
│ ➤      C ││ ▢      P ││ ▢      N ││ ▢      A │  ← icon, optional shortcut
│          ││          ││          ││          │
│ Chase    ││ Offer a  ││ New      ││ Ask the  │  ← label (title-4), optional description
│ overdue  ││ plan     ││ invoice  ││ agent    │
└──────────┘└──────────┘└──────────┘└──────────┘
   … the rest of the region, blurred and dimmed …
```

| Part (`data-slot`) | Spec |
|---|---|
| `action-deck` | Wrapper around the region. `relative` and a size container (`@container/deck`). Not a stacking context, so the trigger can rise above the overlay. `data-state` open or closed. |
| `action-deck-trigger` | `<ActionDeckTrigger />`. 32px round button (44px on coarse pointers). Closed: `surface` with a `border`. Open: inverted ink (`bg-fg text-bg`) and `z-30`. |
| `action-deck-trigger-icon` | One `Plus` icon. It turns 45° to read as a close mark. |
| `action-deck-dialog` | Non-modal `<dialog>` that fills the wrapper (`absolute inset-0`, inherits the radius). `data-state` follows what is on screen. |
| `action-deck-backdrop` | `bg-bg/60` and `backdrop-blur-md`. A click on it closes the deck. |
| `action-deck-tiles` | Grid under the trigger: 2 columns, 4 from the `md` container width, `max-w-xl`. Its top is the trigger's bottom plus `offset` (default 12px), measured once per open. |
| `action-deck-item` | Wrapper that carries the entrance motion. |
| `action-deck-tile` | `<button>`. `rounded-card`, `surface-raised` with a `border`. Square from `md`, 4:3 below. Hover and focus lift it to `surface` with `border-strong` and `shadow-float`. |
| `action-deck-tile-icon` / `-shortcut` / `-label` / `-description` | Icon top left (`fg-muted`, `fg` on hover). Shortcut as a `kbd` top right. Label and a description with room for two lines, so labels line up across tiles. |

## 2. Motion

| Move | Value |
|---|---|
| Trigger icon | `rotate` 0° to 45°, 200ms `ease-standard` |
| Trigger fill | colour change 300ms; press scales to 0.96 |
| Backdrop | opacity in 200ms, out 150ms. The blur radius never animates. |
| Tiles in | opacity, `translate-y` −8px to 0 and `scale` 0.96 to 1, 250ms, 50ms apart, from the top left (toward the trigger) |
| Tiles out | the same values back, 150ms, all together |
| Tile hover | lift 2px; background, border and shadow 300ms |

- Two pieces of state: `open` drives the trigger, `shown` drives the overlay. Opening calls `show()`, flushes styles, then sets `shown`, so the CSS transitions run from the closed values. Closing clears `shown` and calls `close()` after 180ms. Reopening during the exit cancels the close.
- While the overlay leaves, it takes no pointer input, so a fast second press reaches the trigger.
- Reduced motion: fade only. No translate, no scale, no stagger.

## 3. Accessibility

| Need | How |
|---|---|
| Semantics | Non-modal `<dialog>` named by a hidden `h2` (the `label` prop). The trigger has `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`. |
| Why not `showModal()` or a popover | Both use the top layer. They would cover the whole viewport and sit above the trigger, and this deck is scoped to its region with the same button closing it. So the component handles focus and Escape itself. |
| Focus | On open, focus moves to the first tile (or the last one used). Tab moves between the trigger and the tiles and does not leave the deck. On close from inside the deck, focus returns to the trigger. |
| Keyboard | Arrow keys move between tiles (Up and Down move by one row), Home and End jump to the ends. Escape closes. A tile's `shortcut` key picks it (`aria-keyshortcuts`). |
| Pointer | A click on the backdrop or outside the region closes the deck. |
| Contrast | Labels are `fg` on `surface-raised` or `surface`. The focus ring is the accent ring. |
| Known gap | A screen reader's browse mode can still reach the blurred content behind the deck, because a non-modal dialog does not make the page inert and the trigger must stay usable. |

## 4. Performance

- `backdrop-filter` is the one effect that is not transform or opacity. It covers only the region, its radius is fixed, and only the layer's opacity animates. Where it is not supported, the dim fill alone separates the tiles from the page.
- No frame loop and no animation library. One `getBoundingClientRect` pair per open, written to a CSS variable.

## 5. API

```tsx
<ActionDeck
  actions={[
    { id: "chase", label: "Chase overdue", description: "7 invoices, $12,940", shortcut: "C",
      icon: <Send size={16} />, onSelect: () => … },
    …
  ]}
  label="Quick actions"      // dialog name and trigger label
  closeOnSelect              // default true
  offset={12}                // px between trigger and tiles
  defaultOpen={false}        // or open + onOpenChange
  className="rounded-overlay border border-border bg-bg"
>
  <header>
    <ActionDeckTrigger />    // anywhere inside; no transform, opacity or z-index on its ancestors
    …
  </header>
  …
</ActionDeck>
```

## 6. Notes

- The trigger rises above the overlay with `z-index`. Its ancestors inside the deck must not create a stacking context (no `transform`, `opacity` below 1, `filter` or `z-index`).
- The region needs room for the tiles under the trigger: about 160px on narrow screens per row of two tiles.
