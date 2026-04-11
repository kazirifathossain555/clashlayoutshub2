import { NextResponse } from "next/server";
import { db } from "@workspace/db";
import { basesTable, blogPostsTable } from "@workspace/db/schema";
import { eq, and, count, sql } from "drizzle-orm";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [[{ total }], [viewsRow], [copiesRow], [{ blogCount }], thSummary] = await Promise.all([
      db.select({ total: count() }).from(basesTable).where(and(eq(basesTable.approved, true), eq(basesTable.is_active, true))),
      db.select({ totalViews: sql<number>`COALESCE(SUM(${basesTable.views}), 0)` }).from(basesTable),
      db.select({ totalCopies: sql<number>`COALESCE(SUM(${basesTable.copies}), 0)` }).from(basesTable),
      db.select({ blogCount: count() }).from(blogPostsTable),
      db.select({ townhall: basesTable.townhall, count: count(), topType: sql<string>`mode() WITHIN GROUP (ORDER BY ${basesTable.base_type})` })
        .from(basesTable)
        .where(and(eq(basesTable.approved, true), eq(basesTable.is_active, true)))
        .groupBy(basesTable.townhall)
        .orderBy(basesTable.townhall),
    ]);

    return NextResponse.json({
      totalBases: total,
      totalViews: Number(viewsRow?.totalViews ?? 0),
      totalCopies: Number(copiesRow?.totalCopies ?? 0),
      totalBlogPosts: blogCount,
      thSummary,
    });
  } catch (err) {
    console.error("[bases/stats]", err);
    return NextResponse.json({ totalBases: 0, totalViews: 0, totalCopies: 0, totalBlogPosts: 0, thSummary: [] });
  }
}
