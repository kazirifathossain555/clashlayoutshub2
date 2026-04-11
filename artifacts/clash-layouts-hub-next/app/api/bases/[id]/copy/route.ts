import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { basesTable, copiesAnalyticsTable } from "@workspace/db/schema";
import { eq, sql } from "drizzle-orm";

export const dynamic = 'force-dynamic';

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await db.update(basesTable).set({ copies: sql`${basesTable.copies} + 1` }).where(eq(basesTable.id, params.id));

    const today = new Date().toISOString().split("T")[0];
    await db.insert(copiesAnalyticsTable)
      .values({ base_id: params.id, copied_at: today, count: 1 })
      .onConflictDoUpdate({ target: [copiesAnalyticsTable.base_id, copiesAnalyticsTable.copied_at], set: { count: sql`${copiesAnalyticsTable.count} + 1` } });

    return NextResponse.json({ message: "Copy recorded" });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
