import { ArrowRight } from "runeicons-react";
import { CtaBand, type CtaBandProps } from "../cta-band";

export default function CtaBandDefault(props: Partial<CtaBandProps>) {
  return (
    <CtaBand
      eyebrow="Start today"
      title="Open your next pull request"
      titleMuted="with a preview on it."
      description="Connect a repository and push a branch. Tessel does the rest, and the first preview is ready in a few minutes."
      primaryAction={{ label: "Deploy your first preview", href: "#start", icon: <ArrowRight size={16} /> }}
      secondaryAction={{ label: "Talk to an engineer", href: "#contact" }}
      note="Free for one repository. No card needed. Cancel at any time."
      {...props}
    />
  );
}
