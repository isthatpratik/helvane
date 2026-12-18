# Helvane: design system rules

This file is the design source of truth for code. It records what the code uses **today**. The target values are in section 3 of [docs/execution-plan.md](docs/execution-plan.md). Figma owns the values. When the Figma variables change, update the tokens first and then this file.

Style: **Calm / precise.** Quiet surfaces, borders before shadows, short and small movements, no bounce in product UI.

Theme pass 1 (2026-12-18) set the look from the team's reference sites:

- **Warm paper** (light) and **warm ink** (dark) neutrals. Dark is designed separately, not inverted.
- **One accent: lime.** Use it sparingly, for focus, live states, highlights and data. It matches Dither Wave's default `aurora` ramp.
- **Headlines in light or regular weight.** Hierarchy comes from tone (a second line in `fg-muted`), not from bold.
- **The primary action is an inverted ink fill** (`bg-fg text-bg`), not the accent.
- **Motifs:** hairline rules and grids (`bg-grid`) and halftone dots (`bg-dots`, Dither Wave).
- **Mono only for data and status** (`label-mono`, IDs, timers).

## 1. Tokens

All tokens live in [packages/core/src/styles.css](packages/core/src/styles.css). Values are hex (sRGB), built in OKLCH (neutral hue 80, accent hue 128). Every text pair was measured: body text is at least 4.5:1 and the accent is at least 3:1 as a shape, in both themes. Figma takes over the values at milestone M1.

**Rule: components use semantic tokens only.** Do not use raw hex, `rgb()`, or Tailwind palette colours such as `zinc-500` in a component. The one exception is user data, for example an agent's colour passed in as a prop.

### Colour

| Tailwind utility | CSS variable | Use |
|---|---|---|
| `bg-bg` | `--hv-color-bg` | Page background |
| `bg-surface` | `--hv-color-surface` | Cards, panels |
| `bg-surface-raised` | `--hv-color-surface-raised` | Wells and rows inside a surface |
| `border-border` | `--hv-color-border` | Default 1px border |
| `border-border-strong` | `--hv-color-border-strong` | Emphasised border |
| `text-fg` | `--hv-color-fg` | Primary text |
| `text-fg-muted` | `--hv-color-fg-muted` | Secondary text |
| `text-fg-subtle` | `--hv-color-fg-subtle` | Tertiary text, timestamps |
| `bg-fg-faint` | `--hv-color-fg-faint` | Empty tracks, inactive bars |
| `bg-accent` | `--hv-color-accent` | Accent fill, live dots, highlights |
| `text-accent-fg` | `--hv-color-accent-fg` | Accent text on a surface |
| `text-on-accent` | `--hv-color-on-accent` | Text on an accent fill |
| `ring-ring` | `--hv-color-ring` | Focus ring (the accent) |
| `bg-tone-{t}-fill` / `text-tone-{t}-fg` | `--hv-tone-{t}-fill` / `--hv-tone-{t}-fg` | Tinted tile + readable text. `t` = `neutral`, `accent`, `success`, `warning`, `danger`, `info` |
| `shadow-card` | `--hv-shadow-card` | Card elevation |
| `bg-chart-1` … `bg-chart-6` | `--hv-chart-1` … `--hv-chart-6` | Categorical data colours, in order. Each is at least 3:1 on `surface`. Never use status tones for categories. |
| `shadow-float` | `--hv-shadow-float` | Popovers, floating panels |

- Themes: light is the default. Dark applies under `.dark` or `[data-theme="dark"]` on any ancestor. Dark is designed separately, not inverted.
- Use `color-mix(in oklab, …)` to tint with a colour that comes from props.
- Never use colour as the only signal. Add text or an icon.

### Type

- Families: **Geist** (`font-sans`) for UI and **Geist Mono** (`font-mono`) for code, IDs and numbers. Loaded with `next/font` in [apps/www/app/layout.tsx](apps/www/app/layout.tsx).
- Product UI base size is 14px. Marketing body text is 16px.
- Named text styles (defined with `@utility` in `styles.css`):

| Utility | Size / line height | Weight | Use |
|---|---|---|---|
| `display-1` | 56 / 1.05, tracking −0.035em | 400 | Hero headline |
| `display-2` | 40 / 1.1, tracking −0.03em | 400 | Section headline |
| `display-3` | 28 / 1.2, tracking −0.02em | 400 | Block headline |
| `title-3` | 16 / 24 | 500 | Panel titles |
| `body-5` | 16 / 1.6 | 400 | Marketing body text |
| `title-4` | 14 / 20 | 500 | Card titles, labels |
| `body-6` | 14 / 20 | 400 | Body text in components |
| `caption-4` | 12 / 16 | 500 | Badges, control labels |
| `caption-5` | 12 / 16 | 400 | Meta text, timestamps |
| `label-mono` | 11 / 16, uppercase, tracking 0.06em | 500 | Eyebrows, status labels |

- Use `tabular-nums` for times, counts and changing numbers.
- Use `text-pretty` on short descriptions. Truncate one-line titles and give the full value in a `title` attribute.

### Spacing, radius and size

