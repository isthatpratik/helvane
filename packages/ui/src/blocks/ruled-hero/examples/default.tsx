import { cn } from "@helvane/core";
import { ArrowRight, CircleAlert, CircleCheck, GitBranch, RefreshCw } from "runeicons-react";
import { RuledHero, type RuledHeroProps } from "../ruled-hero";

type Status = "ready" | "building" | "failed";

const deploys: { branch: string; title: string; commit: string; time: string; status: Status; duration: string }[] = [
  { branch: "feat/usage-alerts", title: "Email owners when usage passes 80%", commit: "a41f9c2", time: "2 min ago", status: "building", duration: "0:47" },
  { branch: "fix/invoice-rounding", title: "Round tax per line, not per invoice", commit: "7d03be1", time: "18 min ago", status: "ready", duration: "1:12" },
  { branch: "chore/node-22", title: "Move build images to Node 22", commit: "e95a018", time: "41 min ago", status: "failed", duration: "2:03" },
  { branch: "feat/sso-okta", title: "Add Okta as an SSO provider", commit: "3bc7f40", time: "1 h ago", status: "ready", duration: "1:31" },
];

const STATUS: Record<Status, { label: string; icon: typeof CircleCheck; className: string }> = {
  ready: { label: "Ready", icon: CircleCheck, className: "bg-tone-success-fill text-tone-success-fg" },
  building: { label: "Building", icon: RefreshCw, className: "bg-tone-accent-fill text-tone-accent-fg" },
  failed: { label: "Failed", icon: CircleAlert, className: "bg-tone-danger-fill text-tone-danger-fg" },
};

/** A faux preview-deploys panel, drawn only with tokens. Decorative, so it is hidden from screen readers. */
function DeploysPanel() {
  return (
    <div aria-hidden className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
      <div className="flex items-center justify-between gap-4 border-border border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-fg-faint" />
          <span className="size-2 rounded-full bg-fg-faint" />
          <span className="size-2 rounded-full bg-fg-faint" />
          <span className="title-4 ml-2">Previews</span>
        </div>
        <span className="label-mono text-fg-subtle">tessel / web</span>
      </div>
      <ul className="divide-y divide-border">
        {deploys.map((d) => {
          const s = STATUS[d.status];
          const Icon = s.icon;
          return (
            <li key={d.commit} className="flex items-center gap-4 px-4 py-3">
              <span className={cn("caption-4 flex shrink-0 items-center gap-1.5 @lg:w-24 rounded-inner px-2 py-1", s.className)}>
                <span aria-hidden className="inline-flex shrink-0">
                  <Icon size={14} />
                </span>
                {s.label}
              </span>
              <div className="min-w-0 flex-1">
                <p className="title-4 truncate">{d.title}</p>
                <p className="caption-5 flex items-center gap-1.5 text-fg-muted">
                  <span aria-hidden className="inline-flex shrink-0">
                    <GitBranch size={14} />
                  </span>
                  <span className="truncate font-mono">{d.branch}</span>
                </p>
              </div>
              <span className="caption-5 hidden font-mono text-fg-subtle tabular-nums @xl:inline">{d.commit}</span>
              <span className="caption-5 hidden w-12 text-right font-mono text-fg-subtle tabular-nums @2xl:inline">{d.duration}</span>
              <span className="caption-5 hidden w-20 text-right text-fg-subtle @lg:inline">{d.time}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function RuledHeroDefault(props: Partial<RuledHeroProps>) {
  return (
    <RuledHero
      eyebrow="Tessel · Preview deploys"
      title="Preview every pull request"
      titleMuted="before it reaches main."
      description="Tessel builds a live copy of your app for each branch in about 70 seconds. Reviewers click a link instead of pulling code."
      primaryAction={{ label: "Deploy your first preview", href: "#start", icon: <ArrowRight size={16} /> }}
      secondaryAction={{ label: "Read the docs", href: "#docs" }}
      visual={<DeploysPanel />}
      {...props}
    />
  );
}
