"use client";

import {
  HalftoneAvatar,
  HalftoneAvatarGroup,
  type HalftoneAvatarShape,
  type HalftoneAvatarSize,
} from "@helvane/ui/components/halftone-avatar";

const PEOPLE = [
  { name: "Ada Okonkwo", email: "ada@northwind.dev", role: "Owner", seen: "Active now" },
  { name: "Mateo Ruiz", email: "mateo.ruiz@northwind.dev", role: "Admin", seen: "2 min ago" },
  { name: "Hana Sato", email: "hana@northwind.dev", role: "Member", seen: "1 h ago" },
  { name: "Priya Raman", email: "priya.raman@northwind.dev", role: "Member", seen: "Yesterday" },
  { name: "deploy-bot", email: "bot_7f3a91@agents.northwind.dev", role: "Agent", seen: "Active now" },
  { name: "Lars Eriksen", email: "lars@northwind.dev", role: "Viewer", seen: "3 days ago" },
];

const SIZES: HalftoneAvatarSize[] = ["xs", "sm", "md", "lg", "xl"];

/** A workspace members card: a group, a member list and the size scale. */
export default function HalftoneAvatarDemo({
  shape = "circle",
  initials = false,
}: {
  shape?: HalftoneAvatarShape;
  initials?: boolean;
}) {
  return (
    <div className="w-full max-w-md rounded-card border border-border bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="title-3 text-fg">Workspace members</h2>
          <p className="caption-5 mt-0.5 text-fg-subtle">Northwind · 6 people</p>
        </div>
        <HalftoneAvatarGroup max={4} size="sm" shape={shape} label="Members" ring="var(--hv-color-surface)">
          {PEOPLE.map((p) => (
            <HalftoneAvatar key={p.email} name={p.name} seed={p.email} initials={initials} />
          ))}
        </HalftoneAvatarGroup>
      </div>

      <ul className="mt-5 divide-y divide-border border-y border-border">
        {PEOPLE.map((p) => (
          <li key={p.email} className="flex items-center gap-3 py-2.5">
            <HalftoneAvatar name={p.name} seed={p.email} shape={shape} initials={initials} />
            <div className="min-w-0 flex-1">
              <p className="title-4 truncate text-fg">{p.name}</p>
              <p className="caption-5 truncate text-fg-subtle" title={p.email}>
                {p.email}
              </p>
            </div>
            <div className="text-right">
              <p className="caption-4 text-fg-muted">{p.role}</p>
              <p className="caption-5 text-fg-subtle">{p.seen}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex items-end gap-3">
        {SIZES.map((size) => (
          <div key={size} className="flex flex-col items-center gap-1.5">
            <HalftoneAvatar name="Ada Okonkwo" seed="ada@northwind.dev" size={size} shape={shape} initials={initials} />
            <span className="label-mono text-fg-subtle">{size}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
