import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pranay Kakkar",
  description: "Personal portfolio of Pranay Kakkar, a Computer Engineering student at Georgia Tech working across AI/ML, distributed systems, agent security, quantum computing, and software engineering.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased font-body" suppressHydrationWarning={true}>
        <noscript>
          <style>{`.scroll-fade-in, .site-reveal-content, .site-header-reveal--hidden, .site-footer-reveal--hidden { opacity: 1 !important; transform: none !important; pointer-events: auto !important; transition: none !important; }`}</style>
        </noscript>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
