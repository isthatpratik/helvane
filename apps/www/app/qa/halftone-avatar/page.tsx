"use client";

import { HalftoneAvatar, type HalftoneAvatarShape } from "@helvane/ui/components/halftone-avatar";
import HalftoneAvatarDemo from "@helvane/ui/components/halftone-avatar/examples/default";
import { useState } from "react";

type Theme = "light" | "dark";

/** Mixed inputs: names, emails, IDs, one letter, non-Latin text, a very long string. */
const SAMPLES = [
  "Ada Okonkwo",
  "grace.hopper@navy.mil",
  "usr_01HZX4N7Q2",
  "X",
  "Søren Kierkegaard",
  "李小龍",
  "agent:patch",
  "a-very-long-service-account-name@build-infrastructure.example.com",
  "Mateo Ruiz",
  "Hana Sato",
  "Priya Raman",
  "Lars Eriksen",
];

export default function HalftoneAvatarQA() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [shape, setShape] = useState<HalftoneAvatarShape>("circle");
  const [initials, setInitials] = useState(false);

  return (
    <main data-theme={theme} className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-6 pt-8">
        <h1 className="title-4">Halftone Avatar</h1>
        <div className="flex flex-wrap gap-2">
          <Toggle onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark" : "Light"}</Toggle>
          <Toggle onClick={() => setShape(shape === "circle" ? "square" : "circle")}>
            {shape === "circle" ? "Circle" : "Square"}
          </Toggle>
          <Toggle onClick={() => setInitials(!initials)}>{initials ? "Initials on" : "Initials off"}</Toggle>
        </div>
      </div>
      <div className="mx-auto grid max-w-3xl gap-10 px-6 py-10">
        <div className="grid place-items-center">
          <HalftoneAvatarDemo shape={shape} initials={initials} />
        </div>
        <section aria-labelledby="samples" className="grid gap-4">
          <h2 id="samples" className="label-mono text-fg-subtle">
            Inputs
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {SAMPLES.map((s) => (
              <li key={s} className="flex min-w-0 items-center gap-3 rounded-container border border-border bg-surface p-3">
                <HalftoneAvatar name={s} size="lg" shape={shape} initials={initials} />
                <span className="caption-5 min-w-0 truncate text-fg-muted" title={s}>
                  {s}
                </span>
              </li>
            ))}
          </ul>
        </section>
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
