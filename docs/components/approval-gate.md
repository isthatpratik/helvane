# Approval Gate: design and motion spec

An inline card where an agent asks your permission before it acts. You see what it wants to do, why, and the exact diff or command. You reject with a click, or approve by holding the button.

- **Code:** `packages/ui/src/ai/approval-gate/approval-gate.tsx` (one file)
- **Demo data:** `packages/ui/src/ai/approval-gate/examples/default.tsx`
- **Live QA page:** `pnpm dev`, then http://localhost:3100/components/approval-gate
- **Category:** AI patterns · **Style:** Calm

---

## 1. Anatomy

```
┌──────────────────────────────────────────────────────────┐
│ ⛨ TALLY NEEDS APPROVAL                                   │ ← eyebrow     label-mono, fg-subtle
│                                                          │   12px
│ Run the invoice totals migration on staging              │ ← title       Title 4
│ Totals are rounded per line today. This stores one…      │ ← reason      Body 6, fg-muted
│ ┌──────────────────────────────────────────────────────┐ │
│ │ db/migrations/0042_invoice_totals.sql                │ │ ← preview label  Caption 5 mono
│ ├──────────────────────────────────────────────────────┤ │
│ │   ALTER TABLE invoices                               │ │ ← context line
│ │ − DROP COLUMN line_rounding,                         │ │ ← removed: − marker + danger tint
│ │ + ADD COLUMN total_minor bigint …                    │ │ ← added:   + marker + success tint
│ └──────────────────────────────────────────────────────┘ │
│ Hold to approve                    [ Reject ] [✓ Approve]│ ← actions     h 32
└──────────────────────────────────────────────────────────┘   card: max 480, padding 16

Resolved:
┌──────────────────────────────────────────────────────────┐
│ [✓] Approved  Run the invoice totals migration on staging│ ← one quiet line
└──────────────────────────────────────────────────────────┘
```

| Part (`data-slot`) | Spec |
|---|---|
| `approval-gate` | `<section>` labelled by the title. `bg-surface`, 1px `border`, `rounded-card` (16px), no shadow. `data-state` = `pending`, `approved` or `rejected`. |
| `approval-gate-header` | 14px shield icon in `tone-accent-fg` + "{agentName} needs approval" in `label-mono`. |
| `approval-gate-title` | Title 4, `fg`. |
| `approval-gate-reason` | Body 6, `fg-muted`, `text-pretty`. |
| `approval-gate-preview` | `<figure>` in `bg-surface-raised`, `rounded-control` (8px, smaller than the 16px card it sits in). Optional mono caption with a hairline under it. Long lines scroll sideways. |
| `approval-gate-line` | Caption 5 mono. `data-kind` = `add`, `remove`, `context` or `command`. Markers `+`, `−`, `$` sit in a fixed gutter. Added and removed lines get a tone tint. Screen readers hear "Added:", "Removed:" or "Command:". |
| `approval-gate-hint` | Caption 5, `fg-subtle`. Turns `fg` for 1.6 s after a tap that was too short. |
| `approval-gate-reject` | 32px button, `rounded-control`, `border-strong`. Normal click. |
| `approval-gate-approve` | 32px button (44px on touch), the inverted ink fill (`bg-fg text-bg`). The hold timer is a light wash with a 2px accent rule along the bottom. `data-state` = `idle`, `holding` or `armed`. |
| `approval-gate-fill` | Inside Approve: a `bg-surface/35` layer that grows from the left with `scaleX`. |
| `approval-gate-summary` | Resolved line: 20px tone tile with a check or cross, a status word, and the title (truncated). Focusable with `tabIndex=-1`. |

Colour is never the only signal: diff lines have markers, and the resolved state has an icon and a word.

---

## 2. Motion

All values live in the `HOLD`, `ROW` and `ROW_BODY` constants.

| Motion | Value |
|---|---|
| Hold fill | `scaleX` 0 → 1 over `holdDuration` (default 700 ms, minimum 400), **linear**: it is a timer. |
| Early release | The fill retracts in 200 ms on `ease-standard`. Fast, because the system is responding. |
| Press | Both buttons scale to 0.96 while pressed (150 ms). |
| Pending → resolved | The pending body and the summary are both mounted, each in its own grid row. A decision collapses one row and opens the other: `grid-template-rows` 1fr ↔ 0fr over 300 ms on `ease-standard`. This height change is animated on purpose, so the card and everything below it do not jump in one step. The body that leaves fades and rises 4px in 150 ms; the one that arrives fades in over 200 ms after a 100 ms delay. Both are CSS transitions, so a reset or a second decision reverses them mid-way. The hidden row is `inert`. |

A `setTimeout` decides when the hold is complete, not `transitionend`. So the hold still works when reduced motion removes transitions. Under reduced motion (`motion-reduce:transition-none`), the swap happens in one step. The hold fill still runs, because it shows time, not movement.

---

## 3. Accessibility

| Need | How |
|---|---|
| Name | `<section aria-labelledby>` points to the title. |
| Pointer | Press and hold Approve. Releasing, leaving the button or a cancelled pointer stops the hold. The context menu is blocked on long press. |
| Keyboard | Hold Space or Enter on Approve. The native click is cancelled on keydown and keyup, so a quick press never approves. Releasing early cancels and shows the hint. |
| Screen readers | A click with no pointer or key press behind it (`event.detail === 0`) arms the button: the label becomes "Confirm: approve" and the hint reads "Press again to confirm". A second activation approves. Blur disarms it. |
| Instructions | Approve has `aria-describedby` on the hint, which includes a screen-reader-only sentence about the hold and the two-press path. |
| Focus | When a decision makes the buttons inert, focus moves to the resolved summary, so it is not lost. Focus ring: `ring-2 ring-ring`, offset 2px. |
| Announcements | A `role="status"` region says "Approved: …" or "Rejected: …". Only user decisions are announced. |

---

## 4. API

```tsx
<ApprovalGate
  title="Run the invoice totals migration on staging"
  reason="Totals are rounded per line today…"
  preview={{ label: "db/migrations/0042.sql", lines: [{ kind: "add", text: "…" }] }}
  agentName="Tally"            // default "Agent"
  holdDuration={700}           // ms, minimum 400
  approveLabel="Approve"       // also sets the hint: "Hold to approve"
  rejectLabel="Reject"
  defaultStatus="pending"      // uncontrolled…
  status={status}              // …or controlled
  onStatusChange={(s) => setStatus(s)}
/>
```

Every other `<section>` prop is passed through, and `className` is merged with `cn()`.

**Content guidelines:** the title says the action in one line. The reason says why in one or two sentences. Keep the preview to 3–8 lines.

---

## 5. Not built yet

- **Undo** on the resolved line, with a short timer.
- **Touch screen readers:** VoiceOver on iOS sends a quick tap as a pointer press, so the two-press path does not apply there. Users can use VoiceOver's "double-tap and hold" pass-through gesture. This needs testing on a device.
- **Automated tests** (behaviour, axe, visual baselines) come with M0's test setup.
