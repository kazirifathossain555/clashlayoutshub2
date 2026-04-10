import { MetadataRoute } from "next";
import { db } from "@workspace/db";
import { basesTable, blogPostsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const BASE_URL = "https://clashlayoutshub.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${BASE_URL}/blog`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/submit-base`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/privacy-policy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/terms`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/cookie-policy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/dmca`, changeFrequency: "yearly", priority: 0.3 },
    ...[3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18].map(th => ({
      url: `${BASE_URL}/th/${th}`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];

  try {
    const [bases, posts] = await Promise.all([
      db.select({ slug: basesTable.slug, updated_at: basesTable.updated_at })
        .from(basesTable)
        .where(and(eq(basesTable.is_active, true), eq(basesTable.approved, true)))
        .limit(5000),
      db.select({ slug: blogPostsTable.slug, published_at: blogPostsTable.published_at })
        .from(blogPostsTable)
        .where(eq(blogPostsTable.published, true))
        .limit(1000),
    ]);

    const baseRoutes: MetadataRoute.Sitemap = bases.map(b => ({
      url: `${BASE_URL}/base/${b.slug}`,
      lastModified: b.updated_at,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    const blogRoutes: MetadataRoute.Sitemap = posts.map(p => ({
      url: `${BASE_URL}/blog/${p.slug}`,
      lastModified: p.published_at,
      changeFrequency: "monthly",
      priority: 0.7,
    }));

    return [...staticRoutes, ...baseRoutes, ...blogRoutes];
  } catch {
    return staticRoutes;
  }
}
