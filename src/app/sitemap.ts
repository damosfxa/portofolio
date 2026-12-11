import type { MetadataRoute } from "next";

const BASE = "https://rizkyrhamadani.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: BASE, changeFrequency: "monthly", priority: 1 },
    { url: `${BASE}/programming`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/editor`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/ringkas`, changeFrequency: "monthly", priority: 0.5 },
  ];
}
