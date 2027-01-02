import Link from "next/link";
import { HomeLink } from "./home-link";

const linkClass =
  "-mx-1.5 inline-flex min-h-11 items-center px-1.5 whitespace-nowrap underline-offset-[6px] hover:underline sm:text-lg";

export function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-10 bg-panel">
      <div className="grid h-18 grid-cols-[1fr_auto_1fr] items-center gap-3 px-(--gutter)">
        <nav aria-label="Cars" className="flex gap-3 sm:gap-6">
          <Link href="/cars" className={linkClass}>
            Buy<span className="hidden md:inline">&nbsp;a car</span>
          </Link>
          <Link href="/rent" className={linkClass}>
            Rent<span className="hidden md:inline">&nbsp;a car</span>
          </Link>
        </nav>
        <HomeLink className="inline-flex min-h-11 items-center text-center text-xl leading-none sm:text-3xl">
          Musabok Automobiles
        </HomeLink>
        <nav aria-label="Company" className="flex justify-end">
          <a href="#contact" className={linkClass}>
            Contact
          </a>
        </nav>
      </div>
    </header>
  );
}