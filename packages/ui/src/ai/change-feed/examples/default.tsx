"use client";

import { useEffect, useState } from "react";
import { ChangeFeed, type ChangeFeedProps, type ChangeItem } from "../change-feed";

/** What a collections agent and the finance team did this week. Newest first. */
export const history: ChangeItem[] = [
  { id: "halcyon-copy", tone: "info", status: "Sent", text: "Halcyon Studio asked for a new invoice copy", actor: "Tally, sent automatically", time: "Yesterday" },
  { id: "northwind-part1", tone: "success", status: "Matched", text: "Northwind Labs paid plan part 1, $4,200", actor: "Tally, matched and posted", time: "Yesterday" },
  { id: "orbit-promise", tone: "accent", status: "Promised", text: "Orbit Retail promised $12,900 for Friday", actor: "Tally, moved into the forecast", time: "Tue" },
  { id: "tidemark-plan", tone: "neutral", status: "Plan offered", text: "Tidemark Co was offered a three-part plan", actor: "Mara Okafor", time: "Tue" },
  { id: "pelican-late", tone: "warning", status: "Might slip", text: "Pelican Vans is 9 days late on $8,450", actor: "Tally, nudge planned for day 10", time: "Mon" },
];

/** Changes that arrive while the demo is open. */
export const incoming: ChangeItem[] = [
  { id: "alder-paid", tone: "success", status: "Matched", text: "Alder & Pine paid invoice 2038 in full, $2,400", actor: "Tally, matched and posted", time: "Now" },
  { id: "bramble-call", tone: "warning", status: "Needs a call", text: "Bramble & Wren did not answer two reminders", actor: "Tally, handed to Mara Okafor", time: "Now" },
  { id: "orbit-paid", tone: "success", status: "Matched", text: "Orbit Retail paid $12,900 two days early", actor: "Tally, matched and posted", time: "Now" },
];

/** A live feed: three new changes arrive a few seconds apart. Scroll down to see your place hold. */
export default function ChangeFeedDefault(props: Partial<ChangeFeedProps>) {
  const [arrived, setArrived] = useState(0);

  useEffect(() => {
    const timers = incoming.map((_, i) => setTimeout(() => setArrived(i + 1), 2400 + i * 3200));
    return () => timers.forEach(clearTimeout);
  }, []);

  const items = [...incoming.slice(0, arrived).reverse(), ...history];
  return <ChangeFeed items={items} since="Monday" rows={4} {...props} />;
}
