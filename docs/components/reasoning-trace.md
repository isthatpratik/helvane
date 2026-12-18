# Reasoning Trace: design and motion spec

A vertical rail of reasoning steps for an agent that streams its thinking. Steps appear as they arrive. When the agent finishes, the trace can collapse to one line: "Thought for 9 s · 5 steps".

- **Code:** `packages/ui/src/ai/reasoning-trace/reasoning-trace.tsx` (one file)
- **Demo data:** `packages/ui/src/ai/reasoning-trace/examples/default.tsx` (streams, then collapses)
- **Live QA page:** `pnpm dev`, then http://localhost:3100/components/reasoning-trace
- **Category:** AI patterns · **Style:** Calm

---

## 1. Anatomy

```
⌄ Thinking · step 3                        ← summary   Body 6, h 28
●  Read the bug report                     ← done      filled neutral node, title fg-muted
│  Totals on yen invoices are one unit…    ← detail    Caption 5, fg-subtle
●  Find where totals are rounded
│  invoiceTotal() rounds every line…
◉  Check which currencies are affected     ← active    accent node + ripple, title fg
│  Only currencies with no minor unit…
○  Plan the fix                            ← pending   hollow node, title fg-subtle, no detail
```

| Part (`data-slot`) | Spec |
|---|---|
| `reasoning-trace` | `<section>` named by `label`. No card: it sits in the flow of a chat. Max width 480px. `data-state` = `thinking` or `done`. |
| `reasoning-trace-summary` | `<summary>`, `rounded-control`, 28px tall with a 40px hit area (44px on touch). Scales to 0.96 while pressed. Chevron + "Thinking · step N" (adds "of M" only when pending steps show the total) or "Thought for 9 s · 5 steps". |
| `reasoning-trace-step` | `<li>`, a 12px node column and a text column, 12px gap. `data-state` = `done`, `active` or `pending`. The active step has `aria-current="step"`. |
| `reasoning-trace-node` | 8px circle on the title's centre line. Done: `fg-subtle` fill. Active: `accent` fill with a 1px accent ring that ripples. Pending: `border-strong` outline on `surface`. |
| `reasoning-trace-rail` | 1px line from under a node to the next node. `border-strong` after a done step, `border` otherwise. |
| `reasoning-trace-title` | Body 6. `fg` when active, `fg-muted` when done, `fg-subtle` when pending. |
| `reasoning-trace-detail` | Caption 5, `fg-subtle`, `text-pretty`. Hidden while pending. |

---

## 2. Motion

| Motion | Value |
|---|---|
| New step | Fades in and rises 4px, 300 ms, `EASE_STANDARD`. Steps already present on first render do not animate. |
| State change | Node fill and border, and title colour, change over 300 ms. |
| Active node | The ring scales 0.9 → 1.75 and fades out, every 1.6 s (`animate-breathe-ring`). |
| Chevron | Rotates 90° in 150 ms. |
| Expand and collapse | `::details-content` animates `block-size` 0 ↔ auto (300 ms open, 200 ms close) with `interpolate-size: allow-keywords`. Height animates on purpose, so the answer below the trace moves smoothly when the trace collapses. Browsers without support collapse in one step. |
| Rail | The line under a node draws down (`scaleY` 0 → 1, 300 ms) when the next step arrives. The detail text fades in over 300 ms. |

Reduced motion: steps fade with no movement and the ring is hidden.

---

## 3. Accessibility

| Need | How |
|---|---|
| Disclosure | Native `<details>` and `<summary>`. Enter and Space toggle it. |
| Step state | Each title starts with screen-reader text: "Done:", "In progress:" or "Next:". The node shape also differs (filled, ring, hollow), so colour is not the only signal. |
| Announcements | None. Steps stream by themselves. |
| Focus | `ring-2 ring-ring` on the summary. |

---

## 4. API

```tsx
<ReasoningTrace
  steps={[{ id: "a", title: "Read the bug report", detail: "…" }]}
  activeIndex={2}        // steps before are done, after are pending; leave out when finished
  duration={9}           // seconds, shown once finished
  defaultOpen            // default true, uncontrolled…
  open={open}            // …or controlled
  onOpenChange={setOpen}
  label="Reasoning"      // default
/>
```

A step can set `status` (`done`, `active`, `pending`) directly. It wins over `activeIndex`.

**Content guidelines:** step titles are short verb phrases ("Plan the fix"). Details say what the agent found or decided, in one or two sentences.

---

## 5. Not built yet

- **Live "Thinking for 4 s" timer** in the summary while streaming.
- **Automated tests** come with M0's test setup.
