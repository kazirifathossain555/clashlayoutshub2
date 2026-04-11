import { NextResponse } from "next/server";
import { db } from "@workspace/db";
import { basesTable } from "@workspace/db/schema";
import { eq, and, count, sql } from "drizzle-orm";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const summary = await db.select({
      townhall: basesTable.townhall,
      count: count(),
      topType: sql<string>`mode() WITHIN GROUP (ORDER BY ${basesTable.base_type})`,
    })
      .from(basesTable)
      .where(and(eq(basesTable.approved, true), eq(basesTable.is_active, true)))
      .groupBy(basesTable.townhall)
      .orderBy(basesTable.townhall);

    return NextResponse.json(summary);
  } catch (err) {
    console.error("[townhall-summary]", err);
    return NextResponse.json([]);
  }
}
