# Helvane: product

Helvane is a calm, precise design system for React. It covers the product and the page that sells it: app components, AI patterns and showpiece motion, all in one consistent style.

The full plan, with the roadmap and open decisions, is in [docs/execution-plan.md](docs/execution-plan.md). This file is the short version. If the two disagree, the execution plan wins. Then update this file.

## Who it is for

- **Primary:** developers and small teams who build SaaS or AI products with React and Tailwind. They care about craft but do not have a designer.
- **Secondary:** designers and agencies who want a Figma kit that matches the code exactly (Pro).

## What Helvane must be known for

1. **Coherence.** Any two Helvane pieces look like they belong together.
2. **App-grade depth.** Real states, keyboard support and realistic demo content. No lorem ipsum.
3. **Motion that behaves.** Every effect has a still frame for reduced motion, pauses when off-screen, and has a quality setting.
4. **Figma and code parity.** Names, props and values match one to one.
5. **AI-ready.** Install through a shadcn-compatible registry, CLI or MCP. Docs have `llms.txt` and a "Copy for AI" button.

## Scope

| Layer | Examples | Where in the repo |
|---|---|---|
| Core components | Button, Input, Dialog, Tabs | `packages/ui/src/components/` (planned) |
| AI patterns | Issue Stack, Approval Gate, Tool Call Ledger, Reasoning Trace, Phase Ticker | `packages/ui/src/ai/` |
| Motion: micro | Scramble Label, Rolling Counter, Dot Matrix Loader, Copy Chip | `packages/ui/src/motion/` |
| Motion: showpiece and effects | Dither Wave, Route Grid, Grain Field, Halftone Avatar, Edge Frost | `packages/ui/src/motion/`, `packages/ui/src/components/` |
| Blocks | Ruled Hero, Plan Matrix, Index Footer | `packages/ui/src/blocks/` |
| Charts | Metric Delta, Gapped Donut | `packages/ui/src/charts/` |
| Screens (Pro) | AI chat app, settings | `packages/ui/src/screens/` (planned) |

## Free and Pro

The rule: **the system is free; the depth is paid.** The free tier must be good enough that people adopt it. Pro must be clearly worth the money. See section 1 of the execution plan for the split.

## What we will not do (for now)

- Vue, Svelte or plain-HTML versions.
- A visual page builder.
- Our own icon set before v1.
- Familiar clichés: spotlight cards, beam borders, shimmer buttons and globes. Use them only for a genuinely new take.
- Copies of other libraries' components. References show patterns and a quality bar. Every Helvane piece is its own design.

## Status (2026-12-18)

- Milestone M0 (repo and tooling) is in progress. Theme pass 1 (warm paper and ink, one lime accent) is in code. Figma takes over the values at M1.
- 43 components ship as pages at `/components/<name>`, each with a spec in `docs/components/`. The home page shows a curated set live; `/components` lists all of them.
- Icons: Rune Icons (`runeicons-react`).
- Not yet set up: Turborepo, Biome, tests, the registry build and CI.
