import type { Metadata } from "next";
import { Figtree, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { MotionProvider, Nav, SkipLink } from "@/components/shell";

/* Farmore design system type: Figtree for everything, IBM Plex Mono for readouts. */
const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  /* italic only for the hero's "earn more." */
  style: ["normal", "italic"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Farmore — Grow the same, earn more",
  description:
    "Farmore's module measures what each batch of surplus produce is actually good for, and the network matches it to the F&B buyer who needs exactly that.",
  icons: { icon: "/brand/farmore-app-icon.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${figtree.variable} ${plexMono.variable} antialiased`}
    >
      <body className="min-h-full bg-surface-0 text-ink">
        <MotionProvider>
          <SkipLink />
          <Nav />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
