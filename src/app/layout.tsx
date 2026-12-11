import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { site } from "@/content/site";

// Funnel Display untuk judul, Funnel Sans untuk teks, JetBrains Mono untuk label kecil (nomor, jam, timecode).
const display = Funnel_Display({ variable: "--font-funnel-display", subsets: ["latin"], weight: "variable" });
const sans = Funnel_Sans({ variable: "--font-funnel-sans", subsets: ["latin"], weight: "variable" });
const mono = JetBrains_Mono({ variable: "--font-jbmono", subsets: ["latin"], weight: ["400", "500"] });

const siteTitle = "Rizky Rhamadani | Programmer & Video Editor";
const siteDescription =
  "Rizky Rhamadani, programmer dan video editor di Sleman, Yogyakarta. Membangun aplikasi web untuk bisnis dan mengedit video untuk brand, bisnis, dan kreator.";

/** Data terstruktur untuk Google dan mesin pencari AI: siapa Rizky, kerjanya apa, dan tinggal di mana. */
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: "https://rizkyrhamadani.com",
  email: `mailto:${site.email}`,
  jobTitle: ["Fullstack Developer", "Video Editor"],
  knowsAbout: ["Web development", "Next.js", "React", "Video editing"],
  address: { "@type": "PostalAddress", addressLocality: "Sleman", addressRegion: "Daerah Istimewa Yogyakarta", addressCountry: "ID" },
  sameAs: [site.github, site.linkedin],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://rizkyrhamadani.com"),
  title: siteTitle,
  description: siteDescription,
  keywords: [
    "fullstack developer",
    "web developer",
    "video editor",
    "editor video",
    "jasa edit video",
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
    images: [{ url: "/assets/images/og-cover-v2.png", width: 1200, height: 630, alt: siteTitle }],
    type: "website",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/assets/images/og-cover-v2.png"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F2F3F5" },
    { media: "(prefers-color-scheme: dark)", color: "#0D0E10" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // Kelas variabel font dipasang di <html> karena --font-sans di globals.css dihitung di :root.
    <html lang="id" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased min-h-screen bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
        />
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <LanguageProvider>{children}</LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
