import type { Metadata } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { MotionProvider, Nav, SkipLink } from "@/components/shell";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Farmore — Grow the same, earn more",
  description:
    "Farmore's module measures what each batch of surplus produce is actually good for, and the network matches it to the F&B buyer who needs exactly that.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${jetbrains.variable} antialiased`}
    >
      <body className="min-h-full bg-bg text-ink">
        <MotionProvider>
          <SkipLink />
          <Nav />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
