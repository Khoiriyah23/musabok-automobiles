import type { Metadata } from "next";
import { Sofia_Sans_Semi_Condensed } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const sofia = Sofia_Sans_Semi_Condensed({
  variable: "--font-sofia",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: {
    default: "Musabok Automobiles",
    template: "%s | Musabok Automobiles",
  },
  description: "Tokunbo cars for sale in Ibadan.",
  // Remove before launch: keeps the unfinished site out of Google
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${sofia.variable} antialiased`}>
      <body className="flex min-h-svh flex-col font-sans">
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}