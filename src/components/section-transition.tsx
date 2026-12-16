"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useScrollStage } from "./scroll-stage";
import type { SectionId } from "@/lib/sections";

/**
 * Wraps a page section and registers it with the ScrollStage, which owns the
 * impact-frame bursts (fired on entry, nav clicks, and arrow advances).
 *
 * Pinned sections fill the viewport and center their content. `terminal` marks
 * the final section (the blog): it is allowed to grow past one screen so its
 * post list can free-scroll.
 */
export function SectionTransition({
  id,
  terminal = false,
  children,
}: {
  id: SectionId;
  terminal?: boolean;
  children: ReactNode;
}) {
  const { register } = useScrollStage();
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    register(id, ref.current);
    return () => register(id, null);
  }, [id, register]);

  return (
    <div
      ref={ref}
      data-section={id}
      className={
        terminal ? "min-h-dvh" : "flex min-h-dvh flex-col justify-center"
      }
    >
      {children}
    </div>
  );
}
