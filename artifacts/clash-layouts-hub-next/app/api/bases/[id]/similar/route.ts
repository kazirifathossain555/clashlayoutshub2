import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { basesTable } from "@workspace/db/schema";
import { eq, and, ne } from "drizzle-orm";

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const [base] = await db.select().from(basesTable).where(eq(basesTable.id, params.id)).limit(1);
    if (!base) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const similar = await db.select().from(basesTable)
      .where(and(
        eq(basesTable.townhall, base.townhall),
        eq(basesTable.base_type, base.base_type),
        ne(basesTable.id, params.id),
        eq(basesTable.approved, true),
        eq(basesTable.is_active, true),
      )).limit(6);

    return NextResponse.json(similar.map(b => ({
      ...b,
      rating_avg: Number(b.rating_avg),
      health_score: Math.max(0, b.win_rate - b.report_count * 5),
      key_features: b.key_features || [],
      best_against: b.best_against || [],
      created_at: b.created_at.toISOString(),
      updated_at: b.updated_at.toISOString(),
    })));
  } catch (err) {
    return NextResponse.json([], { status: 200 });
  }
}
