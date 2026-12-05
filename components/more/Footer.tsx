const links = [
  { href: "#demo", label: "Demo" },
  { href: "#numbers", label: "By the numbers" },
  { href: "#what", label: "What Farmore does" },
  { href: "#roadmap", label: "Roadmap" },
  { href: "#team", label: "Team" },
  { href: "#contact", label: "Contact" },
];

// Fixed at build: Next 16 Cache Components forbids new Date() during prerender.
const COPYRIGHT_YEAR = 2026;

function Mark() {
  return (
    <svg viewBox="0 0 32 32" width={28} height={28} fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="15" className="stroke-on-ink-muted" strokeWidth={1.5} />
      <path d="M16 26V13" className="stroke-primary-soft" strokeWidth={2} strokeLinecap="round" />
      <path d="M16 17c0-4-3-6-7-6 0 4 3 6 7 6zM16 14c0-3.5 2.5-5.5 6.5-5.5 0 3.5-2.5 5.5-6.5 5.5z" className="fill-accent" />
    </svg>
  );
}

export function Footer() {
  const year = COPYRIGHT_YEAR;
  return (
    <footer className="bg-ink py-14 text-on-ink md:py-20">
      <div className="mx-auto w-full max-w-[1200px] px-5 md:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="flex items-center gap-3 font-display text-3xl">
              <Mark />
              Farmore
            </p>
            <p className="mt-3 text-on-ink-muted">Grow what Qatar needs.</p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-8 gap-y-3">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-sm text-on-ink-muted underline-offset-4 hover:text-on-ink hover:underline">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-white/15 pt-6 text-sm text-on-ink-muted md:flex-row md:justify-between">
          <p>© {year} Farmore</p>
          <p>Proof of concept · all figures are sample data.</p>
        </div>
      </div>
    </footer>
  );
}
