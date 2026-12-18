import type { Metadata } from "next";
import { SectionShell } from "@/components/section-shell";
import { BlogList } from "@/components/blog-preview";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "Blog",
};

export default function BlogPage() {
  return (
    <SectionShell section="blog">
      <BlogList />
      <Footer />
    </SectionShell>
  );
}
