"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { hasDarkHero, isActiveNav, MAIN_NAV } from "@/lib/config/navigation";
import { SITE } from "@/lib/config/site";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

/**
 * Transparent with light type while a dark stage sits behind it, solid once
 * the page scrolls under it onto a light ground.
 *
 * "Dark stage" is any element marked `data-header-theme="dark"` — the home
 * hero, a project cover. The hero is several screens tall, so "has the page
 * scrolled" is not the question; "what is behind the header right now" is.
 * Until that has been measured on the client, `hasDarkHero` supplies the
 * server's best guess from the route, so the first paint is already right.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const overDark = hasDarkHero(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [darkBehind, setDarkBehind] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      // The header's midline, tested against every dark stage on the page.
      const line = 40;
      const stages = document.querySelectorAll<HTMLElement>('[data-header-theme="dark"]');
      setDarkBehind(
        Array.from(stages).some((el) => {
          const rect = el.getBoundingClientRect();
          return rect.top <= line && rect.bottom > line;
        }),
      );
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  // Close the mobile menu on navigation. Adjusting state during render is the
  // recommended pattern here — an effect would cause a cascading render.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  // With the menu open the header sits on the menu's paper ground.
  const light = !open && (darkBehind ?? (overDark && !scrolled));

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        open
          ? "bg-canvas"
          : scrolled && !light
            ? "bg-canvas border-border border-b"
            : "bg-transparent",
      )}
    >
      <div className="px-gutter h-header mx-auto flex w-full max-w-[1600px] items-center justify-between gap-6">
        <BrandLogo className={cn(light ? "text-white" : "text-foreground")} />

        <nav aria-label="Main" className="hidden items-center gap-9 md:flex">
          {MAIN_NAV.map((item) => {
            const active = isActiveNav(item.href, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  /* py-3 is what carries the link past the 24px minimum touch
                     target; the type itself is only 12px tall. */
                  "tracking-label relative py-3 text-xs uppercase transition-colors",
                  light ? "text-white/80 hover:text-white" : "text-muted hover:text-foreground",
                  active && (light ? "text-white" : "text-foreground"),
                )}
              >
                {item.label}
                {active && (
                  <span aria-hidden className="bg-lime absolute bottom-1.5 left-0 h-px w-full" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Button
            asChild
            size="sm"
            variant={light ? "onDarkOutline" : "outline"}
            className="max-sm:hidden"
          >
            <Link href={ROUTES.contact}>Contact us</Link>
          </Button>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className={cn(
              "tracking-label text-xs uppercase md:hidden",
              light ? "text-white" : "text-foreground",
            )}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {/* The phone menu takes the whole screen below the bar: the pages, then
          the ways to reach the studio, so nobody has to find the contact page
          to make a call. */}
      <nav
        id="mobile-nav"
        aria-label="Main"
        hidden={!open}
        data-lenis-prevent
        className="bg-canvas border-border px-gutter top-header fixed inset-x-0 bottom-0 flex-col overflow-y-auto border-t pt-8 pb-10 md:hidden [&:not([hidden])]:flex"
      >
        <ul className="flex flex-col">
          {MAIN_NAV.map((item) => (
            <li key={item.href} className="border-border border-b">
              <Link
                href={item.href}
                aria-current={isActiveNav(item.href, pathname) ? "page" : undefined}
                className="font-display aria-[current=page]:text-lime-text block py-4 text-4xl tracking-tight"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-col gap-6 pt-12">
          <Button asChild size="lg">
            <Link href={ROUTES.contact}>Contact us</Link>
          </Button>
          <div className="text-muted flex flex-col gap-2 text-sm">
            <a href={`tel:+${SITE.phoneE164}`} className="text-foreground">
              {SITE.phoneDisplay}
            </a>
            <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer">
              Message on WhatsApp
            </a>
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </div>
        </div>
      </nav>
    </header>
  );
}
