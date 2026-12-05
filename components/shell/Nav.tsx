"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "./primitives";
import { PauseMotionToggle } from "./PauseMotionToggle";

const links = [
  { href: "#demo", label: "Live demo" },
  { href: "#why", label: "Why it matters" },
  { href: "#model", label: "How it works" },
  { href: "#impact", label: "Impact" },
  { href: "#team", label: "Team" },
  { href: "#faq", label: "FAQ" },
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
      className={`sticky top-0 z-50 border-b bg-surface-100/90 backdrop-blur transition-colors duration-150 ${
        scrolled || open ? "border-line" : "border-transparent"
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between gap-6 px-5 md:px-8">
        <a href="#top" className="flex shrink-0 items-center gap-2 rounded-sm text-base font-semibold text-ink no-underline" aria-label="Farmore, back to top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/farmore-app-icon.svg" alt="" width={28} height={28} className="size-7 rounded-[6px]" />
          Farmore
        </a>

        <ul className="hidden flex-1 items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="block h-8 rounded-sm px-3 text-sm font-medium leading-8 text-ink-secondary no-underline transition-colors duration-150 hover:bg-surface-200 hover:text-ink"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <PauseMotionToggle />
          <Button href="#contact" variant="primary" size="sm">
            Partner with us
          </Button>
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="fm-btn fm-btn-sm w-8 justify-center px-0 lg:hidden"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              {open ? <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /> : <path d="M2.5 5h11M2.5 11h11" />}
            </svg>
          </button>
        </div>
      </nav>

      {open ? (
        <ul id="mobile-menu" ref={menuRef} className="mx-auto flex w-full max-w-[1200px] flex-col px-5 pb-3 lg:hidden">
          {links.map((l) => (
            <li key={l.href} className="border-t border-line first:border-t-0">
              <a href={l.href} onClick={() => close(false)} className="block rounded-sm py-3 text-base font-medium text-ink no-underline">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </header>
  );
}
