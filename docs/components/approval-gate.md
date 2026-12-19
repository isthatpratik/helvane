# Approval Gate: design and motion spec

A card where an agent asks your permission before it acts. You see what it wants to do, why, and exactly what will happen. You reject with a click, or approve by holding the button. Then the card shows the run, step by step, and ends as a receipt.

- **Code:** `packages/ui/src/ai/approval-gate/approval-gate.tsx` (one file)
- **Demo data:** `packages/ui/src/ai/approval-gate/examples/default.tsx`
- **Live page:** `pnpm dev`, then http://localhost:3100/components/approval-gate
- **Category:** AI patterns · **Style:** Calm

---

## 1. The flow

| State (`data-state`) | What you see |
|---|---|
| `pending` | The request: eyebrow, title, reason, summary well (figure, rows, diff). Reject and "Hold to approve". |
| `running` | The body and buttons blur. A halftone accent glow rises from the bottom edge. A spinner and the current named step sit over the blur ("Issuing the refund…", "Step 2 of 3"). |
| `approved` | The receipt. Same layout: the title and reason change to the result, the figure takes the success tone, the footer says how long the run took and offers Undo and View log. |
| `rejected` | The request stays readable but dims. The footer says "Nothing ran" and offers "Review again". |
| `error` | The body stays blurred. The error message replaces the step line. Back and Retry. |

The layout is the same in every state, so the card does not change height between states (the receipt can differ only if `result.details` has a different number of rows).

---

## 2. Anatomy

```
┌────────────────────────────────────────────────┐ card: rounded-overlay (20), padding 8
│  ⛨ LEDGER NEEDS APPROVAL                       │ eyebrow: icon + label-mono
│  Refund order #4821                            │ title: title-3
│  Ana was charged twice for the same order…     │ reason: body-6, fg-muted
│ ┌────────────────────────────────────────────┐ │ summary well: rounded-container (12)
│ │ Refund amount                              │ │
│ │ $1,240.00                                  │ │ highlight: display-3, tabular-nums
│ │ Customer                         Ana Ruiz  │ │ details: <dl>, no dividers
│ │ Order                               #4821  │ │
│ │ ┌────────────────────────────────────────┐ │ │ preview (optional): rounded-control (8)
│ │ │ db/migrations/0042.sql  + − diff lines │ │ │
│ │ └────────────────────────────────────────┘ │ │
│ └────────────────────────────────────────────┘ │
│ [      Reject      ] [ ✓ Hold to refund      ] │ footer: h-40 (44 on touch), rounded-container
└────────────────────────────────────────────────┘
```

| Part (`data-slot`) | Spec |
|---|---|
| `approval-gate` | `<section>` labelled by the title. `bg-surface`, 1px `border`, `rounded-overlay`, padding 8px, so the 12px well and buttons are concentric. `data-state` is the status. `aria-busy` while running. |
| `approval-gate-glow` | Decorative, behind the content. Accent halftone dots (6px cell) over a soft accent wash, masked to fade upward. Hidden under reduced motion. |
| `approval-gate-body` | Header and summary. Blurred and `inert` while running or after an error. |
| `approval-gate-header` | Eyebrow (icon + word per state), `approval-gate-title` (focusable with `tabIndex=-1`), `approval-gate-reason`. |
| `approval-gate-summary` | `bg-surface-raised`, `rounded-container`. Holds `approval-gate-highlight`, `approval-gate-details` (`approval-gate-detail` rows) and `approval-gate-preview`. Shown only when one of them has content. |
| `approval-gate-preview` | Diff or command in mono. `approval-gate-line` has `data-kind` = `add`, `remove`, `context` or `command`. Markers `+`, `−`, `$` carry the meaning; screen readers hear "Added:", "Removed:", "Command:". |
| `approval-gate-run` | Spinner (`approval-gate-spinner`, drawn by hand) and the step label, or the error icon and message. `data-state` = `running` or `error`. |
| `approval-gate-footer` | Per state: `approval-gate-reject` + `approval-gate-approve` (with `approval-gate-fill`), or `approval-gate-undo` + `approval-gate-log`, or `approval-gate-reconsider`, or `approval-gate-back` + `approval-gate-retry`. |

Colour is never the only signal: every state has a word in the eyebrow and an icon, and diff lines have markers.

---

## 3. Motion

