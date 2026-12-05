import Image from "next/image";

const links = [
  { href: "#demo", label: "Demo" },
  { href: "#why", label: "Why it matters" },
  { href: "#model", label: "How it works" },
  { href: "#impact", label: "Impact" },
  { href: "#team", label: "Team" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface-0 py-12 text-ink">
      <div className="mx-auto w-full max-w-[1200px] px-5 md:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="flex items-center gap-3 text-lg font-semibold leading-6">
              <Image src="/brand/farmore-app-icon.svg" alt="" width={32} height={32} className="size-8" />
              Farmore by Green Labs
            </p>
            <p className="mt-3 max-w-[36rem] text-sm leading-5 text-ink-secondary">
              Built for NextGen Founders 2026, Track 1: Food security and supply resilience
            </p>
          </div>
          <nav aria-label="Footer">
            <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="text-sm text-ink-secondary underline-offset-4 transition-colors duration-150 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="fm-meta mt-10">All demo figures are sample data</p>
      </div>
    </footer>
  );
}
