# Ruled Hero: design spec

A hero section on a hairline grid, framed like a cutting mat: small ticks every cell, a long tick and a mono number every 4th cell.

- **Code:** `packages/ui/src/blocks/ruled-hero/ruled-hero.tsx` (one file, no client JavaScript)
- **Demo data:** `packages/ui/src/blocks/ruled-hero/examples/default.tsx`
- **Live QA page:** `pnpm dev`, then http://localhost:3100/components/ruled-hero
- **Category:** Blocks · **Style:** Calm

---

## 1. Anatomy

```
┌──┬────────────────────────────────────────────────────┬──┐ ← rulers: 20px strips, numbered on top and left
│  │0   ' ' ' 4 ' ' ' 8                                 │  │
├──┼────────────────────────────────────────────────────┼──┤
│ ╷│  • TESSEL · PREVIEW DEPLOYS          ← eyebrow      │ ╷│
│  │  Preview every pull request          ← title (fg)   │  │
│ 4│  before it reaches main.             ← titleMuted   │  │
│  │  Tessel builds a live copy …         ← description  │  │
│  │  [Deploy your first preview →] [Read the docs]      │  │
│ 8│  ┌──────────────────────────────────────────────┐   │  │
│  │  │ product illustration (visual / children)     │   │  │
│  │  └──────────────────────────────────────────────┘   │  │
└──┴────────────────────────────────────────────────────┴──┘
```

| Part (`data-slot`) | Spec |
|---|---|
| `ruled-hero` | `<section>`, a size container (`@container`). Sets `--hv-grid-size` from `cell`. |
| `ruled-hero-frame` | 3 × 3 CSS grid: rulers and corners around the body. Hairline `border-border` top and bottom. Under `@xl` the side rulers are hidden and their columns close, so the copy gets the full width. |
| `ruled-hero-ruler` | Ticks are two repeating gradients (minor `fg-subtle` 4px every cell, major `fg-muted` 9px every 4th cell). Numbers are 9px Geist Mono in `fg-subtle`, one per major tick. The strip clips numbers that do not fit. `aria-hidden`. |
| `ruled-hero-body` | `bg-grid` at `cell` px. Padding is whole cells: 1 × 2 cells narrow, 2 × 3 cells at `@3xl`, so text lines up with the grid. |
| `ruled-hero-eyebrow` | `label-mono`, `fg-muted`, with a 6px accent dot (the only accent on the block). |
| `ruled-hero-title` | `display-2`, then `display-1` at `@3xl`. Weight 400. The second line is `fg-muted`: hierarchy from tone, never bold. Max width 680px. |
| `ruled-hero-description` | `body-5`, `fg-muted`, `text-pretty`, max width 560px. |
| `ruled-hero-primary` | Real `<a>`. Inverted ink fill: `bg-fg text-bg`, 40px high (44px on touch), `rounded-control`. Not the accent. With an icon, the icon side has 2px less padding. |
| `ruled-hero-secondary` | Real `<a>`. Ghost: `border-border-strong` on a solid `bg` fill, so grid lines do not cross the label. Hover `surface-raised`. |
| `ruled-hero-visual` | Slot for product UI. The demo draws a preview-deploys panel with tokens only. |

## 2. Motion

None on the block itself. CTAs change colour over 200ms (`ease-standard`) and press to 96%. A CTA icon moves 2px right on hover. These are CSS transitions, so they reverse mid-way. `motion-reduce` removes them.

## 3. Accessibility

- One `<h1>`: both title lines are inside it, so screen readers read one sentence.
- Rulers and corners are `aria-hidden`. The demo illustration is `aria-hidden` (decorative). Pass a labelled image or live UI if yours carries meaning.
- CTAs are links with a 2px `ring` focus ring on `:focus-visible`, offset 2px.

## 4. API

```tsx
<RuledHero
  eyebrow="Tessel · Preview deploys"
  title="Preview every pull request"
  titleMuted="before it reaches main."
  description="…"
  primaryAction={{ label: "Deploy your first preview", href: "/signup", icon: <ArrowRight size={16} /> }}
  secondaryAction={{ label: "Read the docs", href: "/docs" }}
  visual={<YourProductShot />}   // or children
  cell={32}                      // grid cell in px
  rulers                         // default true
  align="start"                  // or "center"
  visualPlacement="below"        // or "side": next to the copy when the hero is at least 64rem wide
/>
```

## 5. Performance

Server component. Ticks cost no DOM (gradients); numbers are 24 spans per ruler at most.

## 6. Not built yet

- A variant with crop marks instead of full rulers.
