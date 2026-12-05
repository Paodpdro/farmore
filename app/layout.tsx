import type { Metadata } from "next";
import { Figtree, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { MotionProvider, Nav, SkipLink } from "@/components/shell";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Farmore: grow the same, earn more",
  description:
    "Farmore measures what each batch of Qatari produce is good for, and routes the surplus to the hotel kitchen, caterer or processor that needs it.",
  icons: { icon: "/brand/farmore-app-icon.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="light" className={`${figtree.variable} ${plexMono.variable}`}>
      <body className="min-h-full">
        <MotionProvider>
          <SkipLink />
          <Nav />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
