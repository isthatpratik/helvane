"use client";

import { type DonutDatum, GappedDonut, type GappedDonutProps } from "../gapped-donut";

/** Build minutes by pipeline stage, last 30 days. Eight stages, so the smallest two fold into "Other". */
export const buildMinutes: DonutDatum[] = [
  { id: "install", label: "Install dependencies", value: 18_437 },
  { id: "build", label: "Build", value: 14_206 },
  { id: "test", label: "Unit tests", value: 9_871 },
  { id: "e2e", label: "End-to-end tests", value: 6_342 },
  { id: "upload", label: "Upload assets", value: 2_918 },
  { id: "lint", label: "Lint and typecheck", value: 1_764 },
  { id: "screenshots", label: "Visual diffs", value: 1_129 },
  { id: "notify", label: "Notify GitHub", value: 213 },
];

export default function GappedDonutDefault(props: Partial<GappedDonutProps>) {
  return (
    <GappedDonut
      data={buildMinutes}
      title="Build minutes by stage, last 30 days"
      totalLabel="build minutes"
      format={{ maximumFractionDigits: 0 }}
      {...props}
    />
  );
}
