# Match Verdict: design spec

An agent's "I matched A to B" card: the two records, a confidence score, the reasons, and Accept or Review.

- **Code:** `packages/ui/src/ai/match-verdict/match-verdict.tsx` (client component; React, `@helvane/core`, `runeicons-react`)
- **Demo data:** `packages/ui/src/ai/match-verdict/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/match-verdict
- **Category:** AI · **Style:** Calm

---

## 1. Anatomy

```
Match                                         [TALLY]
$4,200.00 from Northwind Labs Ltd
┌ BANK LINE ───────────┐ ⇄ ┌ INVOICE 2041 ────────┐
│ $4,200.00            │   │ $8,400.00            │
│ Ref INV-2041 PART1   │   │ Plan payment 1 of 2  │
└──────────────────────┘   └──────────────────────┘
CONFIDENCE
98% High        ✓ Amount fits the agreed payment plan
||||||||||||||| ✓ Reference names the invoice
──────────────────────────────────────────────────
                          [Review] [Accept match]
```

| Part (`data-slot`) | Spec |
|---|---|
| `match-verdict` | `<section>` labelled by the title. `bg-surface`, 1px `border`, `rounded-card`, 16px padding, a size container. `data-state` = `pending`, `accepted` or `review`. |
| `match-verdict-side` | `bg-surface-raised`, `rounded-control`. `label-mono` label, value in `title-3` tabular, detail in `caption-5`. Side by side from a 24rem container, stacked below. |
| `match-verdict-link` | 28px round badge with a two-way arrow on the seam between the sides. Decorative. |
| `match-verdict-confidence` | Score in `display-2` tabular figures, the word High (90+), Medium (70+) or Low, and a meter of `ticks` (default 24). Filled ticks are ink; the last filled tick is the accent. The level is always given as a number and a word, never by colour alone. |
| `match-verdict-reasons` | List with a check (met) or a dash and "Not met:" for screen readers. |
| `match-verdict-footer` | Hairline, then Review (outlined) and Accept (inverted ink). After a decision the same row shows the outcome and Undo. |

## 2. Motion and layout stability

| Motion | Value |
|---|---|
| Score change | The figure counts to the new value in 500 ms (ease out), written to the DOM, not through React state. The first render shows the final value. An interrupted count continues from the number on screen. |
| Meter | Tick colour changes over 300 ms, staggered 12 ms per tick. |
| Decision | Actions and outcome share one grid cell and cross-fade with opacity and 4px translate: 200 ms in, 150 ms out. The card height does not change. The hidden row is `inert`. |
| Press | Buttons scale to 0.96. |

Reduced motion: no count, no transitions.

## 3. Accessibility

| Need | How |
|---|---|
| Score | Read as "98 percent, High". The meter is `aria-hidden`. |
| Decision | Announced in a polite live region. Focus moves to Undo after a decision and back to Accept after Undo. |
| Touch | Buttons are 44px tall on coarse pointers. |

## 4. API

```tsx
<MatchVerdict
  left={{ label: "Bank line", value: "$4,200.00", detail: "Ref INV-2041 PART1" }}
  right={{ label: "Invoice 2041", value: "$8,400.00", detail: "Plan payment 1 of 2" }}
  confidence={98}
  reasons={[{ id: "amount", text: "Amount fits the agreed payment plan", met: true }]}
  title="Match" description="…" agentName="Tally"
  status / defaultStatus / onStatusChange   // "pending" | "accepted" | "review"
  acceptLabel="Accept match" reviewLabel="Review" ticks={24}
/>
```

## 5. Open items

- The outcome text ("Accepted and posted to the ledger", "Sent to review") is fixed. Add props if other products need other wording.
