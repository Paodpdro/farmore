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
    <footer className="bg-forest-deep py-14 text-on-ink md:py-20">
      <div className="mx-auto w-full max-w-[1200px] px-5 md:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="flex items-center gap-3 font-display text-3xl">
              <Mark />
              Farmore
            </p>
            <p className="mt-3 text-on-ink-muted">Grow the same, earn more.</p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-8 gap-y-3">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-base text-on-ink-muted underline-offset-4 hover:text-on-ink hover:underline">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-forest-line pt-6 text-sm text-on-ink-muted md:flex-row md:justify-between">
          <p>© {year} Farmore</p>
          <div className="space-y-1 md:max-w-[60ch] md:text-right">
            <p>Proof of concept. Demo figures are sample data; By the numbers figures are sourced.</p>
            <p>
              Map: Qatar boundaries from{" "}
              <a href="https://www.geoboundaries.org" className="underline hover:text-on-ink" target="_blank" rel="noopener noreferrer">geoBoundaries</a>{" "}
              (Qatar Open Data Portal, CC BY 4.0). Bahrain and Saudi Arabia ©{" "}
              <a href="https://www.openstreetmap.org/copyright" className="underline hover:text-on-ink" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>, ODbL. UAE: geoBoundaries, public domain.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