- 4px grid (Tailwind's default scale). Inside components: 4–16px. Between components: 16–32px.
- Radius roles: `rounded-inner` (4px, tags and small tiles), `rounded-control` (8px, buttons and inputs), `rounded-container` (12px, popovers and panels), `rounded-card` (16px, cards), `rounded-overlay` (20px, dialogs and showpiece cards). Nested elements get a smaller radius than their container: outer radius = inner radius + padding. Older components still use `rounded-md` and `rounded-2xl`; move them to roles in a later pass.
- Control heights: 28px (`size-7`) for icon buttons. Hit areas are at least 24×24px.
- No fixed widths on components. Use `max-w-*` and let the component fill its container.

## 2. Motion

| Item | Value | Source |
|---|---|---|
| Standard curve | `cubic-bezier(0.22, 1, 0.36, 1)` | `EASE_STANDARD` in `@helvane/core`, `ease-standard` in Tailwind |
| Hover and colour changes | 300ms, `ease-standard` | QA toggles, Issue Stack buttons |
| Cards moving | 500ms | Issue Stack |
| Content reveal | 400ms, 120ms delay; conceal 200ms | Issue Stack |
| Timers and progress fills | `linear` | The only linear motion |
| Duration steps | `DURATION` in `@helvane/core`: 100, 150, 200, 300, 500ms | Use these for new components |

Rules:

1. Animate `transform` and `opacity` only, unless a reason is written next to the code.
2. Name each transitioned property. Never use `transition-all`.
3. Exits are shorter than entrances.
4. Pressed buttons scale to 0.96–0.98.
5. Respect `prefers-reduced-motion`. Product components use `MotionConfig reducedMotion="user"` or `motion-reduce:` utilities. Effects show a still frame or cut to the end state.
6. Canvas effects use `useEffectCanvas` from `@helvane/core`. It handles sizing, the pixel-ratio cap, pausing off-screen and in hidden tabs, and the reduced-motion still frame. Effects must pause when off-screen or when the tab is hidden. They must also have a quality setting (for example `pitch`) and draw nothing between plays.
7. Do not animate through React state in a frame loop. Write to `ref.current.style` or to a canvas.

Known gap: the execution plan lists `ease-standard` as `cubic-bezier(0.2, 0, 0, 1)` and a duration scale of 100/150/200/300/500ms. The code uses the curve above. The M1.6 motion pass decides which one stays. Until then, follow the code.

## 3. Icons

**Rune Icons** (`runeicons-react`, Apache-2.0), chosen on 2026-12-18. It replaces Phosphor, the set named in the execution plan.

- Use the **normal** style (no suffix, for example `ChevronLeft`). It is drawn with `currentColor`, so it follows the text colour and the theme. Do not use the `Duotone`, `Fill` or `Glass` styles in components: their colours are fixed and ignore the theme. `Pixelated` follows `currentColor` and may be used on purpose, as a halftone accent.
- Icons accept only `size` (in px). Wrap each icon in a `<span aria-hidden className="inline-flex shrink-0 …">` for colour, layout and motion.
- Sizes: 14 next to 12–14px text, 16 in buttons, 20 in tiles.
- Import named components from the package root. Never use `RuneIcon` with a string name: it bundles every icon (about 1.9 MB).
- Gaps in the set (no direct match): pull request (use `GitCommitHorizontal`), merged (use `CircleCheck`), bug (use `CircleAlert`), key, spinner (draw your own). The package is young (0.1.x), so pin the version.

## 4. Component anatomy

- One file per component that users copy: `packages/ui/src/<area>/<name>/<name>.tsx`.
- Demos in `examples/*.tsx` next to it. The same file feeds the docs preview and the QA page.
- `data-slot` on every part and `data-state` for state, so users can restyle without changing the code.
- A QA page at `apps/www/app/components/<name>/page.tsx` with realistic content, and a `layout.tsx` next to it that wraps the page in `<Specimen slug="<name>">`. The specimen adds the header, Preview and Code tabs with a light or dark stage, and the Installation, Usage, and Parts and states sections. Do not add a title or a theme toggle to the page. Put demo controls (Replay, Autoplay) in `<div data-slot="demo-controls">` as the first child, so they sit in the same corner on every page.
- A spec at `docs/components/<name>.md` with anatomy, motion, accessibility and performance sections.

## 5. Accessibility (WCAG 2.2 AA)

- Native elements first: `button` for actions, `a` for links.
- Focus ring on `:focus-visible` only: `ring-2 ring-ring`, with an offset where it sits on a surface.
- Icon-only buttons have an `aria-label`. Hidden or off-screen parts get `inert` and `aria-hidden`.
- Announce changes the user caused. Do not announce changes that happen by themselves (autoplay).
- Text contrast at least 4.5:1. UI shapes at least 3:1. Check both themes.

## 6. Known design debt

- [packages/ui/src/motion/dither-wave/examples/default.tsx](packages/ui/src/motion/dither-wave/examples/default.tsx) uses arbitrary values (`text-[15px]`, `h-[42px]`, `rounded-[26px]`). These came from the original prototype. Replace them with tokens during M1, with a visual review.
- There are no control-height tokens yet. Tokens are hand-written CSS until the token pipeline (M0.3) generates them from Figma.
