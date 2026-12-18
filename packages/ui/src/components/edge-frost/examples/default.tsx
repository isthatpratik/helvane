"use client";

import { EdgeFrost, type EdgeFrostProps } from "@helvane/ui/components/edge-frost";

type Kind = "New" | "Improved" | "Fixed";

const KIND_TONE: Record<Kind, string> = {
  New: "bg-tone-accent-fill text-tone-accent-fg",
  Improved: "bg-tone-info-fill text-tone-info-fg",
  Fixed: "bg-tone-neutral-fill text-tone-neutral-fg",
};

const RELEASES: { version: string; date: string; items: { kind: Kind; text: string }[] }[] = [
  {
    version: "2.8.0",
    date: "Dec 16, 2026",
    items: [
      { kind: "New", text: "Approval gates pause an agent before it merges, deploys or sends email." },
      { kind: "Improved", text: "Run logs load 3× faster on workspaces with more than 10,000 runs." },
      { kind: "Fixed", text: "The diff viewer no longer drops the last line of files without a newline." },
    ],
  },
  {
    version: "2.7.2",
    date: "Dec 9, 2026",
    items: [
      { kind: "Fixed", text: "Webhook retries now respect the Retry-After header from your server." },
      { kind: "Fixed", text: "Time zones in the audit export match the workspace setting." },
    ],
  },
  {
    version: "2.7.0",
    date: "Dec 2, 2026",
    items: [
      { kind: "New", text: "Tool call ledger: see every call an agent made, with inputs, outputs and cost." },
      { kind: "Improved", text: "Search finds runs by branch name and by the person who started them." },
      { kind: "Improved", text: "Keyboard shortcuts work in the run drawer: J and K move, Enter opens." },
    ],
  },
  {
    version: "2.6.1",
    date: "Nov 25, 2026",
    items: [
      { kind: "Fixed", text: "Invites sent to an address with a plus sign now arrive." },
      { kind: "Fixed", text: "Dark mode charts keep their contrast when printed to PDF." },
    ],
  },
  {
    version: "2.6.0",
    date: "Nov 18, 2026",
    items: [
      { kind: "New", text: "Per-repository budgets stop agents when a monthly spend limit is reached." },
      { kind: "Improved", text: "Slack alerts group repeat failures into one thread." },
    ],
  },
  {
    version: "2.5.0",
    date: "Nov 4, 2026",
    items: [
      { kind: "New", text: "Single sign-on with Okta and Microsoft Entra ID on the Team plan." },
      { kind: "Fixed", text: "Long branch names no longer push the status badge off the card." },
    ],
  },
];

/** A changelog that scrolls under a frosted top and bottom edge. Pass `frost` to try other settings. */
export default function EdgeFrostChangelog({ frost }: { frost?: Partial<EdgeFrostProps> }) {
  return (
    <section
      aria-labelledby="edge-frost-changelog"
      className="w-full max-w-md overflow-hidden rounded-card border border-border bg-surface shadow-card"
    >
      <header className="flex items-baseline justify-between border-b border-border px-5 py-4">
        <h2 id="edge-frost-changelog" className="title-3 text-fg">
          Changelog
        </h2>
        <span className="label-mono text-fg-subtle">6 releases</span>
      </header>
      <div className="relative">
        {/* Padding equal to the frost size, so the first and last entries start clear of it. */}
        <div tabIndex={0} aria-label="Releases" className="h-96 overflow-y-auto px-5 py-12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
          <ol className="space-y-8">
            {RELEASES.map((r) => (
              <li key={r.version}>
                <div className="flex items-baseline gap-3">
                  <span className="title-4 font-mono tabular-nums text-fg">v{r.version}</span>
                  <time className="caption-5 text-fg-subtle">{r.date}</time>
                </div>
                <ul className="mt-3 space-y-2.5">
                  {r.items.map((item) => (
                    <li key={item.text} className="flex items-start gap-2.5">
                      <span className={`caption-4 mt-px shrink-0 rounded-inner px-1.5 ${KIND_TONE[item.kind]}`}>
                        {item.kind}
                      </span>
                      <span className="body-6 text-pretty text-fg-muted">{item.text}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
        <EdgeFrost side="top" size="3rem" tint="var(--hv-color-surface)" {...frost} />
        <EdgeFrost side="bottom" size="3rem" tint="var(--hv-color-surface)" {...frost} />
      </div>
    </section>
  );
}
