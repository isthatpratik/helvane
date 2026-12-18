# Plan Matrix: design spec

A pricing comparison: plan cards as columns, then a feature table with a sticky plan header. On narrow screens the plans stack and each card lists its own features.

- **Code:** `packages/ui/src/blocks/plan-matrix/plan-matrix.tsx` (client component)
- **Demo data:** `packages/ui/src/blocks/plan-matrix/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/plan-matrix
- **Category:** Blocks · **Style:** Calm

---

## 1. Anatomy

```
Compare plans                         [Monthly|Yearly Save 21%]  (○ Only show differences)
                ┌ Hobby ──────┐ ┌ Pro ─ RECOMMENDED ┐ ┌ Scale ──────┐
                │ $0 forever  │ │ $19 per seat/month│ │ Custom      │
                │ description │ │ description       │ │ description │
                │ [Start…]    │ │ [■ Start trial ■] │ │ [Talk…]     │
                └─────────────┘ └───────────────────┘ └─────────────┘
                 Hobby $0         RECOMMENDED Pro $19   Scale Custom    ← sticky header
BUILD AND DEPLOY                                                        ← group row
Preview deploys  ✓                ✓                     ✓
Concurrent builds 1               4                     Unlimited
```

| Part (`data-slot`) | Spec |
|---|---|
| `plan-matrix` | `<section>` named by its title, a size container. |
| `plan-matrix-billing` | `<fieldset>` of two native radios in two equal segments. One thumb (`plan-matrix-billing-thumb`: `bg-surface`, `shadow-card`) slides under the checked segment. Thumb radius = track radius (8px) − track padding (2px). Segments are 32px high, 44px on touch. |
| `plan-matrix-differences` | Native checkbox with `role="switch"`. Hides rows where all plans have the same value. |
| `plan-matrix-plan` | Card, `rounded-card`, `bg-surface`, hairline border. The recommended plan gets `border-accent` and a `label-mono` label in `accent-fg`: no badge fill. Its CTA is the inverted ink fill; others are ghost buttons. |
| `plan-matrix-price` | `display-3`, tabular numbers, `Intl.NumberFormat` currency. The unit sits on the price's baseline. A second line (`plan-matrix-billing-note`) says "Billed monthly" or "Billed yearly" for paid plans. It always takes its row, so no card changes height when billing changes. |
| `plan-matrix-table` | Shown at `@3xl` and wider. `table-fixed`, first column 28%. Not inside an overflow box, so `position: sticky` on the header cells sticks to the viewport (`stickyOffset` adds a top offset). |
| `plan-matrix-group` | One `<tbody>` per group with a `scope="colgroup"` header row in `label-mono`. |
| `plan-matrix-cell` | `true` = check, `false`/`null` = dash, string = text. Icons always have sr-only text ("Included", "Not included"). The recommended column has a faint accent tint. |
| `plan-matrix-plan-features` | Under `@3xl`: the same rows as a list inside each plan card. |

## 2. Motion

Colour changes 200ms `ease-standard`. The billing thumb slides with `translate` over 200ms. It is a CSS transition, so a second click mid-way turns it round from where it is, and the radios are never disabled. The switch thumb moves the same way. Buttons press to 96%. Prices swap without animation and without layout shift. `motion-reduce` removes the transitions.

## 3. Accessibility

| Need | How |
|---|---|
| Billing control | Native radios: one tab stop, arrow keys move, `legend` "Billing period". Focus ring on the segment through `has-focus-visible`. |
| Table semantics | `<caption>`-equivalent `aria-labelledby`, `scope="col"`, `scope="row"`, `scope="colgroup"`. |
| Not icon only | Every check and dash has sr-only text. |
| CTAs | Real `<a>` (or `<button>` with `onClick`). Each adds ", Pro plan" in sr-only text so links are unique. |
| Hidden layout | The narrow list and the wide table use `display: none`, so only one is in the accessibility tree. |

## 4. API

```tsx
<PlanMatrix
  plans={plans}                 // Plan[]: 2–4, cheapest first
  groups={groups}               // FeatureGroup[]
  title="Compare plans"
  defaultBilling="monthly"      // or billing + onBillingChange
  yearlyNote="Save 21%"
  defaultDifferencesOnly={false} // or differencesOnly + onDifferencesOnlyChange
  currency="USD"
  locale="en-US"
  stickyOffset={64}             // height of your sticky nav
  recommendedLabel="Recommended"
/>
```

## 5. Not built yet

- A three-state "Limited" cell value with a footnote.
