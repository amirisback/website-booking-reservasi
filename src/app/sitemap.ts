import type { MetadataRoute } from "next";
import { seoConfig } from "@/lib/seo";

const staticRoutes = ["", "/layanan", "/booking", "/cek-booking"];

export default function sitemap(): MetadataRoute.Sitemap {
  return staticRoutes.map((route) => ({
    url: `${seoConfig.siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/booking" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/booking" ? 0.9 : 0.8,
  }));
}
