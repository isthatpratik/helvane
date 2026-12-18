# Index Footer: design spec

A large-type footer: an index of link columns, a band of halftone dots that fades in, a giant light-weight wordmark sitting on the band, and a legal row with a mono status line.

- **Code:** `packages/ui/src/blocks/index-footer/index-footer.tsx` (server component)
- **Demo data:** `packages/ui/src/blocks/index-footer/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/index-footer
- **Category:** Blocks · **Style:** Calm

---

## 1. Anatomy

```
──────────────────────────────────────────────────────────────────────
Tessel builds a live preview …    PRODUCT      DEVELOPERS   COMPANY   COMMUNITY
                                  Preview…     Docs         About     GitHub ↗
                                  Visual diffs NEW …        Careers HIRING
. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . ← dots fade in
:::::::::::::::::  t e s s e l  ::::::::::::::::::::::::::::::::::::: ← wordmark on the band
──────────────────────────────────────────────────────────────────────
© 2026 Tessel Labs, Inc.  Privacy  Terms  Security        ● ALL SYSTEMS NORMAL
```

| Part (`data-slot`) | Spec |
|---|---|
| `index-footer` | `<footer>`, a size container. |
| `index-footer-index` | One column narrow; 1 : 2 split at `@3xl`. Link grid: 2 columns, 3 at `@xl`, 4 at `@5xl`. |
| `index-footer-column` | Heading in `label-mono` `fg-subtle`. Links `body-6` `fg-muted`, hover `fg`. On touch each link is 44px high. |
| `index-footer-badge` | `label-mono` on `tone-accent-fill`. |
| `index-footer-dots` | `bg-dots` (cell `dotSize`, default 6px) with a CSS mask that fades it in from the top. |
| `index-footer-wordmark` | Weight 300, `tracking-tighter`, `leading-none`. Size `clamp(4rem, 24cqi, 16rem)`: it follows the footer width, not the viewport. `aria-hidden`. |
| `index-footer-legal` | `caption-5` `fg-subtle`. Stacks under `@3xl`. |
| `index-footer-status` | `label-mono` with a 6px dot in the tone colour. The label carries the meaning; the dot is extra. |

## 2. Motion

Link colour 200ms `ease-standard`. The arrow of an external link moves 2px up and right on hover. The status dot has a slow ring while the tone is `success`; `motion-reduce` hides the ring and removes the transitions.

## 3. Accessibility

- `<nav aria-label="Footer">` around the index. Every link is a real `<a>`.
- External links open in a new tab, show an arrow and say "(opens in a new tab)" in sr-only text.
- The wordmark and dot band are decorative (`aria-hidden`). Put the brand name in `copyright`.
- Focus ring: 2px `ring`, offset 2px, on `:focus-visible`.

## 4. API

```tsx
<IndexFooter
  columns={[{ title: "Product", links: [{ label: "Pricing", href: "/pricing", badge: "New" }] }]}
  wordmark="tessel"
  tagline="…"
  aside={<NewsletterForm />}
  legal={[{ label: "Privacy", href: "/privacy" }]}
  copyright="© 2026 Tessel Labs, Inc."
  status={{ label: "All systems normal", href: "https://status…", tone: "success" }}
  dotSize={6}
/>
```

## 5. Not built yet

- A dot band whose dot size varies with distance (true halftone falloff).
