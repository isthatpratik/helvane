import { cn } from "@helvane/core";
import { type BentoFeature, FeatureBento, type FeatureBentoProps } from "../feature-bento";

/* Small illustrations drawn with tokens only. They are decorative, so each one is `aria-hidden`. */

const previews = [
  { branch: "feat/usage-alerts", url: "usage-alerts.tessel.app", state: "Building" },
  { branch: "fix/invoice-rounding", url: "invoice-rounding.tessel.app", state: "Ready" },
  { branch: "feat/sso-okta", url: "sso-okta.tessel.app", state: "Ready" },
];

function BranchRows() {
  return (
    <ul aria-hidden className="flex flex-col divide-y divide-border border-border border-y">
      {previews.map((p) => (
        <li key={p.branch} className="flex items-center gap-3 py-2.5">
          <span className={cn("size-1.5 shrink-0 rounded-full", p.state === "Ready" ? "bg-fg-faint" : "bg-fg")} />
          <span className="caption-5 min-w-0 flex-1 truncate font-mono text-fg">{p.branch}</span>
          <span className="caption-5 hidden min-w-0 truncate font-mono text-fg-subtle @lg:inline">{p.url}</span>
          <span className="label-mono w-16 shrink-0 text-right text-fg-muted">{p.state}</span>
        </li>
      ))}
    </ul>
  );
}

/** A tick meter: 28 ticks, 19 filled. The only accent among the cell visuals. */
function TickMeter() {
  return (
    <div aria-hidden className="flex flex-col gap-2">
      <div className="flex h-8 items-end gap-0.5">
        {Array.from({ length: 28 }, (_, i) => (
          <span key={i} className={cn("h-full flex-1 rounded-full", i < 19 ? "bg-accent" : "bg-fg-faint")} />
        ))}
      </div>
      <div className="label-mono flex justify-between text-fg-subtle tabular-nums">
        <span>0:47</span>
        <span>1:10</span>
      </div>
    </div>
  );
}

/** Two dot tiles. The second one differs in four dots. */
function DiffTiles() {
  const changed = new Set([9, 10, 16, 17]);
  return (
    <div aria-hidden className="grid grid-cols-2 gap-3">
      {["Main", "Branch"].map((label, tile) => (
        <div key={label} className="flex flex-col gap-2">
          <div className="grid grid-cols-7 gap-1 rounded-inner border border-border p-2">
            {Array.from({ length: 28 }, (_, i) => (
              <span
                key={i}
                className={cn("aspect-square rounded-full", tile === 1 && changed.has(i) ? "bg-fg" : "bg-fg-faint")}
              />
            ))}
          </div>
          <span className="label-mono text-fg-subtle">{label}</span>
        </div>
      ))}
    </div>
  );
}

function CommentPin() {
  return (
    <div aria-hidden className="flex items-start gap-3">
      <span className="caption-4 grid size-6 shrink-0 place-items-center rounded-full rounded-bl-none bg-fg text-bg tabular-nums">3</span>
      <div className="flex min-w-0 flex-1 flex-col gap-1 rounded-control border border-border bg-surface px-3 py-2">
        <span className="caption-4">Noor Haddad</span>
        <span className="caption-5 text-fg-muted">The total wraps under 360px. Can we shorten the label?</span>
      </div>
    </div>
  );
}

/** Capsule bars for one week. One column carries the accent. */
function WeekBars() {
  const days = [
    { d: "Mon", v: 46 },
    { d: "Tue", v: 62 },
    { d: "Wed", v: 88 },
    { d: "Thu", v: 54 },
    { d: "Fri", v: 71 },
    { d: "Sat", v: 26 },
    { d: "Sun", v: 22 },
  ];
  return (
    <div aria-hidden className="grid grid-cols-7 gap-2">
      {days.map((day) => (
        <div key={day.d} className="flex flex-col items-center gap-2">
          <div className="flex h-16 w-full items-end rounded-full bg-tone-neutral-fill">
            <span
              className={cn("w-full rounded-full", day.d === "Wed" ? "bg-fg" : "bg-fg-faint")}
              style={{ height: `${day.v}%` }}
            />
          </div>
          <span className="label-mono text-fg-subtle">{day.d.slice(0, 1)}</span>
        </div>
      ))}
    </div>
  );
}

export const features: BentoFeature[] = [
  {
    id: "previews",
    eyebrow: "Previews",
    title: "A live URL for every branch",
    description: "Push a branch and Tessel builds it. The link goes on the pull request, so reviewers open the app, not the diff.",
    visual: <BranchRows />,
    span: "two-thirds",
    href: "#previews",
  },
  {
    id: "speed",
    eyebrow: "Build time",
    title: "Ready in about 70 seconds",
    description: "Tessel caches dependencies per branch and rebuilds only what changed.",
    visual: <TickMeter />,
    href: "#speed",
  },
  {
    id: "diffs",
    eyebrow: "Visual diffs",
    title: "See what moved",
    description: "Each preview is compared with main, page by page. Changed areas are marked.",
    visual: <DiffTiles />,
    href: "#visual-diffs",
  },
  {
    id: "comments",
    eyebrow: "Comments",
    title: "Comment on the page itself",
    description: "Click any element to leave a note. It syncs to the pull request thread.",
    visual: <CommentPin />,
    href: "#comments",
  },
  {
    id: "usage",
    eyebrow: "Usage",
    title: "Build minutes you can read",
    description: "One view per workspace shows where the minutes went, day by day.",
    visual: <WeekBars />,
    href: "#usage",
  },
];

export default function FeatureBentoDefault(props: Partial<FeatureBentoProps>) {
  return (
    <FeatureBento
      eyebrow="What you get"
      title="Review the product,"
      titleMuted="not the diff."
      description="Five parts that work together from the first push. Each one is on by default and needs no setup."
      features={features}
      {...props}
    />
  );
}
