"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { motion } from "@/lib/tokens";

const EASE = `cubic-bezier(${motion.ease.join(",")})`;

/* Lucide-style icons: 16px, 1.5px stroke, currentColor. */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}
export const PlayIcon = () => (
  <Icon>
    <polygon points="6 4 20 12 6 20 6 4" />
  </Icon>
);
export const PauseIcon = () => (
  <Icon>
    <rect x="6" y="4" width="4" height="16" />
    <rect x="14" y="4" width="4" height="16" />
  </Icon>
);
export const ResetIcon = () => (
  <Icon>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </Icon>
);
export const CopyIcon = () => (
  <Icon>
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15V5a2 2 0 0 1 2-2h8" />
  </Icon>
);
export const DownloadIcon = () => (
  <Icon>
    <path d="M12 3v12" />
    <path d="m7 10 5 5 5-5" />
    <path d="M4 21h16" />
  </Icon>
);

/** Entrance: fade and rise 8px over 400ms, once. With reduced motion it renders in place. */
export function Rise({
  children,
  reduced,
  className = "",
  style,
}: {
  children: ReactNode;
  reduced: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const [shown, setShown] = useState(reduced);
  useEffect(() => {
    if (reduced) return;
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, [reduced]);
  const animate = !reduced;
  return (
    <div
      className={className}
      style={{
        ...style,
        opacity: shown || !animate ? 1 : 0,
        transform: shown || !animate ? "none" : `translateY(${motion.reveal.y}px)`,
        transition: animate ? `opacity 400ms ${EASE}, transform 400ms ${EASE}` : "none",
      }}
    >
      {children}
    </div>
  );
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

export function downloadText(filename: string, text: string, mime = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
