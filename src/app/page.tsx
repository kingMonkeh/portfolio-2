import { Landing } from "@/components/landing";
import { SectionArrows } from "@/components/section-arrows";
import { routeIndex, routeNeighbours } from "@/lib/sections";

export default function Home() {
  const { next } = routeNeighbours("/");

  return (
    <>
      <Landing />
      {/* The landing joins the linear sequence: next → /about, no prev. */}
      <SectionArrows
        prevHref={null}
        nextHref={next?.path ?? null}
        nextLabel={next?.label}
        nextIndex={next ? routeIndex(next.path) : undefined}
      />
    </>
  );
}
