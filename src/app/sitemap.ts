import type { MetadataRoute } from "next";
import { getFeaturedLocations, searchListings } from "@/lib/repository";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://sahihihomes.co.tz";
  const [{ items }, locations] = await Promise.all([
    searchListings(),
    getFeaturedLocations(),
  ]);

  const staticDate = new Date("2026-11-16T00:00:00Z");

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: staticDate,
      changeFrequency: "hourly",
      priority: 1,
    },
    {
      url: `${baseUrl}/sell`,
      lastModified: staticDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/foreign-buyers`,
      lastModified: staticDate,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: staticDate,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${baseUrl}/help`,
      lastModified: staticDate,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: staticDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: staticDate,
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];

  const locationRoutes: MetadataRoute.Sitemap = locations.map((loc) => ({
    url: `${baseUrl}/?location=${loc.slug}`,
    lastModified: staticDate,
    changeFrequency: "daily",
    priority: 0.85,
  }));

  const propertyRoutes: MetadataRoute.Sitemap = items.map((item) => ({
    url: `${baseUrl}/properties/${item.slug}`,
    lastModified: new Date(item.published_at),
    changeFrequency: "daily",
    priority: item.is_verified ? 0.95 : 0.7,
  }));

  return [...staticRoutes, ...locationRoutes, ...propertyRoutes];
}
