"use client";

import { SplitBar, type SplitBarProps, type SplitDatum } from "../split-bar";

/** New workspace signups by source, November 2026. */
export const signupsBySource: SplitDatum[] = [
  { id: "organic", label: "Organic search", value: 3_482 },
  { id: "referral", label: "Customer referrals", value: 2_117 },
  { id: "docs", label: "Docs and changelog", value: 1_264 },
  { id: "paid", label: "Paid search", value: 893 },
  { id: "social", label: "Social", value: 406 },
];

export default function SplitBarDefault(props: Partial<SplitBarProps>) {
  return <SplitBar data={signupsBySource} title="Signups by source, November" totalLabel="new workspaces" categoryHeader="Source" valueHeader="Signups" {...props} />;
}
