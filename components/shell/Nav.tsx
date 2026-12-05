"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Menu, X } from "lucide-react";
import { PauseMotionToggle } from "./PauseMotionToggle";

const links = [
  { href: "#demo", label: "Demo" },
  { href: "#why", label: "Why it matters" },
  { href: "#what", label: "What Farmore does" },
  { href: "#principles", label: "How we build" },
  { href: "#who", label: "Who it\u2019s for" },
  { href: "#roadmap", label: "Roadmap" },
  { href: "#team", label: "Team" },
] as const;

function subscribeScroll(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
}
const getScrolled = () => window.scrollY > 8;
const getScrolledServer = () => false;

export function Nav() {
  const scrolled = useSyncExternalStore(subscribeScroll, getScrolled, getScrolledServer);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  const active = useActiveSection();

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    const onPointer = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) close(false);
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = () => {
      if (mq.matches) close(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    mq.addEventListener("change", onMq);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      mq.removeEventListener("change", onMq);
    };
  }, [open, close]);

  return (
    <header
      ref={wrapRef}
      className={`sticky top-0 z-50 border-b bg-surface-0/90 backdrop-blur transition-colors ${
        scrolled || open ? "border-line" : "border-transparent"
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-3 px-5 md:px-8">
        <a href="#top" className="flex items-center gap-2 rounded-sm" aria-label="Farmore, back to top">
          {/* Design system: in product chrome, the app icon plus "Farmore" in Figtree 600 */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/farmore-app-icon.svg" alt="" width={28} height={28} className="size-7 rounded-[6px]" />
          <span className="text-base font-semibold text-ink">Farmore</span>
        </a>

        <ul className="hidden items-center gap-1 xl:gap-2 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                aria-current={active === l.href ? "location" : undefined}
                className={`block h-8 whitespace-nowrap rounded-sm px-2.5 text-sm font-medium leading-8 no-underline transition-colors duration-150 ${
                  active === l.href ? "bg-brand-tint text-brand-text" : "text-ink-secondary hover:bg-surface-200 hover:text-ink"
                }`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <PauseMotionToggle />
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-9 items-center justify-center rounded-md border border-line-strong bg-surface-100 text-ink lg:hidden"
          >
            {open ? <X size={18} strokeWidth={1.5} aria-hidden="true" /> : <Menu size={18} strokeWidth={1.5} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {open ? (
        <ul
          id="mobile-menu"
          ref={menuRef}
          className="mx-auto flex w-full max-w-[1200px] flex-col px-5 pb-4 lg:hidden"
        >
          {links.map((l) => (
            <li key={l.href} className="border-t border-line first:border-t-0">
              <a
                href={l.href}
                onClick={() => close(false)}
                aria-current={active === l.href ? "location" : undefined}
                className={`block rounded-sm py-3 text-lg font-medium ${active === l.href ? "text-brand-text" : "text-ink"}`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </header>
  );
}

/** The nav link whose section crosses the upper part of the screen. */
function useActiveSection() {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(`#${e.target.id}`);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    const ids = [...links.map((l) => l.href.slice(1)), "top"];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return active;
}
