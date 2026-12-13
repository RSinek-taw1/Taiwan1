import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function getSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 1,
    },
    {
      url: `${siteUrl}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/creator`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/privacy`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${siteUrl}/terms`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  // Dynamically include active public squads so Google indexes long-tail city/activity titles
  // (Guest privacy remains 100% locked; crawlers only see title, city & category)
  try {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const activePosts = await prisma.squadPost.findMany({
      where: {
        status: "OPEN",
        startTime: { gte: cutoff },
      },
      select: {
        id: true,
        updatedAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    const squadPages: MetadataRoute.Sitemap = activePosts.map((p) => ({
      url: `${siteUrl}/squad/${p.id}`,
      lastModified: p.updatedAt,
      changeFrequency: "daily",
      priority: 0.75,
    }));

    return [...staticPages, ...squadPages];
  } catch {
    return staticPages;
  }
}
