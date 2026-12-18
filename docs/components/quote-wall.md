# Quote Wall: design spec

Three to six short customer quotes in a ruled grid. The quotes share hairlines, like a table. There are no cards and no shadows.

- **Code:** `packages/ui/src/blocks/quote-wall/quote-wall.tsx` (server component; it renders Halftone Avatar, a client component)
- **Demo data:** `packages/ui/src/blocks/quote-wall/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/quote-wall
- **Category:** Blocks · **Style:** Calm

---

## 1. Anatomy

| Part (`data-slot`) | Spec |
|---|---|
| `quote-wall` | `<section>`, a size container. |
| `quote-wall-header` | Optional. Eyebrow with a 6px accent dot and a two-tone `display-3` headline (`display-2` at `@3xl`, max width 768px). |
| `quote-wall-frame / quote-wall-grid` | One column, two at `@2xl`, three at `@5xl`. The frame has `overflow-hidden` and the outer hairline. Cells draw only their right and bottom edge and the grid hangs 1px out of the frame (`-mr-px -mb-px`), so no line is doubled and a short row still closes. |
| `quote-wall-item` | `<li>` with a `<figure>`. `featured` takes two columns and sets the quote in `display-3` at `@3xl`. |
| `quote-wall-company` | `label-mono`, `fg-subtle`, above the quote. |
| `quote-wall-quote` | `<blockquote>`, `body-5`, `fg`. The quotation marks are added for you in `fg-subtle`. |
| `quote-wall-person` | `<figcaption>` at the bottom of the cell: a 32px Halftone Avatar drawn from the name (or your own `avatar`), the name in `title-4` and the role in `caption-5`. |

## 2. Motion

None. Quotes are for reading.

## 3. Accessibility

- `<figure>`, `<blockquote>` and `<figcaption>` tie each quote to its speaker.
- The avatar is `aria-hidden`: the name is next to it as text.
- Long names and roles truncate to one line and keep the full value in `title`.

## 4. API

```tsx
<QuoteWall
  eyebrow="Customers"
  title="Teams that review in previews"
  titleMuted="tend to keep doing it."
  quotes={[{ id: "noor", company: "Halden Freight", quote: "…", name: "Noor Haddad", role: "Head of design", featured: true }]}
/>
```

## 5. Performance

No effects. The avatars are plain SVG.

## 6. Not built yet

- A link from a quote to its customer story.
