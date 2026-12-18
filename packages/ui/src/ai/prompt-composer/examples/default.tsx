"use client";

import { useEffect, useRef, useState } from "react";
import { type PromptAttachment, PromptComposer, type PromptComposerProps, type PromptComposerStatus } from "../prompt-composer";

export const models = [
  { value: "auto", label: "Auto" },
  { value: "vane-swift", label: "Vane Swift" },
  { value: "vane-deep", label: "Vane Deep" },
];

export const folders = [
  { value: "ledger", label: "ledger" },
  { value: "ledger-billing", label: "ledger/src/billing" },
  { value: "handbook", label: "finance-handbook/rfcs/2026-rounding-and-minor-units" },
];

export const apps = [
  { value: "tracker", label: "Issue tracker" },
  { value: "repo", label: "Code host" },
  { value: "chat", label: "Team chat" },
  { value: "warehouse", label: "Data warehouse" },
];

/** Files the demo's attach button adds, one per press. */
export const files: PromptAttachment[] = [
  { id: "totals", name: "totals.ts", meta: "2 KB" },
  { id: "report", name: "yen-invoice-drift.png", kind: "image", meta: "184 KB" },
  { id: "test", name: "totals.test.ts", meta: "4 KB" },
  { id: "export", name: "invoices-2026-11-export.csv", meta: "1.2 MB" },
];

/** A composer for a coding agent. Sending starts a short pretend reply, which you can stop. */
export default function PromptComposerDefault(props: Partial<PromptComposerProps>) {
  const [attachments, setAttachments] = useState<PromptAttachment[]>(files.slice(0, 2));
  const [status, setStatus] = useState<PromptComposerStatus>("idle");
  const [note, setNote] = useState("Tally is ready.");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="flex w-full max-w-170 flex-col gap-3">
      {/* One reserved line, so the composer does not move when the note changes. */}
      <p className="caption-5 h-4 truncate px-1 text-fg-subtle" aria-live="polite">
        {note}
      </p>
      <PromptComposer
        defaultValue="Why are yen invoice totals one unit lower than the order page?"
        placeholder="Ask Tally about this repository"
        maxLength={2000}
        models={models}
        folders={folders}
        defaultFolder="ledger-billing"
        apps={apps}
        defaultConnectedApps={["repo"]}
        dictation="Also check the won invoices, and add a test for three lines that each round down."
        onRequestApproval={() => setNote("Approval requested from Mara Okafor.")}
        status={status}
        attachments={attachments}
        onAttach={() => {
          const next = files.find((file) => !attachments.some((item) => item.id === file.id));
          if (next) setAttachments([...attachments, next]);
        }}
        onRemoveAttachment={(id) => setAttachments(attachments.filter((item) => item.id !== id))}
        onSubmit={(_, detail) => {
          setStatus("streaming");
          setNote(`Tally is replying with ${models.find((m) => m.value === detail.model)?.label ?? "the default model"}.`);
          timer.current = setTimeout(() => {
            setStatus("idle");
            setNote("Tally replied.");
          }, 4000);
        }}
        onStop={() => {
          clearTimeout(timer.current);
          setStatus("idle");
          setNote("You stopped the reply.");
        }}
        {...props}
      />
    </div>
  );
}
