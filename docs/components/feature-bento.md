# Feature Bento: design spec

A ruled grid of feature cells in mixed widths. The cells share hairlines, like a table. There are no floating cards and no shadows.

- **Code:** `packages/ui/src/blocks/feature-bento/feature-bento.tsx` (server component, no client JavaScript)
- **Demo data:** `packages/ui/src/blocks/feature-bento/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/feature-bento
- **Category:** Blocks · **Style:** Calm

---

## 1. Anatomy

| Part (`data-slot`) | Spec |
|---|---|
| `feature-bento` | `<section>`, a size container. |
| `feature-bento-header` | Optional. Eyebrow with a 6px accent dot, a two-tone `display-3` headline (`display-2` at `@3xl`, max width 672px) and a `body-5` description. Headline and description sit side by side at `@4xl`. |
| `feature-bento-frame` | The frame has `overflow-hidden` and the outer hairline. Cells draw only their right and bottom edge and the grid hangs 1px out of the frame (`-mr-px -mb-px`), so no line is doubled and a short row still closes. Square corners, to match Ruled Hero. |
| `feature-bento-grid` | `<ul>`. One column, two at `@2xl`, six at `@5xl`. |
| `feature-bento-cell` | `span`: `third` (2 of 6), `half` (3), `two-thirds` (4), `full` (6). At two columns, `two-thirds` and `full` take both. Padding 24px, 32px at `@3xl`. |
| `feature-bento-cell-eyebrow` | `label-mono`, `fg-subtle`. A running number (`01`), a 12px rule and the label. |
| `feature-bento-cell-title` | `title-3`, balanced. `feature-bento-cell-description` is `body-6`, `fg-muted`, max width 448px. |
| `feature-bento-cell-visual` | Slot at the bottom of the cell (`mt-auto`), so visuals in one row share a baseline. The demo draws branch rows, a tick meter, dot tiles, a comment and capsule bars with tokens only. Only the tick meter uses the accent. |

## 2. Motion

A cell with `href` changes its background to `surface` over 200ms (`ease-standard`) on hover, and its arrow moves 2px up and right. Nothing moves on load. `motion-reduce` removes the transitions.

## 3. Accessibility

- With `href`, the title is the link and its `::after` covers the cell, so the cell is one target with one name. The focus ring is drawn inside the cell.
- The arrow and the demo visuals are `aria-hidden`. Give a visual a text alternative if it carries meaning.
- Headings: `h2` for the block, `h3` for each cell.

## 4. API

```tsx
<FeatureBento
  eyebrow="What you get"
  title="Review the product,"
  titleMuted="not the diff."
  description="…"
  numbered                       // default true
  features={[
    { id: "previews", eyebrow: "Previews", title: "A live URL for every branch",
      description: "…", visual: <BranchRows />, span: "two-thirds", href: "/previews" },
  ]}
/>
```

## 5. Performance

Server component. No effects, no listeners.

## 6. Not built yet

- A cell variant with the visual beside the copy, for `full` cells.
