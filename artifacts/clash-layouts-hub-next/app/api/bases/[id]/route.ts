import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { basesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { getUserFromRequest, isAdminEmail } from "@/lib/auth";

export const dynamic = 'force-dynamic';

function mapBase(b: typeof basesTable.$inferSelect) {
  return {
    ...b,
    rating_avg: Number(b.rating_avg),
    health_score: Math.max(0, b.win_rate - b.report_count * 5),
    key_features: b.key_features || [],
    best_against: b.best_against || [],
    created_at: b.created_at.toISOString(),
    updated_at: b.updated_at.toISOString(),
  };
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const [base] = await db.select().from(basesTable).where(eq(basesTable.id, params.id)).limit(1);
    if (!base) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(mapBase(base));
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || !isAdminEmail(user.email))
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json();
    const [base] = await db.update(basesTable).set({ ...body, updated_at: new Date() })
      .where(eq(basesTable.id, params.id)).returning();
    if (!base) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(mapBase(base));
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || !isAdminEmail(user.email))
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const [base] = await db.delete(basesTable).where(eq(basesTable.id, params.id)).returning();
    if (!base) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ message: "Deleted" });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
