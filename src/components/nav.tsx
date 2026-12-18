"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";

type NavLink = { label: string; href: string };

const links: NavLink[] = [
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Blog", href: "/blog" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <header className="fixed top-0 inset-x-0 z-[60]">
      <nav className="flex h-14 w-full items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="font-display text-sm font-700 tracking-[0.22em] uppercase text-foreground transition-colors hover:text-accent-soft"
        >
          {site.name}
        </Link>
        <ul className="flex items-center gap-7 text-sm text-muted">
          {links.map((link) => {
            // Active when on the route itself or one of its children
            // (e.g. /blog highlights on /blog/<slug>).
            const active =
              pathname === link.href ||
              pathname.startsWith(`${link.href}/`);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`link-underline ${
                    active ? "text-foreground" : ""
                  }`}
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
