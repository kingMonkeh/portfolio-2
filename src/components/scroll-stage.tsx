"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { SECTION_IDS, bursts, type SectionId } from "@/lib/sections";
import { BurstCard } from "./burst-card";
import { SectionArrows } from "./section-arrows";
import { useReducedMotion } from "@/lib/use-reduced-motion";

type StageContext = {
  /** Current fire token for each section; increments on every entry. */
  tokens: Record<SectionId, number>;
  /** Scroll to a section and fire its burst. */
  goToSection: (id: SectionId) => void;
  register: (id: SectionId, el: HTMLElement | null) => void;
};

const Ctx = createContext<StageContext | null>(null);

export function useScrollStage() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useScrollStage must be used within <ScrollStage>");
  return ctx;
}

const zero = () =>
  SECTION_IDS.reduce(
    (acc, id) => ({ ...acc, [id]: 0 }),
    {} as Record<SectionId, number>,
  );

/**
 * Owns the stage: the panels advance ONLY by explicit arrow controls (no free
 * scrolling) until the blog, which is the terminal section and scrolls freely.
 *
 * Panels in order: Landing (0) · About (1) · Projects (2) · Blog (3, terminal).
 * While on a pinned panel the container's scroll is locked, so a stray wheel
 * fling can't skip anything. Reaching the blog unlocks natural scrolling.
 *
 * Viewport changes re-snap the active panel (see the resize effect) and CSS
 * y scroll-snap keeps panels aligned natively. Mobile support is best-effort:
 * panels use `dvh`/`min-h-dvh` and a `visualViewport` listener handles URL-bar
 * show/hide, but touch navigation is arrow-only (drag is blocked on pinned
 * panels) and very short viewports may clip the landing's 600px floor.
 */