| Motion | Value |
|---|---|
| Hold fill | `scaleX` 0 to 1 over `holdDuration` (default 700ms, minimum 400), **linear**: it is a timer. Early release retracts it in 200ms on `ease-standard`. A too-short tap changes the label to "Keep holding" for 1.6s. |
| Press | Buttons scale to 0.97 (150ms). |
| Blur | Body and footer go to `blur(6px)` and lower opacity over 300ms on `ease-standard`. `filter` animates on purpose: the blur is the "working" signal, it runs once per decision, and reduced motion cuts it. |
| Glow | Rises from `translateY(100%)` to `25%` with opacity 0 to 1 over 500ms. While running, the dots breathe with a slow opacity pulse (2.4s, ends where it began). On success the glow keeps rising to `-33%` and fades out over 500ms as the receipt lands. On other exits it drops away in 200ms. |
| Step line | Fades in on each step (200ms). The run overlay appears after 100ms and leaves in 150ms. |
| Text swaps | Eyebrow, title, reason and footer fade in on mount with `@starting-style` (200ms). |
| Figure | Colour moves to the success tone over 300ms. |

All are CSS transitions, so a new decision interrupts them mid-way. Under reduced motion every state change is a cut, the glow is hidden and the spinner stands still. The blur stays as a still state. A `setTimeout` decides when the hold is complete, not `transitionend`, so the hold still works without transitions.

---

## 4. Accessibility

| Need | How |
|---|---|
| Name | `<section aria-labelledby>` points to the title. |
| Pointer | Press and hold Approve. Releasing, leaving the button or a cancelled pointer stops the hold. The context menu is blocked on long press. |
| Keyboard | Hold Space or Enter on Approve. The native click is cancelled on keydown and keyup, so a quick press never approves. |
| Screen readers | A click with no pointer or key press behind it (`event.detail === 0`) arms the button: the label becomes "Confirm: refund". A second activation approves. Blur disarms it. The instructions sit in a screen-reader-only description next to the button, linked with `aria-describedby`. |
| Click mode | `confirmMode="click"` makes Approve a normal button, for low-risk actions. |
| Focus | Every decision swaps the footer. If focus was in the card, it moves to the new footer's first button, or to the title while running. Running and error bodies are `inert`. Focus ring: `ring-2 ring-ring`, offset 2px. |
| Announcements | A polite `role="status"` region announces what the user caused: the decision ("Approved. Checking the original charge"), the end of the run ("Done: Refund sent" or "Run failed: …"), "Rejected: … Nothing ran." and "Back to review". Each step is not announced, to keep it quiet. |

---

## 5. API

```tsx
<ApprovalGate
  agentName="Ledger"                         // default "Agent"
  title="Refund order #4821"
  reason="Ana was charged twice…"
  highlight={{ label: "Refund amount", value: "$1,240.00" }}
  details={[{ label: "Customer", value: "Ana Ruiz" }, { label: "Order", value: "#4821", mono: true }]}
  preview={{ label: "Shell", lines: [{ kind: "command", text: "…" }] }}
  steps={["Checking the original charge", "Issuing the refund", "Emailing the receipt"]}
  run={async ({ step, signal }) => { await check(); step(1); await refund(); step(2); await email(); }}
  result={{ title: "Refund sent", description: "…", highlightLabel: "Refunded" }}
  onUndo={rollBack} undoLabel="Roll back"   // optional
  logHref="/runs/812"                       // optional
  confirmMode="hold"                        // or "click"
  holdDuration={700}                        // ms, minimum 400
  approveLabel="Refund"                     // the button reads "Hold to refund"
  rejectLabel="Reject"
  defaultStatus="pending"                   // uncontrolled…
  status={status} step={1} errorMessage="…" // …or controlled
  onStatusChange={(s) => setStatus(s)}
/>
```

- `run` resolves to show the receipt (it may return an `ApprovalResult` that overrides `result`) and throws to show the error. Without `run`, approval goes straight to the receipt.
- The receipt's "Finished in" time is measured from approval to the end of `run`, unless `result.duration` is set.
- Compatible with the earlier API: `title`, `reason`, `preview`, `status`, `defaultStatus`, `onStatusChange`, `holdDuration`, `approveLabel`, `rejectLabel` and `agentName` work as before. `ApprovalStatus` gained `running` and `error`. `approved` is now a receipt card, not a one-line summary.

Every other `<section>` prop is passed through, and `className` is merged with `cn()`.

**Content guidelines:** the title says the action in one line. The reason says why in one or two sentences. Use 2–5 detail rows and 3–8 preview lines. Name steps as what the agent is doing now ("Issuing the refund"), not as a percentage.

---

## 6. Performance

Only `transform`, `opacity` and the one-off `filter` blur animate. The glow is CSS gradients with no canvas and no frame loop. Nothing animates while pending, except the hold fill during a hold. The static running sample on the page keeps the spinner and the glow pulse moving; both are paused under reduced motion.

---

## 7. Not built yet

- A countdown on Undo.
- **Touch screen readers:** VoiceOver on iOS sends a quick tap as a pointer press, so the two-press path does not apply there. Users can use VoiceOver's "double-tap and hold" pass-through gesture. This needs testing on a device.
- **Automated tests** (behaviour, axe, visual baselines) come with M0's test setup.
