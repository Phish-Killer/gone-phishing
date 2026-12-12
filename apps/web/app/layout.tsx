// Root layout for the Next.js app: the HTML shell, fonts and global styles.
// Each page renders its own PageShell + Header (see components/PageShell.tsx).
import type { Metadata } from "next";
import { JetBrains_Mono, Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: "Gone Phishing",
  description: "Check a link or an email before you click.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${jetbrains.variable}`}>
      <body className="bg-white font-sans text-black antialiased">{children}</body>
    </html>
  );
}
