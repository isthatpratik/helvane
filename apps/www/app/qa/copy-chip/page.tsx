"use client";

import CopyChipDefault from "@helvane/ui/motion/copy-chip/examples/default";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

export default function CopyChipQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [size, setSize] = useState<"sm" | "md">("md");
  const [failCopy, setFailCopy] = useState(false);

  // Make the clipboard refuse writes, to check the fallback. Restored when switched off.
  useEffect(() => {
    if (!failCopy || !navigator.clipboard) return;
    const clipboard = navigator.clipboard;
    const original = clipboard.writeText;
    clipboard.writeText = () => Promise.reject(new DOMException("Write permission denied.", "NotAllowedError"));
    return () => {
      clipboard.writeText = original;
    };
  }, [failCopy]);

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-6 pt-8">
        <h1 className="title-4">Copy Chip</h1>
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setSize(size === "md" ? "sm" : "md")}>Size {size}</Toggle>
          <Toggle onClick={() => setFailCopy(!failCopy)}>{failCopy ? "Clipboard blocked" : "Clipboard works"}</Toggle>
        </div>
      </div>
      <div className="grid min-h-[70dvh] grid-cols-[minmax(0,1fr)] place-items-center px-6 py-10">
        <CopyChipDefault size={size} />
      </div>
    </main>
  );
}

function Toggle({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="caption-4 rounded-control border border-border bg-surface px-3 py-2 text-fg-muted transition-[color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96]"
    >
      {children}
    </button>
  );
}
