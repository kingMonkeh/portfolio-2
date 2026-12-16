import { Landing } from "@/components/landing";
import { About } from "@/components/about";
import { Projects } from "@/components/projects";
import { BlogPreview } from "@/components/blog-preview";

export default function Home() {
  return (
    <>
      <Landing />
      <About />
      <Projects />
      <BlogPreview />
    </>
  );
}
