import { type Quote, QuoteWall, type QuoteWallProps } from "../quote-wall";

/* Invented people and companies. */
export const quotes: Quote[] = [
  {
    id: "noor",
    company: "Halden Freight",
    quote:
      "Design review used to mean a call and a shared screen. Now the link is on the pull request, and the comments are there before I have finished my coffee.",
    name: "Noor Haddad",
    role: "Head of design",
    featured: true,
  },
  {
    id: "tomas",
    company: "Orrin Health",
    quote: "We found a broken checkout on a phone, in a preview, two days before the release. That one catch paid for the year.",
    name: "Tomás Villar",
    role: "Engineering manager",
  },
  {
    id: "ingrid",
    company: "Quillmark",
    quote: "Our support team reviews copy changes themselves. They do not need a local setup or a developer.",
    name: "Ingrid Solberg",
    role: "Product manager",
  },
  {
    id: "kwame",
    company: "Vantry",
    quote: "The seeded database per branch is the part I did not expect to use this much. Migrations get tested for real.",
    name: "Kwame Mensah",
    role: "Staff engineer",
  },
  {
    id: "mei",
    company: "Brightfold",
    quote: "Setup took one afternoon. I connected the repository, added two secrets and the first preview built.",
    name: "Mei Tanaka",
    role: "Founding engineer",
  },
];

export default function QuoteWallDefault(props: Partial<QuoteWallProps>) {
  return <QuoteWall eyebrow="Customers" title="Teams that review in previews" titleMuted="tend to keep doing it." quotes={quotes} {...props} />;
}
