import { ScrollStage } from "@/components/scroll-stage";
import { Landing } from "@/components/landing";
import { About } from "@/components/about";
import { Projects } from "@/components/projects";
import { BlogPreview } from "@/components/blog-preview";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <ScrollStage>
      <div>
        <Landing />
      </div>
      <About />
      <Projects />
      {/* Blog + footer are one terminal panel: free-scroll down through posts. */}
      <div>
        <BlogPreview />
        <Footer />
      </div>
    </ScrollStage>
  );
}