export function ScrollStage({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const router = useRouter();
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const els = useRef<Partial<Record<SectionId, HTMLElement>>>({});
  const [tokens, setTokens] = useState<Record<SectionId, number>>(zero);

  // Panel index: 0 landing, 1..N sections. The blog is the last index.
  const BLOG_INDEX = SECTION_IDS.length; // landing + sections, blog last
  const [index, setIndex] = useState(0);
  const inBlog = index >= BLOG_INDEX;

  const fire = useCallback((id: SectionId) => {
    setTokens((t) => ({ ...t, [id]: t[id] + 1 }));
  }, []);

  const register = useCallback((id: SectionId, el: HTMLElement | null) => {
    if (el) els.current[id] = el;
    else delete els.current[id];
  }, []);

  // Scroll to a panel by index and fire its burst (landing has none).
  // `silent` re-aligns without animating or re-firing the burst — used by the
  // resize/visualViewport re-snap so a window resize doesn't replay the flash.
  const scrollToIndex = useCallback(
    (next: number, silent = false) => {
      const root = containerRef.current;
      if (!root) return;
      const panels = Array.from(root.children) as HTMLElement[];
      const clamped = Math.max(0, Math.min(panels.length - 1, next));
      panels[clamped]?.scrollIntoView({
        behavior: silent ? "auto" : reduced ? "auto" : "smooth",
      });
      setIndex(clamped);
      if (silent) return;
      // Fire the burst for the section we're entering (index 0 is landing).
      const sectionId = SECTION_IDS[clamped - 1];
      if (sectionId) fire(sectionId);
    },
    [reduced, fire],
  );

  const next = useCallback(() => scrollToIndex(index + 1), [index, scrollToIndex]);
  const prev = useCallback(() => scrollToIndex(index - 1), [index, scrollToIndex]);

  const goToSection = useCallback(
    (id: SectionId) => {
      if (pathname !== "/") {
        router.push(`/#${id}`);
        return;
      }
      const target = SECTION_IDS.indexOf(id) + 1; // +1 past landing
      scrollToIndex(target);
    },
    [pathname, router, scrollToIndex],
  );

  // Lock wheel/touch while on a pinned panel so scrolling can't skip sections.
  // The blog is exempt (free scroll). Reaching the blog top via scroll-up is
  // handled by the up arrow; we also let a scroll-up at the blog's very top
  // step back to Projects for parity with the arrow.
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const onWheel = (e: WheelEvent) => {
      if (!inBlog) {
        // Fully locked on pinned panels.
        e.preventDefault();
        return;
      }
      // In the blog: allow free scroll, but a scroll-up at the very top steps
      // back up to Projects.
      if (e.deltaY < 0 && root.scrollTop <= (blogTop() + 2)) {
        e.preventDefault();
        prev();
      }
    };

    const blogTop = () => {
      const panels = Array.from(root.children) as HTMLElement[];
      return panels[BLOG_INDEX]?.offsetTop ?? 0;
    };

    // Block touch-drag on pinned panels too.
    const onTouchMove = (e: TouchEvent) => {
      if (!inBlog) e.preventDefault();
    };

    root.addEventListener("wheel", onWheel, { passive: false });
    root.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => {
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("touchmove", onTouchMove);
    };
  }, [inBlog, prev, BLOG_INDEX]);

  // Keyboard parity: Arrow/Page keys advance like the on-screen arrows.
  // Right/Down advance; Left/Up go back (matching the left/right controls).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const forward =
        e.key === "ArrowRight" ||
        e.key === "ArrowDown" ||
        e.key === "PageDown";
      const back =
        e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp";

      // In the blog, let the vertical keys scroll the content naturally.
      if (inBlog && (e.key === "ArrowDown" || e.key === "PageDown")) return;

      if (forward) {
        e.preventDefault();
        next();
      } else if (back) {
        // In the blog, only intercept "back" when scrolled to the very top.
        const root = containerRef.current;
        const atTop =
          !inBlog ||
          (root &&
            root.scrollTop <=
              ((Array.from(root.children) as HTMLElement[])[BLOG_INDEX]
                ?.offsetTop ?? 0) +
                2);
        if (atTop) {
          e.preventDefault();
          prev();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inBlog, next, prev, BLOG_INDEX]);

  // Re-snap on viewport resize. Without this the container's scrollTop keeps
  // its old pixel value while panel heights change (window resize; on mobile,
  // the URL bar showing/hiding changes `dvh`), so the active panel drifts and
  // its neighbors bleed in. We re-align to the current panel instantly and
  // silently (no smooth scroll, no burst), debounced so it fires once per
  // settle. The blog re-snaps to its top too so it stays flush with the
  // container top after a resize (reading position within the blog is
  // intentionally not preserved). `visualViewport` catches the mobile URL-bar
  // case that a plain `resize` event can miss.
  const indexRef = useRef(index);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        scrollToIndex(indexRef.current, true);
      }, 100);
    };
    window.addEventListener("resize", onResize);
    const vv = window.visualViewport;
    vv?.addEventListener("resize", onResize);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      vv?.removeEventListener("resize", onResize);
    };
  }, [scrollToIndex]);

  // On arrival with a hash (e.g. from /blog/<slug> → /#blog), jump + fire.
  useEffect(() => {
    if (pathname !== "/") return;
    const hash = window.location.hash.replace("#", "") as SectionId;
    if (!SECTION_IDS.includes(hash)) return;
    const t = setTimeout(() => scrollToIndex(SECTION_IDS.indexOf(hash) + 1), 60);
    return () => clearTimeout(t);
  }, [pathname, scrollToIndex]);

  // Nav (outside this provider) dispatches a window event with the target id.
  useEffect(() => {
    const onNav = (e: Event) => {
      const id = (e as CustomEvent<SectionId>).detail;
      if (SECTION_IDS.includes(id)) goToSection(id);
    };
    window.addEventListener("goToSection", onNav as EventListener);
    return () =>
      window.removeEventListener("goToSection", onNav as EventListener);
  }, [goToSection]);

  // Nav name/logo dispatches this to return to the landing panel.
  useEffect(() => {
    const onHome = () => scrollToIndex(0);
    window.addEventListener("goToLanding", onHome);
    return () => window.removeEventListener("goToLanding", onHome);
  }, [scrollToIndex]);

  return (
    <Ctx.Provider value={{ tokens, goToSection, register }}>
      <div
        ref={containerRef}
        className="scroll-stage no-scrollbar h-dvh overflow-y-scroll overflow-x-hidden"
      >
        {children}
      </div>
      {SECTION_IDS.map((id) => (
        <BurstCard key={id} token={tokens[id]} frames={bursts[id]} />
      ))}
      <SectionArrows
        index={index}
        total={BLOG_INDEX + 1}
        inBlog={inBlog}
        onNext={next}
        onPrev={prev}
      />
    </Ctx.Provider>
  );
}
