"use client";

import { TickMeter, type TickMeterProps, type TickMeterRow } from "../tick-meter";

/** Plan usage for one workspace, part-way through December. */
export const planUsage: TickMeterRow[] = [
  { id: "minutes", label: "Build minutes", value: 4_320, limit: 6_000, note: "Resets on Jan 1" },
  { id: "bandwidth", label: "Bandwidth", value: 91.4, limit: 100, format: { style: "unit", unit: "gigabyte", maximumFractionDigits: 1 } },
  { id: "seats", label: "Seats", value: 14, limit: 25 },
  { id: "previews", label: "Preview environments", value: 53, limit: 50, note: "3 over the limit. New previews are paused." },
];

export default function TickMeterDefault(props: Partial<TickMeterProps>) {
  return <TickMeter rows={planUsage} title="Usage this month" {...props} />;
}
