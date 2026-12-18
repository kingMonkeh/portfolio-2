import type { Metadata } from "next";
import { SectionShell } from "@/components/section-shell";
import { Projects } from "@/components/projects";

export const metadata: Metadata = {
  title: "Projects",
};

export default function ProjectsPage() {
  return (
    <SectionShell section="projects">
      <Projects />
    </SectionShell>
  );
}
