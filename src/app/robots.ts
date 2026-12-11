import type { MetadataRoute } from "next";

// Halaman admin dan API tidak perlu diindeks mesin pencari.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] },
    sitemap: "https://rizkyrhamadani.com/sitemap.xml",
  };
}
