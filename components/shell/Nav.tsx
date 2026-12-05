"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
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
              <a href={l.href} className="rounded-sm text-sm text-ink-muted transition-colors hover:text-ink">
                {l.label}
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
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              {open ? <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /> : <path d="M2.5 5h11M2.5 11h11" />}
            </svg>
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
                className="block rounded-sm py-3 font-display text-xl text-ink"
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
