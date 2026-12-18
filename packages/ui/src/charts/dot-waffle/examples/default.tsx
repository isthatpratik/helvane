"use client";

import { DotWaffle, type DotWaffleProps, type WaffleDatum } from "../dot-waffle";

/** Preview sessions by browser, last 30 days. Seven browsers, so the smallest two fold into "Other". */
export const sessionsByBrowser: WaffleDatum[] = [
  { id: "chrome", label: "Chrome", value: 48_210 },
  { id: "safari", label: "Safari", value: 27_934 },
  { id: "firefox", label: "Firefox", value: 9_482 },
  { id: "edge", label: "Edge", value: 7_106 },
  { id: "arc", label: "Arc", value: 4_388 },
  { id: "samsung", label: "Samsung Internet", value: 1_904 },
  { id: "opera", label: "Opera", value: 771 },
];

export default function DotWaffleDefault(props: Partial<DotWaffleProps>) {
  return <DotWaffle data={sessionsByBrowser} title="Preview sessions by browser, last 30 days" format={{ notation: "compact", maximumFractionDigits: 1 }} {...props} />;
}
