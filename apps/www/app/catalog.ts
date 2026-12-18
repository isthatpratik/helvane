/** Every component on the site, in the order the home page and the QA pages list them. */

export type CategoryId = "ai" | "motion" | "effects" | "blocks" | "charts";

export interface CatalogItem {
  slug: string;
  name: string;
  category: CategoryId;
  /** One sentence: what it is for. */
  summary: string;
}

export const CATEGORIES: { id: CategoryId; name: string; summary: string }[] = [
  { id: "ai", name: "AI patterns", summary: "Show what an agent is doing, ask before it acts, and explain how it got there." },
  { id: "motion", name: "Motion", summary: "Small moves for numbers, labels and waiting. Each one has a still state for reduced motion." },
  { id: "effects", name: "Effects", summary: "Canvas backgrounds and surfaces that pause off-screen and in hidden tabs, with a quality setting on each." },
  { id: "blocks", name: "Blocks", summary: "Page sections for the site that sells your product, on the same tokens as the app." },
  { id: "charts", name: "Charts", summary: "Plain SVG data views with keyboard focus, hidden data tables and their own colour set." },
];

export const CATALOG: CatalogItem[] = [
  { slug: "issue-stack", name: "Issue Stack", category: "ai", summary: "A deck of the issues your agents are on, moving on by itself." },
  { slug: "approval-gate", name: "Approval Gate", category: "ai", summary: "An agent asks before it acts. Hold to approve, so nothing ships by accident." },
  { slug: "tool-call-ledger", name: "Tool Call Ledger", category: "ai", summary: "Every tool an agent ran, with status, duration and output on demand." },
  { slug: "reasoning-trace", name: "Reasoning Trace", category: "ai", summary: "The steps behind an answer, streamed on a rail and folded when done." },
  { slug: "phase-ticker", name: "Phase Ticker", category: "ai", summary: "One line for a long task: phases on a ruled track and an honest timer." },
  { slug: "dither-wave", name: "Dither Wave", category: "motion", summary: "A halftone wave that carries a card from one state to the next." },
  { slug: "scramble-label", name: "Scramble Label", category: "motion", summary: "Text that settles from glyphs when its value changes." },
  { slug: "rolling-counter", name: "Rolling Counter", category: "motion", summary: "Odometer digits for live numbers. Digits that stay the same stay still." },
  { slug: "dot-matrix-loader", name: "Dot Matrix Loader", category: "motion", summary: "One loader on a small dot grid, with patterns you can write yourself." },
  { slug: "copy-chip", name: "Copy Chip", category: "motion", summary: "A key, command or ID you can copy, with a fallback when the clipboard says no." },
  { slug: "route-grid", name: "Route Grid", category: "effects", summary: "Signals that travel a dot grid at right angles, like traces on a board." },
  { slug: "grain-field", name: "Grain Field", category: "effects", summary: "Slow noise clouds in your theme colours, under a fine film grain." },
  { slug: "halftone-avatar", name: "Halftone Avatar", category: "effects", summary: "The same name always draws the same dot portrait. No uploads needed." },
  { slug: "edge-frost", name: "Edge Frost", category: "effects", summary: "A progressive blur where a list scrolls under a header or a footer." },
  { slug: "plan-matrix", name: "Plan Matrix", category: "blocks", summary: "Pricing plans and a comparison table that can show only what differs." },
  { slug: "ruled-hero", name: "Ruled Hero", category: "blocks", summary: "A hero on a hairline grid with ruler ticks, for a product shown as it is." },
  { slug: "index-footer", name: "Index Footer", category: "blocks", summary: "A large-type footer with a link index, a status line and a dot band." },
  { slug: "metric-delta", name: "Metric Delta", category: "charts", summary: "A KPI with its change, its range and a sparkline against last period." },
  { slug: "gapped-donut", name: "Gapped Donut", category: "charts", summary: "Part to whole, with a legend you can walk with the arrow keys." },
];

export const REPO_URL = "https://github.com/isthatpratik/helvane";

export function findItem(slug: string) {
  const index = CATALOG.findIndex((item) => item.slug === slug);
  return { item: CATALOG[index], prev: CATALOG[index - 1], next: CATALOG[index + 1] };
}
