# Helvane: Project Execution Plan

> One design system for the product and the page around it.

| | |
|---|---|
| **Status** | Draft v1, written 2026-12-01 |
| **Team** | Tanishq (designer), Pratik (designer), Claude (writes the code; you review) |
| **Repo** | github.com/isthatpratik/helvane |
| **How to use this doc** | Sections 1–9 explain *how* we work. Section 10 is the roadmap: the tasks, who owns them, what they depend on, and what "done" means. Section 12 lists the decisions still open. |

---

## 0. Decisions made so far

| # | Decision | Choice |
|---|---|---|
| 1 | Business model | **Free + paid.** An open free core, plus a Pro tier with deeper components, effects, blocks, screens and a Figma kit. |
| 2 | Distribution | **Both.** A shadcn-compatible registry (copy the source into your project), plus a small npm package for shared tokens, utilities and hooks. |
| 3 | Behaviour layer | **Base UI.** Free, headless (no styling), and handles keyboard, focus and screen readers. Claude's call. |
| 4 | Team | **Two designers; Claude writes most of the code.** Figma is the source of truth. You review *visually*, and automated checks catch code problems. |
| 5 | Shape | **Modelled on affectUI's scope:** one coherent system covering primitives, product patterns, full screens, blocks and motion. |
| 6 | Focus | **Product UI + expressive motion.** affectUI-grade app and AI components, plus a deep React Bits-level effects layer, in one style. |
| 7 | Styles | **Switchable visual styles per component,** built as swappable token sets on the same code. |
| 8 | Launch style | **Calm / precise** only. More styles come after v1; the architecture supports them from day one. |
| 9 | Timeline | **Side project, no deadline.** About 10–15 h/week each. We plan in milestones with exit criteria, not dates. |

---

## 1. Product vision and positioning

### One-line pitch
**Helvane is a calm, precise design system for building both your product and the page that sells it: app components, AI patterns and showpiece motion, all in one consistent style.**

### Who it's for
- **Primary:** developers and small teams building SaaS or AI products with React and Tailwind who care about craft but don't have a designer.
- **Secondary:** designers and agencies who want a Figma kit that matches the code exactly (Pro).

### Why someone picks Helvane over the alternatives
| Competitor | What they do well | Where Helvane wins |
|---|---|---|
| **shadcn/ui** | Huge adoption, a solid base | It looks like everyone else. Helvane has its own identity, plus motion, AI patterns and screens. |
| **affectUI** | Deep, well-documented AI product UI | It's thin on expressive motion and marketing visuals. Helvane covers both the product and its landing page. |
| **React Bits Pro / Aceternity / Magic UI** | Wow-factor effects | Their components are a grab-bag that clash with each other and with app UI. In Helvane every effect is built on the same tokens. |
| **21st.dev** | Endless variety | It has no consistency, because every component has a different author. |

### The five things Helvane must be known for
1. **Coherence.** Put any two Helvane pieces side by side and they look like they belong together.
2. **App-grade depth.** Real states, keyboard support and realistic content in the demos (no lorem ipsum, ever).
3. **Motion that behaves.** Every effect has a still frame for reduced motion, pauses when off-screen, has a quality setting and a live customise panel.
4. **Figma ↔ code parity.** The Pro Figma kit mirrors the code one to one, with identical names and props.
5. **AI-ready.** Install via CLI or MCP, a "Copy for AI" button, llms.txt and agent skills.

### The free / Pro line
The rule: **the system is free; the depth is paid.** Free has to be good enough that people adopt it and talk about it. Pro has to be clearly worth paying for, so it never feels like "the same thing with a few extras". Cult UI shut down its Pro tier because that gap was too thin.

| Free (MIT) | Pro (commercial licence, lifetime) |
|---|---|
| All core components (buttons, forms, overlays, navigation, feedback) | Advanced composites: data table+, charts, date-range picker, command palette+ |
| Design tokens, light/dark themes, the Calm style | Future extra styles (Tactile, Editorial, …), when they ship |
| ~6 motion effects and ~4 basic AI patterns | The full motion library (shaders, glyph/ASCII, cursor, scroll, 3D) |
| ~4 basic blocks | All blocks (hero, pricing, features, …) and full app screens |
| CLI, MCP, docs | Figma kit, agent skills, priority requests |

### What we won't do (for now)
- Vue, Svelte or plain-HTML versions.
- A visual page builder.
- Our own icon set before v1 (we use Lucide until then).
- Copying the clichés: spotlight cards, beam borders, shimmer buttons and globes are banned unless we find a genuinely new take.

---

## 2. Project architecture

### Tech stack (Claude's picks, with the reason for each)

| Layer | Choice | Why |
|---|---|---|
| Language | **TypeScript** (strict) | Catches mistakes before they ship, and the docs' prop tables are generated from the types. |
| UI framework | **React 19** | The audience we're targeting. |
| Styling | **Tailwind CSS v4** with CSS variables | The standard for copy-paste libraries. CSS variables make light/dark mode and multiple styles possible without changing code. |
| Behaviour layer | **Base UI** | Accessible behaviour for Dialog, Menu, Select, Combobox and the rest. Actively maintained. |
| Variants | **cva + tailwind-merge** (`cn()`) | What shadcn users already know, so code they copy feels familiar. |
| UI animation | **Motion** (motion.dev) | Springs, layout animation, enter/exit transitions. The industry standard. |
| Effects | **Canvas 2D / WebGL2 (via OGL)**, and Three.js only where real 3D is needed | Shader and glyph effects stay light; we don't ship a 600 KB 3D engine for a background. |
| Icons | **Phosphor** | Per Tanishq's design rules (Phosphor, Solar or Iconamoon; no Material). Phosphor has the widest weights and React support. |
| Monorepo | **pnpm workspaces + Turborepo** | Fast, strict installs. Turborepo caches builds so CI stays fast. |
| Docs site | **Next.js + Fumadocs** | Docs, search and prop tables built in; restyled fully as Helvane. |
| Lint and format | **Biome** | One fast tool instead of ESLint + Prettier. |
| Tests | **Vitest + Testing Library + axe**, and **Playwright** | Behaviour, accessibility, keyboard and screenshot comparisons. |
| Versioning | **Changesets** | Writes changelogs and handles npm releases. |
| Hosting | **Vercel** | Every pull request gets a live preview link for visual review. |
| Payments (Pro) | **Polar** (or Lemon Squeezy) | Handles global sales tax as merchant of record and issues licence keys. |

### Monorepo vs separate repos
**One monorepo.** The components, the npm package, the registry and the docs all change together. One pull request can update a component, its docs and its tests at once, and versions can't drift apart.

### Repository structure
```
helvane/
├─ apps/
│  └─ www/                      # Docs + marketing site (Next.js + Fumadocs)
│     ├─ content/docs/          # MDX pages: one per component, plus guides
│     ├─ app/components/                # Hidden "state matrix" pages used for visual review + screenshot tests
│     └─ public/r/              # Built registry JSON (generated, never edited by hand)
├─ packages/
│  ├─ tokens/                   # Design tokens: source JSON (synced from Figma) → generated CSS
│  ├─ core/                     # npm: @helvane/core — tokens CSS, cn(), hooks, motion presets
│  ├─ ui/                       # Component source = registry items
│  │  └─ src/
│  │     ├─ components/         # button/, dialog/, … (free + pro, tier set in meta)
│  │     ├─ motion/             # effects: glyph-field/, gradient-flow/, …
│  │     ├─ ai/                 # AI patterns: prompt-composer/, thinking-trace/, …
│  │     ├─ blocks/             # page sections
│  │     └─ screens/            # full app screens
│  ├─ registry/                 # Build script: ui/ → shadcn registry JSON (free + pro)
│  ├─ cli/                      # (post-v1) `npx helvane init/add` — thin wrapper over shadcn CLI
│  └─ config/                   # shared tsconfig, Biome, Tailwind presets
├─ tests/visual/                # Playwright screenshot tests over apps/www/app/components
├─ docs/                        # Internal docs (this plan, decision log, contributing guide)
├─ .changeset/
├─ .github/workflows/           # CI, release, preview
├─ turbo.json  pnpm-workspace.yaml  biome.json  package.json
```

