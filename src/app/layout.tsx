import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { LanguageProvider } from "@/contexts/LanguageContext";

// Bricolage Grotesque untuk judul (berkarakter), Instrument Sans untuk teks (nyaman dibaca).
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: "variable",
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "variable",
});

const siteTitle = "Rizky Rhamadani | Programmer & Video Editor";
const siteDescription =
  "Rizky Rhamadani, programmer dan video editor di Sleman, Yogyakarta. Membangun aplikasi web untuk bisnis dan mengedit video pendek untuk TikTok, Reels, dan Shorts.";

export const metadata: Metadata = {
  metadataBase: new URL("https://rizkyrhamadani.com"),
  title: siteTitle,
  description: siteDescription,
  keywords: [
    "fullstack developer",
    "web developer",
    "video editor",
    "editor video pendek",
    "Next.js",
    "Sleman",
    "Yogyakarta",
    "Rizky Rhamadani",
  ],
  authors: [{ name: "Rizky Rhamadani" }],
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: "https://rizkyrhamadani.com",
    siteName: "Rizky Rhamadani",
    images: [{ url: "/assets/images/og-cover.png", width: 1200, height: 630, alt: siteTitle }],
    type: "website",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/assets/images/og-cover.png"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EDEFF3" },
    { media: "(prefers-color-scheme: dark)", color: "#10131A" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // Kelas variabel font dipasang di <html> karena --font-sans di globals.css dihitung di :root.
    <html lang="id" className={`${bricolage.variable} ${instrument.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased min-h-screen bg-background text-foreground">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <LanguageProvider>{children}</LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
