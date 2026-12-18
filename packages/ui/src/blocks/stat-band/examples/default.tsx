"use client";

import { type Stat, StatBand, type StatBandProps } from "../stat-band";

/* Demo figures for an invented product, Tessel. */
export const stats: Stat[] = [
  { id: "build", value: 71, suffix: "s", label: "Median build time", note: "From push to a live preview, measured over the last 30 days." },
  { id: "previews", value: 48260, label: "Previews built this week", note: "Across 1,900 workspaces." },
  { id: "review", value: 2.4, decimals: 1, suffix: "×", label: "Faster first review", note: "Compared with the same teams before they used previews." },
  { id: "uptime", value: 99.98, decimals: 2, suffix: "%", label: "Build service uptime", note: "Rolling 90 days. The status page has the full record." },
];

export default function StatBandDefault(props: Partial<StatBandProps>) {
  return <StatBand stats={stats} label="Tessel in numbers" {...props} />;
}
