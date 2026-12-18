# CTA Band: design spec

The closing call to action of a page: a two-tone headline, one primary and one secondary action and a short reassurance line, on a hairline grid or a dot field.

- **Code:** `packages/ui/src/blocks/cta-band/cta-band.tsx` (server component, no client JavaScript)
- **Demo data:** `packages/ui/src/blocks/cta-band/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/cta-band
- **Category:** Blocks · **Style:** Calm

---

## 1. Anatomy

| Part (`data-slot`) | Spec |
|---|---|
| `cta-band` | `<section>` with a full hairline border and square corners, a size container. `data-pattern` is `grid` or `dots`. |
| `cta-band-pattern` | `bg-grid` or `bg-dots` under a mask. Centred: clear behind the copy, full at the edges. Start-aligned: clear on the left, full on the right. |
| `cta-band-bracket` | Four 8px corner brackets in `border-strong`, 12px in from the frame. |
| `cta-band-eyebrow` | `label-mono` with a 6px accent dot: the only accent on the block. |
| `cta-band-title` | `display-3`, `display-2` at `@2xl`, `display-1` at `@5xl`. Max width 768px. The second line is `fg-muted`. |
| `cta-band-description` | `body-5`, `fg-muted`, max width 512px. |
| `cta-band-primary` | Real `<a>`. Inverted ink fill, 40px high (44px on touch), `rounded-control`. |
| `cta-band-secondary` | Real `<a>`. Ghost: `border-strong` on `bg`, hover `surface-raised`. |
| `cta-band-note` | `caption-5`, `fg-subtle`. |

## 2. Motion

Buttons change colour over 200ms (`ease-standard`) and press to 96%. An icon in a button moves 2px right on hover. Nothing moves on load. `motion-reduce` removes the transitions.

## 3. Accessibility

- One `h2` holds both headline lines, so it reads as one sentence.
- The pattern and brackets are `aria-hidden` and ignore the pointer.
- Focus ring: 2px `ring`, offset 2px. Tab order is primary, then secondary.

## 4. API

```tsx
<CtaBand
  eyebrow="Start today"
  title="Open your next pull request"
  titleMuted="with a preview on it."
  description="…"
  primaryAction={{ label: "Deploy your first preview", href: "/signup", icon: <ArrowRight size={16} /> }}
  secondaryAction={{ label: "Talk to an engineer", href: "/contact" }}
  note="Free for one repository. No card needed."
  pattern="grid"                 // or "dots"
  align="center"                 // or "start"
/>
```

## 5. Performance

Server component. The pattern is two CSS gradients and one mask.

## 6. Not built yet

- A slot for a small form (for example an email field) in place of the actions.
