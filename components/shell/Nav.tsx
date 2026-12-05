"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "./primitives";
import { PauseMotionToggle } from "./PauseMotionToggle";

const links = [
  { href: "#demo", label: "Demo" },
  { href: "#numbers", label: "By the numbers" },
  { href: "#what", label: "What Farmore does" },
  { href: "#roadmap", label: "Roadmap" },
  { href: "#team", label: "Team" },
] as const;

function subscribeScroll(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
}
const getScrolled = () => window.scrollY > 8;
const getScrolledServer = () => false;

function Mark() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true" className="text-primary">
      <path d="M13 15V8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M13 9c0-3 2-5 5.5-5 0 3-2 5-5.5 5Z" fill="currentColor" />
      <path d="M13 11.5C13 9 11.2 7.5 8 7.5c0 2.6 1.8 4 5 4Z" fill="currentColor" opacity="0.55" />
      <path d="M3 18.5h20M3 22.5h20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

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
      className={`sticky top-0 z-50 border-b bg-bg/80 backdrop-blur transition-colors ${
        scrolled || open ? "border-line" : "border-transparent"
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-3 px-5 md:px-8">
        <a href="#top" className="flex items-center gap-2 rounded-sm" aria-label="Farmore, back to top">
          <Mark />
          <span className="font-display text-xl font-medium tracking-tight text-ink">Farmore</span>
        </a>

        <ul className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                aria-current={active === l.href ? "location" : undefined}
                className={`relative rounded-sm py-1 text-sm transition-colors ${
                  active === l.href ? "font-medium text-primary" : "text-ink-muted hover:text-primary"
                }`}
              >
                {l.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-primary transition-transform duration-500 ${
                    active === l.href ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <PauseMotionToggle />
          <Button href="#contact" size="sm">
            Partner<span className="max-[420px]:sr-only">&nbsp;with us</span>
          </Button>
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-white/60 text-ink lg:hidden"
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
                className={`block rounded-sm py-3 font-display text-xl ${active === l.href ? "text-primary" : "text-ink"}`}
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
    const ids = [...links.map((l) => l.href.slice(1)), "top", "contact"];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return active;
}
