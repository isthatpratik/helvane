"use client";

import { CopyChip, type CopyChipProps } from "../copy-chip";

const KEYS = [
  { name: "Production", value: "hv_live_51Qm9vR2xT8kLp0aZ3cY7nW4bD6fG1hJ", created: "Created Nov 3" },
  { name: "Staging", value: "hv_test_9Fz2Lq7WmB3xR8cK1vN5tY0pD4sH6jA", created: "Created Dec 12" },
];

export type CopyChipDefaultProps = Pick<CopyChipProps, "size">;

/** An API keys panel: two long keys shortened in the middle, then an install command and a deploy ID. */
export default function CopyChipDefault({ size = "md" }: CopyChipDefaultProps) {
  return (
    <article className="w-104 max-w-full rounded-card border border-border bg-surface p-5 shadow-card">
      <header>
        <h2 className="title-4 text-fg">API keys</h2>
        <p className="body-6 mt-1 text-fg-muted">Keep live keys on your server. Anyone with a key can create charges.</p>
      </header>

      <ul className="mt-4 grid grid-cols-1 gap-3">
        {KEYS.map((key) => (
          <li key={key.name} className="flex items-center justify-between gap-3">
            <div className="shrink-0">
              <p className="caption-4 text-fg">{key.name}</p>
              <p className="caption-5 text-fg-subtle">{key.created}</p>
            </div>
            <CopyChip value={key.value} label={`${key.name.toLowerCase()} API key`} truncate={{ start: 12, end: 4 }} size={size} />
          </li>
        ))}
      </ul>

      <div className="mt-5 grid grid-cols-1 gap-2 border-t border-border pt-4">
        <p className="caption-5 text-fg-subtle">Install the SDK</p>
        <CopyChip value="pnpm add @helvane/ui" label="install command" size={size} className="justify-between" />
        <p className="caption-5 mt-2 text-fg-subtle">Last deploy</p>
        <CopyChip value="dpl_7Hq2xKcN4mVb" label="deploy ID" size="sm" className="justify-self-start" />
      </div>
    </article>
  );
}
