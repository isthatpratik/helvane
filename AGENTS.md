# Rules for working in this repo

These rules apply to people and AI agents. Read [PRODUCT.md](PRODUCT.md) for what Helvane is and [DESIGN.md](DESIGN.md) for the visual rules. The full plan is in [docs/execution-plan.md](docs/execution-plan.md).

## Setup

- Node 22 or later, pnpm 10 (pinned in `package.json`). Run `corepack enable` once.
- `pnpm install` installs all workspaces.
- `pnpm dev` starts the site at http://localhost:3100. Component pages are at `/components/<component>`.
- `pnpm typecheck` checks all packages. `pnpm build` builds the site.
- Next.js in `apps/www` is a new major version. Read [apps/www/AGENTS.md](apps/www/AGENTS.md) before you change Next.js code.

## Layout

```
apps/www/                 Next.js site: home page, /components index and one page per component
packages/core/            @helvane/core: tokens (styles.css), cn(), EASE_STANDARD
packages/ui/src/ai/       AI patterns (issue-stack)
packages/ui/src/motion/   Motion effects (dither-wave)
docs/                     Execution plan and per-component specs
```

## Rules for components

1. **One file per component.** It depends only on React, `@helvane/core`, and where needed `motion` and `runeicons-react` (see Icons in DESIGN.md). Base UI is the planned behaviour layer for core components.
2. **Semantic tokens only.** No raw colours, no Tailwind palette colours, no arbitrary pixel values when a token or scale step exists. See [DESIGN.md](DESIGN.md).
3. **API conventions:** extend the native element's props, merge `className` with `cn()`, `ref` is a normal prop (React 19), and use `value` / `defaultValue` / `onValueChange` for controlled state. Every prop has a TSDoc comment.
4. **Styling hooks:** `data-slot` on every part, `data-state` for state.
5. **Accessibility is required:** keyboard support, visible `:focus-visible` ring, correct roles and labels, reduced motion respected.
6. **Performance:** animate `transform` and `opacity`. Pause effects off-screen and in hidden tabs. Do not set React state in a frame loop. Bundle budget: under 5 KB gzipped per core component, under 15 KB per effect.
7. **Realistic demo content.** No lorem ipsum.
8. **Original work.** Reference sites show patterns and a quality bar. Do not copy another library's code, names or exact look.
9. Each new component ships with: the component file, `examples/default.tsx`, a QA page at `apps/www/app/components/<name>/page.tsx` with its `layout.tsx` (see DESIGN.md section 4), an entry in `apps/www/app/catalog.ts`, a link on the home page, an export in `packages/ui/package.json`, and a spec in `docs/components/<name>.md`.

## Rules for changes

- **Do not change visuals by accident.** A refactor or performance change must leave the rendered UI the same. Check the QA pages in light and dark before and after.
- Token changes go in their own PR, never mixed with component changes.
- Name the cause before a performance fix, and measure before and after. Do not add code for a gain you cannot show.
- Run `pnpm typecheck` before you commit.
- Branches: `type/short-name` (for example `feat/prompt-composer`). Commits: Conventional Commits (for example `feat(issue-stack): add keyboard hints`).
- `main` must always build.

## Writing

Write docs, comments and UI copy in plain English: short sentences, active voice, one term for one concept. Use sentence case for labels. Address the reader as "you".
