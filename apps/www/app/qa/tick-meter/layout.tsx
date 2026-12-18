import type { ReactNode } from "react";
import { Specimen } from "../specimen";

export default function Layout({ children }: { children: ReactNode }) {
  return <Specimen slug="tick-meter">{children}</Specimen>;
}
