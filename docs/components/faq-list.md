# FAQ List: design spec

Questions and answers on native `<details>` and `<summary>`. The browser gives the keyboard support, the expanded state and find-in-page inside closed answers.

- **Code:** `packages/ui/src/blocks/faq-list/faq-list.tsx` (server component, no client JavaScript)
- **Demo data:** `packages/ui/src/blocks/faq-list/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/faq-list
- **Category:** Blocks · **Style:** Calm

---

## 1. Anatomy

| Part (`data-slot`) | Spec |
|---|---|
| `faq-list` | `<section>` named by its headline, a size container. Headline on the left and the list on the right at `@4xl`. |
| `faq-list-header` | Two-tone `display-3` headline (`display-2` at `@3xl`), a `body-5` description (max width 384px) and an `aside` slot. |
| `faq-list-items` | Hairline above the list and under each item. |
| `faq-list-item` | `<details>`. With `exclusive` all items share one `name`, so opening one closes the others. |
| `faq-list-question` | `<summary>`, at least 56px high. The question is an `h3` in `title-3`. |
| `faq-list-icon` | 28px circle with a hairline border. Plus (default) or chevron. |
| `faq-list-answer` | `body-5`, `fg-muted`, max width 576px. |

## 2. Motion

- The icon turns 45° (plus) or 180° (chevron) over 200ms, `ease-standard`.
- The answer opens over 300ms and closes over 200ms: its height runs between 0 and its natural size and it fades.
- **This animates height (`block-size`) on purpose.** An opening answer must push the next question down, and only a real size change does that. It uses `interpolate-size: allow-keywords` on `::details-content`, as a progressive enhancement: a browser without it opens and closes at once.
- It is a CSS transition, so a second click mid-way reverses it. Nothing is disabled while it runs.
- Under `prefers-reduced-motion` there is no transition.

## 3. Accessibility

- Native semantics: Enter and Space toggle, the state is announced, and closed answers stay searchable.
- Focus ring on the `<summary>`: 2px `ring`, offset 2px.
- The icon is `aria-hidden`. State is never shown by the icon alone: the answer is visible or not.

## 4. API

```tsx
<FaqList
  title="Questions,"
  titleMuted="answered plainly."
  description="…"
  aside={<a href="/contact">Contact support</a>}
  items={[{ id: "time", question: "How long does a preview take?", answer: "About 70 seconds…", defaultOpen: true }]}
  exclusive                      // default true
  icon="plus"                    // or "chevron"
/>
```

## 5. Performance

Server component. The styles for `::details-content` are one `<style>` tag that React hoists and de-duplicates.

## 6. Not built yet

- Deep links that open the matching question from the URL hash.
