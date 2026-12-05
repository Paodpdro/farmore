const links = [
  { href: "#demo", label: "Demo" },
  { href: "#why", label: "Why it matters" },
  { href: "#what", label: "What Farmore does" },
  { href: "#principles", label: "How we build" },
  { href: "#who", label: "Who it\u2019s for" },
  { href: "#roadmap", label: "Roadmap" },
  { href: "#team", label: "Team" },
];

// Fixed at build: Next 16 Cache Components forbids new Date() during prerender.
const COPYRIGHT_YEAR = 2026;

export function Footer() {
  const year = COPYRIGHT_YEAR;
  return (
    <footer className="border-t border-line bg-surface-100 py-14 text-ink md:py-20">
      <div className="mx-auto w-full max-w-[1200px] px-5 md:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div>
            {/* Design system: the full logo (wordmark + app icon) is the website footer lockup */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/farmore-logo-full.svg" alt="Farmore" className="h-14 w-auto" />
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-8 gap-y-3">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-base text-ink-secondary underline-offset-4 hover:text-ink hover:underline">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-line pt-6 text-[13px] leading-5 text-ink-muted md:flex-row md:justify-between">
          <p>© {year} Farmore</p>
          <div className="space-y-1 md:max-w-[60ch] md:text-right">
            <p>Proof of concept. Demo figures are sample data; statistics carry their sources.</p>
            <p>
              Map: Qatar boundaries from{" "}
              <a href="https://www.geoboundaries.org" className="underline hover:text-ink" target="_blank" rel="noopener noreferrer">geoBoundaries</a>{" "}
              (Qatar Open Data Portal, CC BY 4.0). Bahrain and Saudi Arabia ©{" "}
              <a href="https://www.openstreetmap.org/copyright" className="underline hover:text-ink" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>, ODbL. UAE: geoBoundaries, public domain.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
