import type { Metadata } from "next";
import type { ReactNode } from "react";
import { findItem } from "../../catalog";
import { Specimen } from "../specimen";

export function generateMetadata(): Metadata {
  const { item } = findItem("gapped-donut");
  return { title: item?.name, description: item?.summary };
}

export default function Layout({ children }: { children: ReactNode }) {
  return <Specimen slug="gapped-donut">{children}</Specimen>;
}
