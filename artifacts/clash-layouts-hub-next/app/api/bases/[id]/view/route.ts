import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { basesTable, viewsAnalyticsTable } from "@workspace/db/schema";
import { eq, sql } from "drizzle-orm";

export const dynamic = 'force-dynamic';

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await db.update(basesTable).set({ views: sql`${basesTable.views} + 1` }).where(eq(basesTable.id, params.id));

    const today = new Date().toISOString().split("T")[0];
    await db.insert(viewsAnalyticsTable)
      .values({ base_id: params.id, viewed_at: today, count: 1 })
      .onConflictDoUpdate({ target: [viewsAnalyticsTable.base_id, viewsAnalyticsTable.viewed_at], set: { count: sql`${viewsAnalyticsTable.count} + 1` } });

    return NextResponse.json({ message: "View recorded" });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
