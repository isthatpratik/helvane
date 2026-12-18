# Halftone Avatar: design spec

A placeholder avatar made from a string: a name, an email or an ID. A hash picks a tone and a dot composition, drawn as SVG dots on a small grid. The same string always gives the same avatar, on the server and in the browser.

- **Code:** `packages/ui/src/components/halftone-avatar/halftone-avatar.tsx` (one file, SVG, depends only on React and `@helvane/core`)
- **Demo:** `packages/ui/src/components/halftone-avatar/examples/default.tsx` (a workspace members card)
- **Live QA page:** `pnpm dev`, then http://localhost:3100/components/halftone-avatar
- **Category:** Components · Identity

---

## 1. Anatomy

```
┌────────┐  root      data-slot="halftone-avatar", role="img", aria-label=name, tone fill
│ ·•●•·  │  dots      data-slot="halftone-avatar-dots": <svg>, one <circle> per dot, tone fg
│  AO    │  initials  data-slot="halftone-avatar-initials" (optional)
└────────┘
```

`data-tone` and `data-pattern` on the root show what the hash picked.

Group: `data-slot="halftone-avatar-group"` (role `group`), items `halftone-avatar-group-item` with a 2px cut-out ring in the group's `ring` colour, and `halftone-avatar-group-overflow` for "+N".

## 2. The composition

1. **Hash.** FNV-1a (32 bit) of `seed ?? name`. The hash picks the tone (6) and the pattern (4), then seeds a stream for the details.
2. **Patterns.** Each cell gets a value from 0 to 1, and its dot radius follows the value (halftone). Dots under 12% of a cell are left out. The largest dot is 86% of a cell, so dots never touch.
   - `radial`: one soft dot cluster around an off-centre point.
   - `sweep`: a linear ramp at a hashed angle.
   - `split`: two fields of different weight on either side of a hashed line.
   - `ripple`: concentric rings.
3. **Colour.** The root fill is `--hv-tone-{t}-fill` and the dots are `--hv-tone-{t}-fg`, through Tailwind utilities, so the avatar follows light and dark.
4. **Initials.** With `initials`, a wide ellipse in the middle clears out, its rim shrinks, and one or two letters sit in it in the tone colour. At `xs` only the first letter shows.
5. **SSR.** Radii are rounded to 3 decimals so the server and the browser print the same markup.

## 3. Sizes

| Size | Box | Grid |
|---|---|---|
| `xs` | 16px | 5 × 5 |
| `sm` | 24px | 7 × 7 |
| `md` | 32px | 8 × 8 |
| `lg` | 48px | 10 × 10 |
| `xl` | 64px | 12 × 12 |

`circle` is `rounded-full`. `square` uses `rounded-control`, or `rounded-inner` at `xs` and `sm`.

## 4. Props

**HalftoneAvatar:** `name` (required, accessible name and hash input), `seed`, `size` (`md`), `shape` (`circle`), `initials` (`false`, `true`, or a string), `tone`, `pattern`, plus every `<span>` prop.

**HalftoneAvatarGroup:** `children`, `max` (4), `size` (`md`), `shape` (`circle`), `label` (`"People"`), plus every `<div>` prop. Avatars inside take the group's size and shape unless they set their own.

`initialsOf(name)` is exported: "Ada Lovelace" gives "AL", "grace.hopper@navy.mil" gives "GH".

`ring` on the group (default `var(--hv-color-bg)`) sets the cut-out colour. Set it to the surface the group sits on, for example `"var(--hv-color-surface)"` in a card. Each avatar has a hairline inside its edge (`ring-border`), so pale tones keep an outline.

## 5. Accessibility

- The root is `role="img"` with `aria-label` and `title` set to `name`. The SVG and initials are `aria-hidden`.
- The overflow chip reads as "N more".
- The tone colours meet 3:1 as shapes in both themes. Initials use the tone foreground on the tone fill, which is the token pair built for text.
- Never use the tone as the only signal of anything: it is decoration picked by a hash.

## 6. Performance

- Static SVG, no JavaScript after render, no effects, no canvas. It renders on the server.
- An `xl` avatar has at most 144 circles; most have 40 to 100. The composition is memoised per hash, size, pattern and initials.
- Size: about 1.9 KB minified and gzipped.
