# Helvane

A calm, precise design system for React: app components, AI patterns and showpiece motion in one consistent style.

Status: early (milestone M0). 43 components are ready for review, in five groups: AI patterns, motion, effects, blocks and charts.

## Run it

```sh
corepack enable
pnpm install
pnpm dev
```

Then open http://localhost:3100. The home page shows every component live. Each component also has a specimen page with a live preview, code, install steps and its parts at `http://localhost:3100/components/<name>`, for example:

- http://localhost:3100/components/issue-stack
- http://localhost:3100/components/dither-wave
- http://localhost:3100/components/approval-gate

The full list is in [apps/www/app/catalog.ts](apps/www/app/catalog.ts).

## Use a component in your app

The registry (`npx shadcn add @helvane/...`) is not ready yet. Until then, copy the files by hand:

1. Install the dependencies: `react@19`, `tailwindcss@4`, `clsx`, `tailwind-merge`, `motion` and `@phosphor-icons/react`.
2. Copy [packages/core/src/styles.css](packages/core/src/styles.css) into your project and import it after Tailwind:

   ```css
   @import "tailwindcss";
   @import "./helvane.css";
   ```

3. Copy `cn()` and `EASE_STANDARD` from [packages/core/src/index.ts](packages/core/src/index.ts). Then change the `@helvane/core` import in the component to point at your copy.
4. Copy the component file, for example [packages/ui/src/ai/issue-stack/issue-stack.tsx](packages/ui/src/ai/issue-stack/issue-stack.tsx).
5. To use dark mode, set `class="dark"` or `data-theme="dark"` on `<html>` or on any ancestor.

The specs for each component are in [docs/components/](docs/components/).

## Docs

- [PRODUCT.md](PRODUCT.md): what Helvane is and who it is for
- [DESIGN.md](DESIGN.md): tokens, type, motion and accessibility rules
- [AGENTS.md](AGENTS.md): how to work in this repo
- [docs/execution-plan.md](docs/execution-plan.md): the full plan and roadmap
