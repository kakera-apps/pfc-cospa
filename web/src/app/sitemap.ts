import type { MetadataRoute } from "next";
import { ALL_FOODS, STORE_LIST, getSiteUrl } from "@/lib/foods";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/gacha/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/privacy/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  const storePages: MetadataRoute.Sitemap = STORE_LIST.filter(
    (s) => s.id !== "benchmark"
  ).map((store) => ({
    url: `${baseUrl}/stores/${store.id}/`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const itemPages: MetadataRoute.Sitemap = ALL_FOODS.map((food) => ({
    url: `${baseUrl}/items/${food.slug}/`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticPages, ...storePages, ...itemPages];
}
