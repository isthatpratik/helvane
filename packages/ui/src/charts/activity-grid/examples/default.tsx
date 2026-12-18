"use client";

import { type ActivityDay, ActivityGrid, type ActivityGridProps } from "../activity-grid";

/**
 * Deploys per day for 18 weeks, ending Friday 2026-12-18.
 * Built with a fixed formula (no Math.random), so the server and the browser render the same grid.
 */
export const deploysPerDay: ActivityDay[] = Array.from({ length: 124 }, (_, i) => {
  const time = Date.UTC(2026, 7, 17) + i * 86_400_000;
  const date = new Date(time);
  const weekend = date.getUTCDay() === 0 || date.getUTCDay() === 6;
  // A repeatable pattern: busy mid-week, quiet weekends, a slow ramp, and a release freeze in late November.
  const wave = (Math.sin(i * 1.7) + Math.sin(i * 0.37) + 2) / 4;
  const freeze = i >= 98 && i <= 104;
  const value = freeze ? 0 : Math.round(wave * (weekend ? 3 : 14 + i / 12));
  return { date: date.toISOString().slice(0, 10), value };
});

export default function ActivityGridDefault(props: Partial<ActivityGridProps>) {
  return <ActivityGrid data={deploysPerDay} title="Deploys per day" unit={["deploy", "deploys"]} {...props} />;
}
