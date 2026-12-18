import { type FooterColumn, IndexFooter, type IndexFooterProps } from "../index-footer";

export const columns: FooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Preview deploys", href: "#previews" },
      { label: "Visual diffs", href: "#visual-diffs", badge: "New" },
      { label: "Comments", href: "#comments" },
      { label: "Pricing", href: "#pricing" },
      { label: "Changelog", href: "#changelog" },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "Documentation", href: "#docs" },
      { label: "CLI reference", href: "#cli" },
      { label: "GitHub app", href: "#github" },
      { label: "API", href: "#api" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "Careers", href: "#careers", badge: "Hiring" },
      { label: "Customers", href: "#customers" },
      { label: "Contact", href: "#contact" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "GitHub", href: "https://github.com", external: true },
      { label: "Discord", href: "https://discord.com", external: true },
      { label: "Bluesky", href: "https://bsky.app", external: true },
    ],
  },
];

export default function IndexFooterDefault(props: Partial<IndexFooterProps>) {
  return (
    <IndexFooter
      columns={columns}
      wordmark="tessel"
      tagline="Tessel builds a live preview for every pull request, so your team reviews the product instead of the diff."
      legal={[
        { label: "Privacy", href: "#privacy" },
        { label: "Terms", href: "#terms" },
        { label: "Security", href: "#security" },
        { label: "Cookie settings", href: "#cookies" },
      ]}
      copyright="© 2026 Tessel Labs, Inc."
      status={{ label: "All systems normal", href: "#status", tone: "success" }}
      {...props}
    />
  );
}
