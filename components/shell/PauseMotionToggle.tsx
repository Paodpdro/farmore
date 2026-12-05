"use client";

import { useMotionControls } from "./MotionProvider";

export function PauseMotionToggle({ className = "" }: { className?: string }) {
  const { paused, reduced, toggle } = useMotionControls();
  const label = paused ? "Resume motion" : "Pause motion";

  return (
    <button
      type="button"
      aria-pressed={paused}
      disabled={reduced}
      title={reduced ? "Reduced motion is on in your system settings" : undefined}
      onClick={toggle}
      className={`inline-flex h-9 items-center gap-2 rounded-full border border-line bg-white/60 px-3 text-xs font-medium text-ink transition-colors hover:bg-white focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-70 aria-pressed:border-primary/40 aria-pressed:bg-primary-soft ${className}`}
    >
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" fill="currentColor">
        {paused ? (
          <path d="M3 1.8v8.4a.5.5 0 0 0 .76.43l6.9-4.2a.5.5 0 0 0 0-.86l-6.9-4.2A.5.5 0 0 0 3 1.8Z" />
        ) : (
          <>
            <rect x="2.5" y="1.5" width="2.6" height="9" rx="0.8" />
            <rect x="6.9" y="1.5" width="2.6" height="9" rx="0.8" />
          </>
        )}
      </svg>
      <span className="max-sm:sr-only">{label}</span>
    </button>
  );
}
