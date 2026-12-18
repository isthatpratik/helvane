"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles } from "runeicons-react";
import { type PromptAttachment, PromptComposer, type PromptComposerProps, type PromptComposerStatus, type PromptOption } from "../prompt-composer";
import { DeepMark, KnotworkMark, LoomdeskMark, PostboxMark, RelayMark, SwiftMark, TasklaneMark } from "./marks";

/** Invented models. The marks are mock glyphs; their colours are demo data from the chart tokens. */
export const models: PromptOption[] = [
  { value: "auto", label: "Auto", description: "Picks the best model for each task", icon: <Sparkles size={16} /> },
  { value: "vane-swift", label: "Vane Swift", description: "Quick answers for everyday tasks", icon: <SwiftMark color="var(--hv-chart-1)" /> },
  { value: "vane-deep", label: "Vane Deep", description: "Careful writing and code", icon: <DeepMark color="var(--hv-chart-2)" /> },
];

export const folders: PromptOption[] = [
  { value: "q3-campaign", label: "Q3 campaign" },
  { value: "brand-assets", label: "Brand assets" },
  { value: "hiring", label: "Hiring" },
  { value: "research", label: "Research" },
];

/** Invented apps. No real product names or logos. */
export const apps: PromptOption[] = [
  { value: "postbox", label: "Postbox", description: "Mail and shared inboxes", icon: <PostboxMark color="var(--hv-chart-3)" /> },
  { value: "relay", label: "Relay", description: "Team chat", icon: <RelayMark color="var(--hv-chart-4)" /> },
  { value: "tasklane", label: "Tasklane", description: "Projects and tasks", icon: <TasklaneMark color="var(--hv-chart-1)" /> },
  { value: "loomdesk", label: "Loomdesk", description: "Support tickets", icon: <LoomdeskMark color="var(--hv-chart-5)" /> },
  { value: "knotwork", label: "Knotwork", description: "Docs and wikis", icon: <KnotworkMark color="var(--hv-chart-6)" /> },
];

/** Files the demo's plus button adds, one per press. */
export const files: PromptAttachment[] = [
  { id: "brief", name: "q3-campaign-brief.pdf", meta: "212 KB" },
  { id: "moodboard", name: "autumn-moodboard.png", kind: "image", meta: "1.4 MB" },
  { id: "budget", name: "media-budget-2026.csv", meta: "18 KB" },
];

/** A composer for a general work assistant. Sending starts a short pretend reply, which you can stop. */
export default function PromptComposerDefault(props: Partial<PromptComposerProps>) {
  const [attachments, setAttachments] = useState<PromptAttachment[]>([]);
  const [status, setStatus] = useState<PromptComposerStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <PromptComposer
      maxLength={2000}
      models={models}
      folders={folders}
      apps={apps}
      defaultConnectedApps={["postbox", "relay", "tasklane"]}
      dictation="Draft the launch email for the Q3 campaign and list what is still missing from the brief."
      onRequestApproval={() => {}}
      status={status}
      attachments={attachments}
      onAttach={() => {
        const next = files.find((file) => !attachments.some((item) => item.id === file.id));
        if (next) setAttachments([...attachments, next]);
      }}
      onRemoveAttachment={(id) => setAttachments(attachments.filter((item) => item.id !== id))}
      onSubmit={() => {
        setStatus("streaming");
        timer.current = setTimeout(() => setStatus("idle"), 4000);
      }}
      onStop={() => {
        clearTimeout(timer.current);
        setStatus("idle");
      }}
      {...props}
    />
  );
}
