import type { Metadata } from "next";
import { SectionShell } from "@/components/section-shell";
import { About } from "@/components/about";

export const metadata: Metadata = {
  title: "About",
};

export default function AboutPage() {
  return (
    <SectionShell section="about">
      <About />
    </SectionShell>
  );
}
