import type { MetadataRoute } from "next";

// El sitio es una sola página; si se agregan páginas nuevas, sumarlas aquí.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://www.iglesiaimep.com",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
