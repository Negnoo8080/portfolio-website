import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/content";
import "./globals.css";

const geist = localFont({ src: "../fonts/Geist-Variable.woff2", variable: "--font-geist", weight: "100 900" });

export const metadata: Metadata = { title: site.title, description: site.description, authors: [{ name: site.name }] };
export const viewport: Viewport = { themeColor: "#0c0714", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.variable}>
      <body>{children}</body>
    </html>
  );
}
