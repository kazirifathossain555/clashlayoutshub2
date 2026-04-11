import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { viewsAnalyticsTable } from "@workspace/db/schema";
import { gte, sql } from "drizzle-orm";
import { getUserFromRequest, isAdminEmail } from "@/lib/auth";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || !isAdminEmail(user.email)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const cutoff = thirtyDaysAgo.toISOString().split("T")[0];

    const rows = await db.select({
      date: viewsAnalyticsTable.viewed_at,
      views: sql<number>`SUM(${viewsAnalyticsTable.count})`,
    })
      .from(viewsAnalyticsTable)
      .where(gte(viewsAnalyticsTable.viewed_at, cutoff))
      .groupBy(viewsAnalyticsTable.viewed_at)
      .orderBy(viewsAnalyticsTable.viewed_at);

    return NextResponse.json(rows.map(r => ({ date: r.date, views: Number(r.views) })));
  } catch (err) {
    return NextResponse.json([]);
  }
}
