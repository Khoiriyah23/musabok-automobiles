"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";

// On the home page the logo scrolls back up. Everywhere else it is a normal link.
export function HomeLink({ className, children }: { className?: string; children: ReactNode }) {
  const isHome = usePathname() === "/";

  const onClick = (event: MouseEvent) => {
    if (!isHome || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    window.scrollTo({ top: 0 }); // smooth, unless the visitor asked for less motion
  };

  return (
    <Link href="/" className={className} onClick={onClick}>
      {children}
    </Link>
  );
}