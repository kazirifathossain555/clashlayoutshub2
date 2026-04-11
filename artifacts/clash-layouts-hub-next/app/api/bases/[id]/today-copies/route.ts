import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { copiesAnalyticsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const today = new Date().toISOString().split("T")[0];
    const result = await db.select({ count: copiesAnalyticsTable.count })
      .from(copiesAnalyticsTable)
      .where(and(eq(copiesAnalyticsTable.base_id, params.id), eq(copiesAnalyticsTable.copied_at, today)))
      .limit(1);

    return NextResponse.json({ todayCopies: result[0]?.count ?? 0 });
  } catch {
    return NextResponse.json({ todayCopies: 0 });
  }
}
