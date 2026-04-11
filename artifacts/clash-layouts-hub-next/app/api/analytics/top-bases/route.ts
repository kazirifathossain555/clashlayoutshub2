import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { basesTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { getUserFromRequest, isAdminEmail } from "@/lib/auth";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || !isAdminEmail(user.email)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const bases = await db.select().from(basesTable).where(eq(basesTable.is_active, true)).orderBy(desc(basesTable.copies)).limit(10);
    return NextResponse.json(bases.map(b => ({
      ...b, rating_avg: Number(b.rating_avg),
      health_score: Math.max(0, b.win_rate - b.report_count * 5),
      key_features: b.key_features || [], best_against: b.best_against || [],
      created_at: b.created_at.toISOString(), updated_at: b.updated_at.toISOString(),
    })));
  } catch (err) {
    return NextResponse.json([]);
  }
}
