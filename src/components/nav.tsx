"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { site } from "@/lib/site";
import type { SectionId } from "@/lib/sections";

type NavLink = { label: string; href: string; section?: SectionId };

const links: NavLink[] = [
  { label: "About", href: "/#about", section: "about" },
  { label: "Projects", href: "/#projects", section: "projects" },
  { label: "Blog", href: "/blog" },
];

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();

  const onLogoClick = (e: React.MouseEvent) => {
    // On the home page, drive the stage back to the landing panel directly.
    // Elsewhere, let the Link navigate to "/".
    if (pathname === "/") {
      e.preventDefault();
      window.dispatchEvent(new Event("goToLanding"));
    }
  };

  const onSectionClick = (e: React.MouseEvent, section: SectionId) => {
    // On the home page, intercept and drive the snap stage + burst directly.
    // Elsewhere, let the router push /#section; the stage reads the hash.
    if (pathname === "/") {
      e.preventDefault();
      window.dispatchEvent(
        new CustomEvent<SectionId>("goToSection", { detail: section }),
      );
    } else {
      e.preventDefault();
      router.push(`/#${section}`);
    }
  };

  return (
    <header className="fixed top-0 inset-x-0 z-[60]">
      <nav className="flex h-14 w-full items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          onClick={onLogoClick}
          className="font-display text-sm font-700 tracking-[0.22em] uppercase text-foreground transition-colors hover:text-accent-soft"
        >
          {site.name}
        </Link>
        <ul className="flex items-center gap-7 text-sm text-muted">
          {links.map((link) => {
            const active =
              link.href === "/blog" && pathname.startsWith("/blog");
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={
                    link.section
                      ? (e) => onSectionClick(e, link.section!)
                      : undefined
                  }
                  className={`link-underline ${active ? "text-foreground" : ""}`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
