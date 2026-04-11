import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { commentsTable, basesTable } from "@workspace/db/schema";
import { eq, desc, sql } from "drizzle-orm";

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, { params }: { params: { baseId: string } }) {
  try {
    const comments = await db.select().from(commentsTable)
      .where(eq(commentsTable.base_id, params.baseId))
      .orderBy(desc(commentsTable.created_at));
    return NextResponse.json(comments.map(c => ({ ...c, created_at: c.created_at.toISOString() })));
  } catch {
    return NextResponse.json([]);
  }
}

export async function POST(req: NextRequest, { params }: { params: { baseId: string } }) {
  try {
    const body = await req.json();
    const [comment] = await db.insert(commentsTable)
      .values({ base_id: params.baseId, ...body }).returning();

    if (body.rating) {
      const allRatings = await db.select({ rating: commentsTable.rating })
        .from(commentsTable).where(eq(commentsTable.base_id, params.baseId));
      const validRatings = allRatings.filter(r => r.rating != null).map(r => r.rating!);
      if (validRatings.length > 0) {
        const avg = validRatings.reduce((a, b) => a + b, 0) / validRatings.length;
        await db.update(basesTable)
          .set({ rating_avg: avg.toFixed(2), rating_count: validRatings.length })
          .where(eq(basesTable.id, params.baseId));
      }
    }

    return NextResponse.json({ ...comment, created_at: comment.created_at.toISOString() }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
