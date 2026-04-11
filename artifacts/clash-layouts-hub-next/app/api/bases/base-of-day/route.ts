import { NextResponse } from "next/server";
import { db } from "@workspace/db";
import { basesTable } from "@workspace/db/schema";
import { eq, and, desc } from "drizzle-orm";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const bases = await db.select().from(basesTable)
      .where(and(eq(basesTable.approved, true), eq(basesTable.is_active, true)))
      .orderBy(desc(basesTable.rating_avg)).limit(1);

    if (!bases[0]) return NextResponse.json({ base: null });

    const b = bases[0];
    return NextResponse.json({
      ...b,
      rating_avg: Number(b.rating_avg),
      health_score: Math.max(0, b.win_rate - b.report_count * 5),
      key_features: b.key_features || [],
      best_against: b.best_against || [],
      created_at: b.created_at.toISOString(),
      updated_at: b.updated_at.toISOString(),
    });
  } catch (err) {
    console.error("[base-of-day]", err);
    return NextResponse.json({ base: null });
  }
}
