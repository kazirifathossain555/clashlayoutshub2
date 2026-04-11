import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { basesTable, submissionsTable, reportsTable } from "@workspace/db/schema";
import { eq, desc, count, sql } from "drizzle-orm";
import { getUserFromRequest, isAdminEmail } from "@/lib/auth";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || !isAdminEmail(user.email)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const [[{ totalBases }], [{ totalViews }], [{ pendingSubmissions }], [{ activeReports }], basesByTH] = await Promise.all([
      db.select({ totalBases: count() }).from(basesTable).where(eq(basesTable.is_active, true)),
      db.select({ totalViews: sql<number>`COALESCE(SUM(${basesTable.views}), 0)` }).from(basesTable),
      db.select({ pendingSubmissions: count() }).from(submissionsTable).where(eq(submissionsTable.status, "pending")),
      db.select({ activeReports: count() }).from(reportsTable),
      db.select({ townhall: basesTable.townhall, count: count() }).from(basesTable).where(eq(basesTable.is_active, true)).groupBy(basesTable.townhall).orderBy(basesTable.townhall),
    ]);

    return NextResponse.json({ totalBases, totalViews: Number(totalViews), pendingSubmissions, activeReports, basesByTownhall: basesByTH });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
