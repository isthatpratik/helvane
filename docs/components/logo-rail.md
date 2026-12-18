# Logo Rail: design spec

A "used by" strip. By default it is a still, ruled grid. With `marquee` it is one slow line that loops.

- **Code:** `packages/ui/src/blocks/logo-rail/logo-rail.tsx` (server component, no client JavaScript)
- **Demo data:** `packages/ui/src/blocks/logo-rail/examples/default.tsx`
- **Live QA page:** http://localhost:3100/components/logo-rail
- **Category:** Blocks · **Style:** Calm

---

## 1. Anatomy

| Part (`data-slot`) | Spec |
|---|---|
| `logo-rail` | `<section>`, a size container. `data-layout` is `grid` or `marquee`. |
| `logo-rail-label` | `label-mono`, `fg-subtle`. |
| `logo-rail-frame / logo-rail-grid` | Grid layout: 2 columns, 3 at `@xl`, 6 at `@4xl`. Cells are 80px high. The frame has `overflow-hidden` and the outer hairline. Cells draw only their right and bottom edge and the grid hangs 1px out of the frame (`-mr-px -mb-px`), so no line is doubled and a short row still closes. |
| `logo-rail-viewport` | Marquee layout: hairlines above and below, and a mask that fades the logos at both edges. |
| `logo-rail-track` | Holds the logo row twice. Each row is at least as wide as the viewport (`100cqi`), so a short list shows no gap. |
| `logo-rail-logo` | The logo node in `fg-muted`. With `href` it is a link that turns `fg` on hover. |
| `logo-rail-pause` | A native checkbox (`role="switch"`) drawn as a 28px icon button with a 40px hit area (44px on touch). `rounded-control`. |

## 2. Motion

The track moves left by one copy (`translateX(-50%)`) and repeats, so the loop ends where it began. One loop takes `duration` seconds (default 40). The curve is linear, because a marquee has to move at one constant speed.

The marquee pauses on hover, on keyboard focus inside it and when the pause control is on. All three are CSS (`animation-play-state`), so it resumes from the same place. The pause and play icons cross-fade with `opacity` and `scale` over 200ms.

Under `prefers-reduced-motion` there is no animation: the second copy is removed, the row wraps and centres, and the pause control is hidden.

## 3. Accessibility

- Each logo is `aria-hidden` and its `name` is read from `sr-only` text.
- The second copy of the row is `aria-hidden` and `inert`: assistive tech and the keyboard never reach it.
- The pause control meets WCAG 2.2.2 (Pause, Stop, Hide). Its name is `pauseLabel`.

## 4. API

```tsx
<LogoRail
  label="Used by product teams at"
  items={[{ id: "halden", name: "Halden Freight", logo: <HaldenLogo />, href: "/customers/halden" }]}
  marquee                        // default false: a still grid
  duration={40}                  // seconds per loop
  pauseLabel="Pause logo motion"
/>
```

## 5. Performance

Server component. The marquee animates `transform` only. The keyframes are one `<style>` tag that React hoists and de-duplicates.

## 6. Not built yet

- Pause when the rail is off-screen (the browser already stops compositing it, but the animation clock still runs).
