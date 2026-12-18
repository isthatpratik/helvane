"use client";

import { type CapsuleBarsProps, type CapsuleDatum, CapsuleBars } from "../capsule-bars";

/** Production deploys per month for one workspace, 2026. */
export const deploysByMonth: CapsuleDatum[] = [
  { id: "2026-01", label: "Jan", name: "January 2026", value: 1_284 },
  { id: "2026-02", label: "Feb", name: "February 2026", value: 1_612 },
  { id: "2026-03", label: "Mar", name: "March 2026", value: 1_097 },
  { id: "2026-04", label: "Apr", name: "April 2026", value: 2_041 },
  { id: "2026-05", label: "May", name: "May 2026", value: 1_873 },
  { id: "2026-06", label: "Jun", name: "June 2026", value: 1_455 },
  { id: "2026-07", label: "Jul", name: "July 2026", value: 2_836 },
  { id: "2026-08", label: "Aug", name: "August 2026", value: 2_210 },
  { id: "2026-09", label: "Sep", name: "September 2026", value: 1_764 },
  { id: "2026-10", label: "Oct", name: "October 2026", value: 962 },
  { id: "2026-11", label: "Nov", name: "November 2026", value: 1_318 },
  { id: "2026-12", label: "Dec", name: "December 2026", value: 2_107 },
];

export default function CapsuleBarsDefault(props: Partial<CapsuleBarsProps>) {
  return <CapsuleBars data={deploysByMonth} title="Production deploys" unit="deploys" defaultActiveId="2026-07" {...props} />;
}
