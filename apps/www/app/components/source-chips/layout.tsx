import type { Metadata } from "next";
import type { ReactNode } from "react";
import { findItem } from "../../catalog";
import { Specimen } from "../specimen";

export function generateMetadata(): Metadata {
  const { item } = findItem("source-chips");
  return { title: item?.name, description: item?.summary };
}

export default function Layout({ children }: { children: ReactNode }) {
  return <Specimen slug="source-chips">{children}</Specimen>;
}