### Naming conventions
| Thing | Convention | Example |
|---|---|---|
| npm scope | `@helvane/*` | `@helvane/core` |
| Registry namespace | `@helvane`, `@helvane-pro` | `npx shadcn add @helvane/button` |
| Component files | kebab-case | `dropdown-menu.tsx` |
| Components | PascalCase, flat named exports | `DropdownMenu`, `DropdownMenuItem` |
| Props | camelCase; the same names in Figma | `variant`, `size`, `onValueChange` |
| CSS variables | `--hv-` prefix (avoids clashing with shadcn's vars) | `--hv-color-bg-surface` |
| Tailwind utilities | generated from tokens | `bg-surface`, `text-fg-muted`, `rounded-control` |
| Data attributes | `data-slot`, `data-state` | `data-slot="button-icon"` |
| Branches | `type/short-name` | `feat/date-picker`, `fix/dialog-focus` |
| Commits | Conventional Commits | `feat(select): add searchable mode` |

### Development environment
- Node 22 LTS, pnpm (version pinned via `packageManager` in `package.json`), and `corepack enable`.
- `pnpm dev` runs the docs site with hot reload, which doubles as the component playground.
- `pnpm test`, `pnpm test:visual`, `pnpm check` (types + lint) and `pnpm build`.
- VS Code / Cursor recommended extensions: Biome, Tailwind CSS IntelliSense, MDX.
- For the two of you: you only need Figma and a browser. Claude runs the code. Reviews happen on Vercel preview links.

---

## 3. Design system

The rule: **designers own the values, the system owns the structure.** The numbers below are a recommended *starting point* for the Calm style. You two refine them in Figma (task M1).

### Token architecture: three tiers
```
Primitive tokens        →   Semantic tokens            →   Component tokens
(raw values, no meaning)    (meaning, theme-aware)         (only where truly needed)
gray-1 … gray-12            color.bg.surface              button.primary.bg
accent-1 … accent-12        color.fg.muted                control.height.md
radius-4, space-3, …        color.border.subtle           card.radius
```
- **Components only ever use semantic tokens.** That's what makes light/dark mode and multiple styles work automatically.
- **Themes (light/dark)** swap the *colour* values of semantic tokens.
- **Styles (Calm, later Tactile…)** swap the *shape and feel* values: radius, borders, shadows, fonts, control heights and motion feel.
- Themes × styles combine freely: Calm/Light, Calm/Dark, Tactile/Light, …

### Colour
- Define colours in **OKLCH** in code, because it gives evenly spaced, predictable ramps. Figma stores the hex equivalent.
- **Neutral ramp:** 12 steps, slightly tinted (cool or warm, your call; this is a big part of the brand's feel).
- **Accent ramp:** 12 steps, one signature colour.
- **Status ramps:** success, warning, danger and info, 12 steps each.
- **What each step is for** (consistent across every ramp):

| Steps | Use |
|---|---|
| 1–2 | App background, subtle background |
| 3–5 | Component background: normal / hover / pressed |
| 6–8 | Borders: subtle / default / strong (8 = focus ring) |
| 9–10 | Solid fills: default / hover (e.g. primary button) |
| 11–12 | Text: muted / default |

- **Semantic set (first draft):** `bg`, `bg-subtle`, `surface`, `surface-raised`, `surface-overlay`, `border`, `border-subtle`, `border-strong`, `fg`, `fg-muted`, `fg-subtle`, `fg-on-accent`, `accent`, `accent-hover`, `accent-subtle`, `ring`, plus `success/warning/danger/info` × (`solid`, `subtle`, `fg`, `border`).
- **Contrast rule:** body text ≥ 4.5:1, large text and UI shapes ≥ 3:1 (WCAG AA), checked in both themes.

### Typography
- **Two families:** one sans for UI and headings, one mono for code and numbers. For a precise feel, consider Geist, Inter Display, Instrument Sans or a licensed grotesk. Pick something with real character at display sizes; it's the cheapest way to look like nobody else. The Pro Figma kit and the docs site use the same fonts.
- **Scale** (size / line-height). Product UI base is **14px**; marketing body text is 16px.

| Token | Size | Line height | Use |
|---|---|---|---|
| `text-xs` | 12 | 16 | Captions, badges |
| `text-sm` | 14 | 20 | Default UI text, table cells |
| `text-base` | 16 | 24 | Marketing body text, inputs on touch screens |
| `text-lg` | 18 | 28 | Lead text |
| `text-xl` | 20 | 28 | Section titles |
| `text-2xl` | 24 | 32 | Page titles |
| `text-3xl` | 30 | 36 | |
| `text-4xl` | 36 | 40 | |
| `text-5xl` | 48 | 52 | Hero (marketing) |
| `text-6xl` | 60 | 64 | |
| `text-7xl` | 72 | 76 | Display |

- **Weights:** 400, 500 and 600 (add 700 only if the typeface needs it). Tighten letter spacing slightly at 24px and above.
- **Numbers:** use tabular figures in tables, stats and timers.

### Spacing
A **4px base**, matching Tailwind's scale so utilities like `p-4` mean 16px:
`0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128`
- Inside components: 4–16. Between components: 16–32. Between page sections: 64–128.

### Corner radius
Primitive values: `0, 2, 4, 6, 8, 12, 16, 24, full`. Components use **role tokens**, so each style can remap them:

| Role token | Calm value | Used by |
|---|---|---|
| `radius-inner` | 4 | Checkbox, tag, badge, menu item |
| `radius-control` | 6 | Button, input, select |
| `radius-container` | 8 | Card, popover, menu |
| `radius-overlay` | 12 | Dialog, drawer, toast |
| `radius-full` | 9999 | Avatar, pill, switch |

Rule: an element nested inside another gets a smaller radius than its container (outer radius = inner radius + padding).

### Shadows and elevation
Calm leans on **borders first, shadow second**.

| Level | Use | Light theme | Dark theme |
|---|---|---|---|
| 0 | Flat (cards in a page) | border only | border only |
| 1 | Raised (hovered card, input) | border + faint 1px shadow | brighter surface + border |
| 2 | Floating (popover, menu, tooltip) | soft 2-layer shadow | surface step up + border + subtle shadow |
| 3 | Overlay (dialog, drawer) | larger 2-layer shadow + backdrop | surface step up + border + backdrop |
| 4 | Toast / notification | as level 3 | as level 3 |

In dark mode, elevation comes from **lighter surfaces**, not bigger shadows.

### Motion tokens
| Token | Value | Use |
|---|---|---|
| `duration-instant` | 100ms | Hover, press |
| `duration-fast` | 150ms | Toggles, small UI changes |
| `duration-base` | 200ms | Menus, popovers |
| `duration-slow` | 300ms | Dialogs, drawers |
| `duration-slower` | 500ms | Page-level and showpiece transitions |
| `ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | Most movement |
| `ease-enter` | `cubic-bezier(0, 0, 0, 1)` | Things appearing |
| `ease-exit` | `cubic-bezier(0.3, 0, 1, 1)` | Things leaving (exit faster than enter) |
| `spring-snappy` / `spring-soft` | Motion spring presets | Drag, layout, playful UI |

The Calm style uses short, small movements (opacity + 2–4px offset, never bouncy). Every component and effect respects `prefers-reduced-motion`.

### Grid and breakpoints
- **Breakpoints:** Tailwind defaults: `sm 640`, `md 768`, `lg 1024`, `xl 1280`, `2xl 1536`.
- **Components respond to their container** (container queries), not the screen, so a card works the same in a sidebar or full width.
- **Page grid (blocks):** 12 columns, 24px gutters (16px on mobile), max content width 1200px (1280px for wide layouts), side padding 16 / 24 / 32px.
- **Control sizes:** `sm 28px`, `md 32px` (default, dense app UI) and `lg 40px` (marketing and touch). On touch devices the tap area is at least 24×24px, even when the visible element is smaller.

### Light and dark themes
- Both themes are designed in parallel from day one. Dark is **not** an automatic inversion.
- The theme is switched with a `.dark` class or a `data-theme` attribute on `<html>`, and follows the system setting by default.
- Every Figma component is reviewed in both themes before it counts as ready to build.

### Styles: built for several, launching with one
- In code, a style is a CSS block (`[data-style="calm"] { --hv-radius-control: 6px; … }`) that overrides the "shape and feel" tokens.
- In Figma, a style is a **variable mode** in the `style` collection (see section 5).
- Each component may have a small number of style-specific overrides, kept in one place in its file.
- Calm ships in v1. The second style (Tactile or Editorial, decided at M9) is the first big post-launch feature and makes the style switcher a headline feature.

---

## 4. Component inventory

### The standard spec every component follows
- **Sizes:** `sm`, `md` (default), `lg`, where size makes sense.
- **Interaction states** (designed in Figma, handled by CSS in code): default, hover, pressed/active, focus-visible, disabled, and where relevant loading, selected/checked, indeterminate, invalid/error, read-only, open/closed.
- **Themes:** light and dark. **Style:** Calm.
- **Content edge cases:** long text, empty, overflow, RTL-ready layout and no fixed widths.

**Priority key:** **P0** = foundation, built first, needed by everything else. **P1** = required for the v1 launch. **P2** = after launch.
**Tier key:** **F** = Free, **Pro** = paid.

### 4.1 Actions
| Component | Pri | Tier | Variants | Sizes | Notable states / features |
|---|---|---|---|---|---|
| Button | P0 | F | primary, secondary, outline, ghost, danger, link | sm md lg | loading (spinner + label kept), icon start/end, full width |
| Icon Button | P0 | F | same as Button | sm md lg | requires `aria-label` |
| Button Group | P1 | F | attached, spaced | inherits | |
| Toggle / Toggle Group | P1 | F | default, outline | sm md lg | pressed, single/multiple select |
| Copy Button | P1 | F | icon, icon+label | sm md | copied → check, animated |

### 4.2 Forms and inputs
| Component | Pri | Tier | Variants | Sizes | Notable states / features |
|---|---|---|---|---|---|
| Field (label + description + error wrapper) | P0 | F | vertical, horizontal | – | required, optional, invalid |
| Input | P0 | F | default, filled | sm md lg | prefix/suffix slots, clearable, invalid, read-only |
| Textarea | P0 | F | default, filled | sm md lg | auto-grow, character count |
| Checkbox | P0 | F | default, card | sm md | indeterminate, check draws in |
| Radio Group | P0 | F | default, card | sm md | |
| Switch | P0 | F | default | sm md | label left/right |
| Select | P0 | F | default, filled | sm md lg | groups, icons, placeholder |
| Combobox (searchable select) | P1 | F | single, multi (chips) | sm md lg | async loading, empty state, create option |
| Slider / Range | P1 | F | single, range | sm md | ticks, value tooltip |
| Number Field | P1 | F | default | sm md lg | stepper buttons, min/max, scrub |
| OTP / PIN Input | P1 | F | default | md lg | paste fill, mask |
| Calendar | P1 | F | single, range, multiple | – | locale, min/max, disabled dates |
| Date Picker | P1 | F | single | sm md lg | built on Calendar + Popover |
| Date Range Picker (presets, two months) | P2 | Pro | – | – | presets ("Last 7 days") |
| File Upload / Dropzone | P1 | F | dropzone, button | – | progress, error, previews |
| Tag Input | P2 | F | – | sm md | |
| Color Picker | P2 | Pro | swatch, full | – | hex/rgb, opacity, presets |

### 4.3 Display
| Component | Pri | Tier | Variants | Sizes | Notable states / features |
|---|---|---|---|---|---|
| Badge | P0 | F | solid, subtle, outline × neutral/accent/status tones | sm md | leading dot, live pulse, count |
| Avatar / Avatar Group | P0 | F | circle, square (workspace) | xs–xl | fallback initials, status dot, +N |
| Card | P0 | F | flat, raised, interactive | – | header/body/footer, selected |
| Separator | P0 | F | horizontal, vertical, labelled | – | |
| Kbd | P0 | F | – | sm md | key combos |
| Skeleton | P0 | F | text, circle, block | – | shimmer (off with reduced motion) |
| Tooltip | P0 | F | default, inverted | – | delay group, arrow, shortcut slot |
| Table (basic) | P1 | F | default, striped, compact | – | sticky header |
| Data Table (sort, filter, select, paginate, column resize) | P2 | Pro | – | – | virtualised rows |
| Empty State | P1 | F | default, compact | – | illustration slot |
| Stat / KPI tile | P1 | F | default, with delta, with sparkline | – | animated number |
| Code Block | P1 | F | default, with tabs | – | copy, line highlight |
| Timeline / Activity feed | P2 | F | – | – | |
| List (rich rows) | P1 | F | default, interactive | – | |

### 4.4 Feedback
| Component | Pri | Tier | Variants | Notable |
|---|---|---|---|---|
| Alert | P0 | F | info, success, warning, danger × subtle/outline | dismissible, action |
| Toast | P0 | F | default, status tones, with action, promise (loading → done) | stacking, swipe away |
| Progress (bar, circle) | P1 | F | determinate, indeterminate | |
| Spinner / Loader | P0 | F | spinner, dots | |
| Meter | P2 | F | – | thresholds |
| Banner (page-level) | P1 | F | info, promo | dismissible |

### 4.5 Overlays
| Component | Pri | Tier | Variants | Notable |
|---|---|---|---|---|
| Dialog | P0 | F | default, sizes sm–xl, full screen on mobile | focus trap, scroll lock |
| Alert Dialog | P0 | F | default, destructive | |
| Drawer / Sheet | P1 | F | left, right, bottom | drag to dismiss (bottom) |
| Popover | P0 | F | – | arrow, collision handling |
| Hover / Preview Card | P1 | F | – | |
| Dropdown Menu | P0 | F | – | submenus, checkbox/radio items, shortcuts |
| Context Menu | P1 | F | – | |
| Command Palette (⌘K) | P1 | F | basic | groups, keyboard nav |
| Command Palette+ (nested pages, async, previews) | P2 | Pro | – | |

### 4.6 Navigation and layout
| Component | Pri | Tier | Variants | Notable |
|---|---|---|---|---|
| Tabs | P0 | F | underline, pill/segmented | animated indicator |
| Accordion / Collapsible | P1 | F | default, separated | |
| Breadcrumb | P1 | F | – | collapse middle into menu |
| Pagination | P1 | F | numbered, simple | |
| Sidebar (app shell) | P1 | F | expanded, collapsed (icon rail), mobile drawer | groups, nested items |
| Navigation Menu (marketing nav) | P1 | F | – | mega-menu panel |
| Stepper | P2 | F | horizontal, vertical | |
| Scroll Area | P1 | F | – | |
| Resizable Panels | P2 | F | – | |
| Toolbar | P2 | F | – | |

### 4.7 Charts and data viz (an underserved gap, so a Pro selling point)
Built as our own lightweight SVG components (using d3-scale/d3-shape for the maths) so they share Helvane tokens and motion.

| Component | Pri | Tier |
|---|---|---|
| Sparkline | P1 | F |
| Bar / Line / Area chart | P2 | Pro |
| Donut / Radial | P2 | Pro |
| Heatmap (calendar style) | P2 | Pro |
| Chart tooltip + legend system | P2 | Pro |

### 4.8 AI patterns
| Component | Pri | Tier | Notable |
|---|---|---|---|
| Prompt Composer | P1 | F (basic) / Pro (with @-sources, /commands, model picker, voice) | |
| Message / Chat Thread | P1 | F | user/assistant, actions, edit |
| Streaming Text | P1 | F | token-by-token reveal, cursor |
| Thinking / Reasoning Trace | P1 | Pro | expandable steps, timer |
| Tool Call Chip | P2 | Pro | read, write, run; diff preview |
| Source / Citation chips | P2 | Pro | hover preview |
| Approval Card (human-in-the-loop) | P2 | Pro | multi-step questions |
| Agent Task Rows / Run status | P2 | Pro | running, failed, done, needs you |
| Inline Diff / Suggestion | P2 | Pro | accept/reject |
| Agent Presence (cursors) | P2 | Pro | |

### 4.9 Motion: micro-interactions (product layer)
| Effect | Pri | Tier |
|---|---|---|
| Animated Number (counter) | P1 | F |
| Text Reveal (word/char stagger) | P1 | F |
| Text Shuffle (decode) | P1 | F |
| Shimmer Text (loading label) | P1 | F |
| Marquee (pause on hover, fade edges) | P1 | F |
| Animated Tabs/Indicator, layout transitions | P0 | F (built into components) |
| Magnetic / Tilt surface | P2 | Pro |

### 4.10 Motion: showpiece effects (marketing layer)
Every effect must ship with: a live customise panel in the docs, presets, a reduced-motion still frame, a `quality` prop, auto-pause when off-screen, light and dark versions, and a `children` slot for content on top. **The test for every effect: would a designer screenshot this because it's new, not because it's familiar?**

| Family | Example effects (working names) | Pri | Tier |
|---|---|---|---|
| Fields | Dot Field (reacts to cursor), Contour Lines, Grain Gradient | P1 | 1 F, rest Pro |
| Glyph / type | Glyph Rain, Type Halftone, Variable-font Wave | P1 | Pro |
| Shaders | Flow Gradient, Dither Light, Caustics | P1 | Pro |
| Cursor | Trail, Lens, Spotlight-done-differently | P2 | Pro |
| Scroll | Sticky Stack, Scrub Reveal, Parallax Layers | P2 | Pro |
| 3D | Object Orbit, Depth Cards | P2 | Pro |

v1 target: **~12 effects** (about 4 free, about 8 ready for Pro).

### 4.11 Blocks (page sections)
Hero (×4), Features (×4), Bento, Pricing (×3), Testimonials (×2), Logo Cloud, CTA (×2), FAQ, Footer (×2), Navbar (×2), Stats, Changelog, Waitlist, Auth (sign in/up).
v1: **~4 free blocks**; the rest become the core of Pro at M8.

### 4.12 Screens (Pro)
AI chat app, Agent runs dashboard, Analytics dashboard, Settings (profile, team, billing, API keys), Onboarding flow, Auth flows, Inbox, Pricing/checkout, Changelog/docs page.

### v1 launch content (target)
| Layer | Count |
|---|---|
| Core components (P0 + P1) | ~45 |
| AI patterns | ~4 free (+ Pro pieces in progress) |
| Motion: micro | ~6 |
| Motion: showpiece | ~4 free (+ ~8 Pro ready for M8) |
| Blocks | ~4 free |

---

## 5. Figma workflow

### File setup
Start with **one library file, "Helvane — System"**, plus a separate working file per person for exploration. Split the library into Foundations / Components / Patterns later, once it gets slow (usually around 150+ components).

**Pages, in order:**
1. `Cover` (status, version, last sync date)
2. `📖 Read me` (how to use the file, naming rules, status legend)
3. `Foundations`: Colour, Type, Spacing, Radius, Elevation, Motion, Grid, Icons
4. `Components / Actions`, `/ Forms`, `/ Display`, `/ Feedback`, `/ Overlays`, `/ Navigation`, `/ Charts`
5. `AI patterns`
6. `Motion`: storyboards, keyframes and timing notes for each effect
7. `Blocks`
8. `Screens`
9. `🧪 Sandbox` (scratch work, never published)
10. `🗄 Archive`

### Variables
Variables map one to one onto the code token tiers.

| Collection | Modes | Contains |
|---|---|---|
| `primitives` | – | Colour ramps (gray/accent/status 1–12), raw spacing, raw radii |
| `theme` | `Light`, `Dark` | Semantic colours that alias primitives (`bg/surface`, `fg/muted`, …) |
| `style` | `Calm` (later `Tactile`, …) | Radius roles, border widths, control heights, font family, shadow values |
| `motion` | – | Durations and easings as documentation |

- **Components only use variables from `theme` and `style`**, never primitives and never hard-coded values.
- Variable names use `/` groups that turn into code names: `color/bg/surface` → `--hv-color-bg-surface` → `bg-surface`.
- Text styles are bound to variables for size and line height. Shadows are effect styles with variable-bound colours.
- Note: you need a paid Figma plan with enough variable modes for Light/Dark × styles. Check yours before M1.

### Component naming and variant architecture
- **The component name matches the code name:** `Button`, `Dropdown Menu / Item`.
- **Property names match prop names in code exactly:** `variant`, `size`, `tone`.
- **Property values match code values exactly:** `primary`, `secondary`, `sm`, `md`.
- `state` is a Figma-only property (`default`, `hover`, `pressed`, `focus`, `disabled`, `loading`); code handles states with CSS.
- Booleans for optional parts: `iconStart`, `iconEnd`, `description`. Instance swap for the icon itself. Text properties for labels.
- Private building blocks start with `_` (e.g. `_ButtonBase`) and are hidden from publishing.
- Layers get meaningful names (`label`, `icon-start`, `container`), never "Frame 123". This matters because Claude reads them when building.
- **Use auto layout everywhere.** Use min/max widths instead of fixed widths, so components behave like real code.

### Status and handoff
Mark each component's status in its description and with Dev Mode's **"Ready for dev"**:
- 🟡 Exploring → 🟠 In review (the other designer) → 🟢 Ready for build → ✅ Shipped (link to its docs page)

A component is **Ready for build** only when it has: every variant × size × state, light and dark versions, long-text and empty edge cases, a short usage note (when to use / when not to), and notes on any motion (what moves, how long, which easing).

### Keeping Figma and code in sync
- **Figma owns the values.** The repo's `packages/tokens/*.json` is generated from Figma variables and never edited by hand.
- **Sync flow:** you change variables in Figma → ask Claude to "sync tokens" → Claude reads the variables through the Figma connector, updates the token JSON and regenerates the CSS in a PR → the screenshot tests show every visual change → you approve the preview.
- **Token PRs never mix with component PRs**, so it's always clear what caused a visual change.
- **Drift check** at each milestone: Claude compares the Figma components to the code (names, props, values) and lists any mismatches.
- **Code Connect** (if your Figma plan includes it): links each Figma component to its code, so Dev Mode shows the real Helvane snippet. Set it up at M8 with the Pro Figma kit.

---

## 6. Development workflow

### How a component is structured
```
packages/ui/src/components/select/
├─ select.tsx            # THE component — one file, what users copy (like affectUI / shadcn)
├─ select.meta.ts        # name, category, tier (free/pro), dependencies, Figma link
├─ select.test.tsx       # behaviour + accessibility tests
└─ examples/             # small demo files used by the docs and the QA page
   ├─ default.tsx
   ├─ with-groups.tsx
   └─ ...
apps/www/content/docs/components/select.mdx   # the docs page
```
- **One file per component** that users copy. It depends only on `@helvane/core` (tokens, `cn`, hooks), Base UI and, where needed, Motion.
- The registry index, docs navigation and QA pages are **generated from the meta files**, so nobody edits a shared list by hand (no merge conflicts).

### Component API conventions
1. **Extend the native element.** A `Button` accepts every `<button>` prop. `className` is always merged with `cn()`.
2. **`ref` is a normal prop** (React 19).
3. **Standard names:** `variant`, `size`, `tone` (status colour), `disabled`, `loading`.
4. **Controlled and uncontrolled pairs:** `value` / `defaultValue` / `onValueChange`, and `open` / `defaultOpen` / `onOpenChange`.
5. **Composition over configuration.** Use small named parts (`Dialog`, `DialogTrigger`, `DialogContent`, `DialogTitle`) instead of a single component with 30 boolean props.
6. **Polymorphism through Base UI's `render` prop** (e.g. render a Button as a Next.js `Link`).
7. **Styling hooks:** `data-slot` on every part and `data-state` for state, so users can restyle without editing internals.
8. **No hard-coded text.** Built-in strings ("Close", "No results") can be overridden via props for translation.
9. **Effects share one API:** `colors`, `speed`, `quality`, `interactive`, `paused`, `className`, `children`. They also respect reduced motion automatically.
10. **Prop docs live in the code.** Every prop gets a TSDoc comment, and the docs' props table is generated from it.

### Accessibility requirements (WCAG 2.2 AA, non-negotiable)
- Every interactive component works fully with the keyboard. The keys are documented per component, following WAI-ARIA patterns.
- The focus ring is visible on keyboard focus only (`:focus-visible`), 2px, with ≥ 3:1 contrast.
- Correct roles, labels and live regions (Base UI handles most of this, and the tests verify it).
- Colour contrast per section 3. Colour is never the only signal (errors also get an icon or text).
- Targets are ≥ 24×24px. Dialogs trap and restore focus. Toasts are announced.
- `prefers-reduced-motion`: animations are reduced or replaced with fades, and effects show a still frame.
- Each component is tested with VoiceOver (Mac) before it's marked done.

### Responsive behaviour
- No fixed widths. Components fill their container, and complex ones use container queries.
- Overlays adapt: on small screens a Dialog can become full screen and a bottom Drawer is offered.
- Touch: bigger tap areas, no hover-only interactions (every hover action is also available on tap or focus).
- Visual tests run at **375px, 768px and 1280px**.

### Testing strategy
| Layer | Tool | What it catches | When |
|---|---|---|---|
| Types | TypeScript | Wrong props, broken APIs | Every PR |
| Lint | Biome | Style issues, common bugs | Every PR |
| Behaviour | Vitest + Testing Library | "Clicking Select opens the list; Esc closes it" | Every PR |
| Accessibility | axe (in unit tests) + Playwright keyboard tests | Missing labels, bad roles, broken keyboard flows | Every PR |
| Visual | Playwright screenshots of `/components` pages (every variant × state × theme × width) | Any unintended pixel change | Every PR; you approve intended changes |
| Effects performance | Playwright FPS sampling + bundle size budget per item | Janky or heavy effects | PRs that touch motion |
| Registry | Schema validation + a test install into a blank Next.js app | Broken installs | Every PR + before every release |

**Your role in testing:** open the PR's preview link, go to `/components/<component>`, and check it against Figma. That's the review that matters.

### Code quality standards
- TypeScript strict, no `any` in exported APIs.
- No component ships without tests, docs and a QA page.
- Bundle budget: core components < 5 KB gzipped each (excluding Base UI); effects < 15 KB unless documented.
- Before marking a PR ready, Claude runs its own code review pass (`/code-review`) and fixes what it finds.
- Dependencies are updated weekly by Renovate in a batched PR.

### Version control and GitHub
- `main` is always releasable and protected: required checks + 1 approval, squash merge.
- Short-lived branches (`feat/…`, `fix/…`, `docs/…`, `tokens/…`), one component or concern per branch.
- Conventional Commits power the changelogs.
- Each PR template asks for: a Figma link, a preview link to `/components/<component>`, a checklist against the definition of done, and a changeset.
- Issue templates: Bug, Component request, Design debt.

---

## 7. Documentation website

### Framework
**Next.js + Fumadocs** on Vercel. Fumadocs gives us MDX pages, sidebar navigation, ⌘K search and generated prop tables. We restyle it completely with Helvane itself, so **the site is the best demo of the library**.

### Information architecture
```
/                         Home — marketing page built entirely from Helvane blocks + effects
/docs
  Getting started         Introduction · Installation · Theming · Styles · CLI & MCP · Using with AI
  Foundations             Colour · Typography · Spacing · Radius · Elevation · Motion · Icons · Accessibility
  Components              grouped: Actions · Forms · Display · Feedback · Overlays · Navigation · Charts
  AI patterns
  Motion                  Micro-interactions · Effects (with live customise panels)
  Blocks                  (gallery, copy section)
  Screens                 (Pro gallery)
/changelog
/pricing                  (M8)
/license
/components/*                     (hidden, for review + visual tests)
```

### Template for each component page
1. **Title + one-line description**
2. **Live preview** with toolbar controls: theme (light/dark), style (once there's more than one), viewport width, replay (for motion), **Code** tab, **Copy for AI** button and **Open in v0/StackBlitz** (later)
3. **Installation**: CLI command (`npx shadcn add @helvane/select`) and manual copy
4. **Usage**: the minimal snippet
5. **Examples**: 4–8 realistic ones (sizes, states, composition, real content)
6. **When to use / When not to use** (and what to use instead)
7. **Anatomy**: labelled parts that match `data-slot` names
8. **API reference**: generated props tables per part
9. **Keyboard interactions**: table
10. **Accessibility notes**
11. **Related components**

**Effect pages also get:** a live customise panel (every prop as a slider, colour picker or toggle, with "copy these settings"), presets, and performance notes.

### Live previews and code examples
- Examples are real `.tsx` files. The same file renders the preview *and* fills the Code tab, so they can never drift apart.
- Code tabs show the user-facing import paths (`@/components/ui/select`).

### Installation docs
- Quick start with shadcn: add the Helvane registry to `components.json`, then `npx shadcn add @helvane/button`.
- Manual install: copy `@helvane/core` plus the component file.
- Setup: import `@helvane/core/styles.css`, set the theme and style attributes, fonts.
- Framework guides: Next.js, Vite, Remix/React Router, Astro.

### Search and navigation
- ⌘K search across all pages, components, props and effects (Fumadocs' built-in search).
- A sidebar grouped by category with "New" and "Pro" badges. Previous/next links at the bottom of each page.
- `llms.txt` and `llms-full.txt` for AI tools. MCP comes free, because the shadcn MCP server works with any registry configured in `components.json`.

---

## 8. Collaboration

### Roles (a suggestion; swap if it fits you better)
| Person | Leads | Also |
|---|---|---|
| **Tanishq**, *System lead* | Tokens and foundations, core components (forms, overlays, navigation), AI patterns, Figma library hygiene | Reviews Pratik's designs |
| **Pratik**, *Motion & brand lead* | Motion (micro + showpiece effects), blocks, screens, the website and brand (logo, marketing visuals) | Reviews Tanishq's designs; repo admin (owns the GitHub repo) |
| **Claude** | All code: setup, components, docs pages, tests, CI, registry, releases, token sync | Code review, drift checks, writing docs drafts |

**Decided together:** the brand, the accent colour, typefaces, the free/Pro split, pricing and anything in section 12.

### The board: GitHub Projects
One card per component or task, with these columns:
`Backlog → Designing → Design review → Ready for build → Building (Claude) → Visual QA → Done`
- **Every card has one owner.** At most 2 cards per person in "Designing" at once.
- Cards carry labels: priority (P0/P1/P2), tier (Free/Pro), area (component, motion, block, docs, infra).

### The loop for each component
1. **Design** (owner) → all variants, states, themes and usage notes in Figma.
2. **Design review** (the other designer), using a short checklist: tokens only, naming matches the conventions, edge cases covered.
3. **Mark Ready for build** → move the card.
4. **Build** (Claude, one branch per component) → code, tests, examples, docs page and a PR with a preview link.
5. **Visual QA** (the owner) → compare `/components/<component>` to Figma in both themes and at all widths, and test the keyboard. Request changes in the PR (screenshots welcome) or approve.
6. **Merge** → card to Done → Figma status ✅ with a link to the docs.

### Branching strategy
**Trunk-based:** short branches off `main` that merge back within days, never long-lived "develop" branches. No release branches until after v1. Releases are cut from `main` with tags.

### Pull requests and reviews
- **Required to merge:** all checks green + approval from the component's design owner.
- **Size:** one component per PR. Token changes are always in their own PR.
- Tokens, `core` and anything that affects every component need **both** designers to approve.
- Review comments should be specific: "radius looks like 8, Figma says 6" beats "looks off".

### How to avoid conflicting work
- **Ownership is split by area** (section 8 roles), so you rarely design the same thing.
- **Shared files are generated** (registry index, navigation, QA lists), so two PRs don't edit the same list.
- **Token changes are serialised:** only one token PR open at a time.
- **Claude sessions run one per branch;** two sessions never touch the same component.
- **A 30-minute weekly sync:** demo what shipped, look at the board together, and settle any open question in section 12.
- **A decision log** (`docs/decisions.md`): every choice gets one line with the date and the reason, so nobody re-argues it a month later.

---

## 9. Publishing

### How it's packaged
| Artifact | What | How users get it |
|---|---|---|
| **Free registry** | JSON per item (source + dependencies), generated from `packages/ui` | `npx shadcn add @helvane/button` |
| **Pro registry** | The same format, served from an endpoint that checks the licence key | `npx shadcn add @helvane-pro/flow-gradient` with `HELVANE_LICENSE_KEY` set |
| **`@helvane/core`** (npm) | `styles.css` (tokens, themes, styles), Tailwind theme, `cn()`, hooks, motion presets | Installed automatically as a dependency of any registry item |
| **Helvane CLI** (post-v1) | `npx helvane init` (sets up CSS, fonts and registries in one step) and `add` | Thin wrapper over the shadcn CLI |

Users add this to `components.json`:
```json
"registries": {
  "@helvane": "https://helvane.dev/r/{name}.json",
  "@helvane-pro": {
    "url": "https://helvane.dev/r/pro/{name}.json",
    "headers": { "Authorization": "Bearer ${HELVANE_LICENSE_KEY}" }
  }
}
```
(The domain is a placeholder until it's decided; see section 12.)

### npm publishing
- Only `@helvane/core` (and later `@helvane/cli`) go to npm, under an `@helvane` npm org created at M5.
- Publishing happens from CI only, never from a laptop. We use npm provenance so users can verify where a package came from.

### Versioning
- **`@helvane/core`** follows **semver** via Changesets: a patch fixes, a minor adds, a major breaks.
- **Registry items** always serve the latest version. Each component has a changelog entry, and breaking changes are labelled clearly with migration notes.
- **Library releases** are tagged together (`v1.0.0`, `v1.1.0`…) with one changelog page on the site.
- **Pre-1.0:** `0.x` during the private beta, where breaking changes are allowed. From 1.0, they're only allowed in majors.

### Release management
- Every PR includes a changeset (a short note on what changed).
- Changesets keeps a "Version packages" PR open. Merging it publishes to npm, tags the release and updates the changelog.
- The site (and therefore the registry) deploys on every merge to `main`.
- Cadence after launch: **monthly releases**, with hotfixes whenever needed.

### CI/CD (GitHub Actions + Vercel)
| Workflow | Trigger | Steps |
|---|---|---|
| `ci.yml` | Every PR | install (cached) → typecheck → lint → unit + accessibility tests → build registry + site → Playwright visual + keyboard tests → upload report |
| Vercel preview | Every PR | Deploys the site and posts a preview link on the PR |
| `release.yml` | Push to `main` | Changesets: open/update the version PR, or publish to npm + tag |
| `install-smoke.yml` | Nightly + before release | Creates a blank Next.js app and installs 10 random items from the live registry |
| Renovate | Weekly | Batched dependency updates |

### Pro: payments and licensing (M8)
- **Payments:** Polar (or Lemon Squeezy) acts as merchant of record and handles global VAT/GST. It issues a licence key on purchase.
- **Licence check:** the Pro registry endpoint validates the key with the payment provider, caches the result and rate-limits requests.
- **Licence terms:** unlimited personal and client projects. You can't resell or redistribute the components as a library or kit.
- **Pricing (recommendation, decided at M8):** Individual **$149–199 lifetime**, Team (10 seats) **$599–699**, regional pricing for lower-income countries, and launch pricing for the waitlist. This matches the market (affectUI, React Bits Pro, Aceternity, Magic UI).
- Accept that Pro source can be copied once someone has it; everyone in this market does. Value comes from updates, new items, the Figma kit and agent skills.

### Future maintenance
- **Monthly release** plus a short "what's new" post (good for marketing too).
- **Upgrade React, Tailwind, Base UI and Motion every quarter,** in a dedicated PR with full visual tests.
- **Deprecation policy:** deprecate in a minor release with a warning and docs note, remove in the next major.
- **A public roadmap and request board** (GitHub Discussions), where users vote on the next components.
- **Bus factor:** the docs (contributing guide, decision log, this plan) let either of you, or a new contributor, pick up any area.

---

## 10. Roadmap

**Owners:** T = Tanishq, P = Pratik, C = Claude (you review). **Both** = T + P.
**Rough pace:** ~25 design hours a week combined. Once the pipeline is running, expect **~4–6 components a week**. Durations below are estimates for planning, not deadlines.

### Dependency overview
```
M0 Repo & tooling (C) ─────────────┐
                                   ├─► M2 Pipeline proof ─► M3 Core components ─┐
M1 Design language (Both) ─────────┘          │                                 ├─► M5 Docs + distribution ─► M6 Private beta ─► M7 Public v1.0 ─► M8 Pro ─► M9 Second style
                                              └─► M4 Motion + AI layer (P) ─────┘
```
M3 and M4 run **in parallel**: Tanishq on core components, Pratik on motion and AI.

---

### M0: Repo and tooling (~1 week, runs alongside M1)
**Goal:** an empty but complete monorepo where every check runs.

| ID | Task | Owner | Depends on | Deliverable |
|---|---|---|---|---|
| M0.1 | Scaffold monorepo (pnpm, Turborepo, TS, Biome, shared config) | C | – | `pnpm i && pnpm check` passes |
| M0.2 | `apps/www` with Next.js + Fumadocs, unstyled | C | M0.1 | Site runs locally |
| M0.3 | `packages/tokens` pipeline (JSON → CSS + Tailwind theme), with placeholder tokens | C | M0.1 | `pnpm build:tokens` produces `styles.css` |
| M0.4 | `packages/registry` build (→ shadcn registry JSON) | C | M0.1 | `public/r/*.json` validates |
| M0.5 | Testing setup: Vitest, axe, Playwright + `/components` route | C | M0.2 | Sample test passes in CI |
| M0.6 | GitHub: CI workflow, branch protection, PR/issue templates, labels, Projects board | C (+ P as repo admin) | M0.1 | First PR goes green |
| M0.7 | Vercel project linked; preview deploys on PRs | P (account) + C | M0.2 | Preview link on PR |
| M0.8 | Contributing guide + decision log | C | – | `CONTRIBUTING.md`, `docs/decisions.md` |

**Definition of done:** opening a PR runs every check and posts a preview link. A dummy component flows from source to registry JSON to a docs page to a QA page.

---

### M1: Design language (~3–4 weeks)
**Goal:** Helvane's look is decided and lives as Figma variables.

| ID | Task | Owner | Depends on | Deliverable |
|---|---|---|---|---|
| M1.1 | Moodboard + 3 quick "style tiles" exploring Calm/precise (type, colour, density) | Both | – | Figma page; pick one direction together |
| M1.2 | Brand basics: logo/wordmark, accent colour, neutral tint | P | M1.1 | Logo + accent decided |
| M1.3 | Typefaces + type scale (licensing checked for web + Figma + redistribution in a kit) | T | M1.1 | Text styles in Figma |
| M1.4 | Colour ramps (neutral, accent, status) in light + dark, contrast-checked | T | M1.2 | `primitives` + `theme` collections |
| M1.5 | Spacing, radius roles, elevation, control sizes, focus ring | T | M1.1 | `style` collection (Calm mode) |
| M1.6 | Motion principles + tokens (durations, easings, "how Calm moves") | P | M1.1 | Motion page with 3–4 reference animations |
| M1.7 | Figma library file set up per section 5 (pages, read-me, status legend) | T | – | Published library |
| M1.8 | Foundations review: build 3 test compositions (a settings card, a pricing card, a chat panel) using only the tokens | Both | M1.3–M1.6 | Proof the language holds together |

**Definition of done:** all foundations are variables (no loose values). Light and dark both pass contrast. Both of you sign off on the three test compositions.

---

### M2: Pipeline proof (~2–3 weeks)
**Goal:** prove the whole Figma → code → docs loop on 5 components before scaling up.

| ID | Task | Owner | Depends on | Deliverable |
|---|---|---|---|---|
| M2.1 | First real token sync from Figma → `packages/tokens` | C | M0.3, M1 | Token PR with generated CSS |
| M2.2 | `@helvane/core`: `cn()`, `useReducedMotion`, `useControllableState`, base styles | C | M2.1 | Package builds |
| M2.3 | Design: Button, Input, Badge, Card, Dialog | T | M1 | 5 components "Ready for build" |
| M2.4 | Build those 5 with tests, examples and QA pages | C | M2.2, M2.3 | 5 merged PRs |
| M2.5 | Docs: component page template + Getting started (draft) + Foundations pages | C (P reviews look) | M2.4 | Live on preview |
| M2.6 | Visual QA retro: what slowed us down? Adjust the checklists | Both + C | M2.4 | Updated DoD/checklists |

**Definition of done:** 5 components meet the full **component definition of done** (below), and the loop takes under a week from "Ready for build" to "Done".

---

### M3: Core components (~8–10 weeks, in parallel with M4)
**Goal:** all P0 + P1 core components (sections 4.1–4.6 plus Sparkline), about 45.

Suggested build order (later components reuse earlier ones):
1. **Base:** Separator, Kbd, Spinner, Skeleton, Avatar, Icon Button, Tooltip
2. **Forms:** Field, Textarea, Checkbox, Radio Group, Switch, Select
3. **Overlays:** Popover, Dropdown Menu, Alert Dialog, Toast, Alert
4. **Navigation:** Tabs, Accordion, Breadcrumb, Pagination, Scroll Area
5. **Advanced:** Combobox, Calendar → Date Picker, Slider, Number Field, OTP, File Upload, Drawer, Context Menu, Hover Card, Command Palette
6. **Composite:** Table, List, Empty State, Stat tile, Code Block, Banner, Progress, Toggle Group, Button Group, Copy Button
7. **Shell:** Sidebar, Navigation Menu, Sparkline

| ID | Task | Owner | Depends on | Deliverable |
|---|---|---|---|---|
| M3.x | Design each component | T (P helps with batch 6–7) | M2 | Ready for build |
| M3.x | Build each component | C | that component's design | Merged PR |
| M3.y | Drift check, Figma vs code | C | end of each batch | Mismatch list → fixed |
| M3.z | Composition test pages: a settings page, a data page, a form flow built only from Helvane | C, reviewed by Both | batch 5 | Proof it works as a system |

**Definition of done:** every component meets the component DoD, and the three composition pages look right in both themes at all widths.

---

### M4: Motion + AI layer (~8–10 weeks, in parallel with M3)
**Goal:** the expressive layer that makes Helvane different.

| ID | Task | Owner | Depends on | Deliverable |
|---|---|---|---|---|
| M4.1 | Shared effect foundation: a base hook for canvas/WebGL (resize, pause off-screen, DPR/quality, reduced-motion still frame) + the customise-panel docs component | C | M2 | `useEffectCanvas` + panel |
| M4.2 | Micro-motion: Animated Number, Text Reveal, Text Shuffle, Shimmer Text, Marquee | P → C | M1.6 | 5 effects |
| M4.3 | Concept 10–14 showpiece effects (storyboards and timing), then pick the best 12. Kill anything that feels familiar. | P | M1 | Effect shortlist |
| M4.4 | Build 12 showpiece effects (4 free, 8 Pro-ready) | C | M4.1, M4.3 | 12 effects with panels |
| M4.5 | AI patterns: Prompt Composer (basic), Message Thread, Streaming Text, Thinking Trace | T or P → C | M3 batch 3 | 4 patterns |
| M4.6 | 4 free blocks: Hero, Features, CTA, Footer | P → C | M4.4 + M3 batch 4 | 4 blocks |

**Definition of done:** every effect runs at ≥ 55 fps on a mid-range laptop at default quality, has a reduced-motion still frame and passes the "screenshot-worthy" test (both of you agree it's new).

---

### M5: Docs site + distribution (~3–4 weeks; can start during M3)
| ID | Task | Owner | Depends on | Deliverable |
|---|---|---|---|---|
| M5.1 | Design the docs site: layout, nav, page template, preview toolbar | P | M1 | Figma screens |
| M5.2 | Build the docs site design | C | M5.1, M0.2 | Restyled site |
| M5.3 | Fill in all component, motion and foundations pages | C (T/P review usage notes) | M3, M4 | Complete docs |
| M5.4 | Search, llms.txt, "Copy for AI", MCP instructions | C | M5.2 | Working ⌘K + AI docs |
| M5.5 | Registry live at the real domain; install smoke tests | C | domain decided (Q3) | `npx shadcn add @helvane/button` works |
| M5.6 | Publish `@helvane/core` 0.x to npm via CI | C (P creates npm org) | M2.2 | Package on npm |
| M5.7 | Home page built from Helvane blocks and effects | P → C | M4.6 | Landing page |

**Definition of done:** a stranger can go from the home page to a working Helvane component in a fresh Next.js app in under 5 minutes, using only the docs.

---

### M6: Private beta (~2–3 weeks)
| ID | Task | Owner | Depends on | Deliverable |
|---|---|---|---|---|
| M6.1 | Invite 10–20 developers and designers (friends, Twitter/X, Discord) | Both | M5 | Beta group |
| M6.2 | Feedback form + a 15-min call with 5 of them | Both | M6.1 | Feedback list |
| M6.3 | Fix the top issues; freeze the APIs for 1.0 | C (+ T/P for design fixes) | M6.2 | 1.0 release candidate |
| M6.4 | Pro waitlist page + email capture | P → C | M5.7 | Waitlist live |

**Definition of done:** no open P0 bugs, and at least 5 beta users have built a real screen with Helvane.

---

### M7: Public launch v1.0
| ID | Task | Owner | Depends on | Deliverable |
|---|---|---|---|---|
| M7.1 | Launch assets: demo video, 10 screenshots, social posts | P | M6 | Asset kit |
| M7.2 | Release `v1.0.0`, with the changelog and a "what's in v1" page | C | M6.3 | Tagged release |
| M7.3 | Launch on X, Product Hunt, Reddit (r/reactjs, r/webdev), Hacker News (Show HN) and designer communities | Both | M7.1, M7.2 | Launch day |
| M7.4 | Watch issues and fix fast for 2 weeks | C + Both | M7.3 | Patch releases |

**Definition of done:** v1.0 is public, the free registry is live, the waitlist is collecting emails, and no install-breaking bugs are open.

---

### M8: Pro launch v1.1 (~6–8 weeks after v1.0)
| ID | Task | Owner | Depends on | Deliverable |
|---|---|---|---|---|
| M8.1 | Decide pricing and licence terms | Both | waitlist size/feedback | Pricing page copy |
| M8.2 | Payment provider + licence keys + Pro registry endpoint | C (P sets up the account) | M8.1 | Purchase → key → install works |
| M8.3 | Pro content: 8 effects (from M4), Data Table+, charts, Pro AI patterns, 20+ blocks, 5+ screens | Both → C | M7 | Pro catalogue |
| M8.4 | Pro Figma kit (cleaned-up library + Code Connect if your plan allows) | T | M3 | Figma kit file |
| M8.5 | Agent skills for Pro (build pages from screens, apply your brand) | C | M8.3 | Skills installable with a key |
| M8.6 | Pricing page, licence page, account/download area | P → C | M8.2 | Pages live |

**Definition of done:** a real customer can buy, install a Pro item with their key and get the Figma kit, end to end, with tax handled.

---

### M9: Second style v1.2
| ID | Task | Owner | Depends on | Deliverable |
|---|---|---|---|---|
| M9.1 | Choose a style (Tactile or Editorial) based on user feedback | Both | M7 feedback | Decision |
| M9.2 | Add the style mode in Figma: values + per-component overrides | T + P | M9.1 | `style` collection, new mode |
| M9.3 | Style switcher in the docs + `data-style` CSS | C | M9.2 | Switcher live |
| M9.4 | Visual tests across both styles | C | M9.3 | Baselines updated |

---

### Component definition of done (applies to every component, effect and block)
- [ ] **Figma:** all variants × sizes × states, light + dark, edge cases; usage note; status 🟢
- [ ] **Code** matches Figma (names, props, values) and uses only tokens, no hard-coded values
- [ ] **API** follows the section 6 conventions; every prop has a TSDoc comment
- [ ] **Keyboard** works per the documented key table; checked with VoiceOver
- [ ] **Automated checks** green: types, lint, behaviour tests, axe, visual baselines (light/dark × 375/768/1280)
- [ ] **Reduced motion** respected
- [ ] **Docs page** complete (all 11 template sections), with realistic examples
- [ ] **Registry** entry builds and installs in the smoke test
- [ ] **Changeset** added
- [ ] **Visual QA** approved by the design owner on the preview link

---

## 11. Essential for v1 vs later

| In v1.0 (essential) | v1.1 (Pro) | Later |
|---|---|---|
| Calm style, light + dark | Payments + licence keys | Second and third styles + switcher (v1.2+) |
| ~45 core components | Pro registry | Own CLI (`npx helvane init`) |
| ~6 micro-motion + ~4 free showpiece effects | ~8+ Pro effects | Own icon set |
| ~4 basic AI patterns | Advanced AI patterns | Open in v0 / StackBlitz |
| ~4 free blocks | 20+ blocks, 5+ screens | Templates (full starter apps) |
| Docs site with search, previews, customise panels | Pro Figma kit + agent skills | Charts beyond the Pro basics |
| Free registry, MCP, llms.txt | Pricing, licence, account pages | RTL + i18n audit, Vue/other frameworks (only if demand) |
| `@helvane/core` on npm | Data Table+, charts | Visual editor for effects |
| CI, visual tests, releases | | Community contributions program |

---

## 12. Open decisions (the ones that need you)

| # | Question | Needed by | Notes |
|---|---|---|---|
| Q1 | Do the roles in section 8 suit you two? | Before M0 | Easy to swap |
| Q2 | Is "Helvane" final? | M1.2 | Check npm `@helvane`, the GitHub org, social handles and trademark conflicts |
| Q3 | Domain (helvane.dev / .com / .design / …) | M5.5 | Needed for the registry URLs |
| Q4 | Accent colour + neutral tint (cool vs warm) | M1.2 / M1.4 | Biggest single brand decision |
| Q5 | Typefaces, and their licence for web + a Figma kit | M1.3 | Free (Google/Fontshare) is simpler for a kit we sell |
| Q6 | Move the repo to a `helvane` GitHub org? | M0.6 | Cleaner for a product; Pratik owns the repo today |
| Q7 | Pricing + licence terms | M8.1 | Recommendation in section 9 |
| Q8 | Which second style? | M9.1 | Decide from user feedback |

---

## 13. The next three actions

1. **Both:** read this plan, then mark up anything you'd change. In particular, answer Q1, Q2 and Q6.
2. **Claude:** start **M0**: scaffold the monorepo, CI, the docs shell and the token pipeline (no components yet).
3. **Both:** start **M1.1**: a moodboard and three Calm/precise style tiles in Figma. Share the file link with Claude so it can read the variables once they exist.
