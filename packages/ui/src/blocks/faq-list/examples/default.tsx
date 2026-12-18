import { type FaqItem, FaqList, type FaqListProps } from "../faq-list";

/* Questions about an invented product, Tessel. */
export const items: FaqItem[] = [
  {
    id: "what",
    question: "What does Tessel build for each pull request?",
    answer:
      "A full copy of your app at its own URL. It uses the same build command as production, with its own environment variables, so reviewers see the real thing.",
    defaultOpen: true,
  },
  {
    id: "time",
    question: "How long does a preview take?",
    answer:
      "About 70 seconds for a typical Next.js or Vite app. The first build of a new repository is slower, because there is no cache yet.",
  },
  {
    id: "data",
    question: "Do previews use my production data?",
    answer:
      "No. Each preview gets a seeded database branch. You choose the seed script, and you can turn off the database for static sites.",
  },
  {
    id: "private",
    question: "Who can open a preview link?",
    answer:
      "By default only members of your workspace. You can add guest reviewers by email, or protect a preview with a password on the Pro plan.",
  },
  {
    id: "retention",
    question: "What happens when the pull request is merged?",
    answer: "Tessel removes the preview and its database branch after the retention period for your plan: 7, 30 or 90 days.",
  },
  {
    id: "cancel",
    question: "Can I cancel at any time?",
    answer: "Yes. You keep the plan until the end of the billing period, and your workspace then moves to Hobby. Nothing is deleted.",
  },
];

export default function FaqListDefault(props: Partial<FaqListProps>) {
  return (
    <FaqList
      items={items}
      title="Questions,"
      titleMuted="answered plainly."
      description="If yours is not here, write to us. A person on the team replies within one business day."
      aside={
        <a
          href="#contact"
          className="title-4 inline-flex h-10 pointer-coarse:h-11 items-center self-start rounded-control border border-border-strong px-4 outline-none transition-[background-color,scale] duration-200 ease-standard hover:bg-tone-neutral-fill active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg motion-reduce:transition-none"
        >
          Contact support
        </a>
      }
      {...props}
    />
  );
}
