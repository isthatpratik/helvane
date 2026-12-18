"use client";

// Relative import until the lead adds the package export: "@helvane/ui/blocks/faq-list/examples/default".
import FaqListDefault from "@helvane/ui/blocks/faq-list/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";

export default function FaqListDefaultQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [exclusive, setExclusive] = useState(true);
  const [icon, setIcon] = useState<"plus" | "chevron">("plus");

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-8">
        <h1 className="title-4">FAQ List</h1>
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setExclusive(!exclusive)}>{exclusive ? "One open" : "Many open"}</Toggle>
          <Toggle onClick={() => setIcon(icon === "plus" ? "chevron" : "plus")}>{icon === "plus" ? "Plus" : "Chevron"}</Toggle>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-6 pb-32">
        <FaqListDefault exclusive={exclusive} icon={icon} />
        <p className="body-6 pt-10 text-fg-muted">This line sits under the list. It moves only when you open or close a question.</p>
      </div>
    </main>
  );
}

function Toggle({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="caption-4 rounded-control border border-border bg-surface px-3 py-2 pointer-coarse:py-3.5 text-fg-muted transition-[color,scale] duration-200 ease-standard hover:text-fg active:scale-[0.96]"
    >
      {children}
    </button>
  );
}
