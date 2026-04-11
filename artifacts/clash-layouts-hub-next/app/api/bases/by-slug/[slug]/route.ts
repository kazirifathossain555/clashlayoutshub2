import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { basesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const [base] = await db.select().from(basesTable).where(eq(basesTable.slug, params.slug)).limit(1);
    if (!base) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({
      ...base,
      rating_avg: Number(base.rating_avg),
      health_score: Math.max(0, base.win_rate - base.report_count * 5),
      key_features: base.key_features || [],
      best_against: base.best_against || [],
      created_at: base.created_at.toISOString(),
      updated_at: base.updated_at.toISOString(),
    });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
