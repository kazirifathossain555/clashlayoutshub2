import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { reportsTable, basesTable } from "@workspace/db/schema";
import { eq, desc, count } from "drizzle-orm";
import { getUserFromRequest, isAdminEmail } from "@/lib/auth";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || !isAdminEmail(user.email)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = 20;
    const offset = (page - 1) * limit;

    const reports = await db.select().from(reportsTable).orderBy(desc(reportsTable.created_at)).limit(limit).offset(offset);
    const [{ total }] = await db.select({ total: count() }).from(reportsTable);

    return NextResponse.json({
      reports: reports.map(r => ({ ...r, created_at: r.created_at.toISOString() })),
      total, page, totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.base_id || !body.reason)
      return NextResponse.json({ error: "base_id and reason are required" }, { status: 400 });

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    await db.insert(reportsTable).values({ base_id: body.base_id, reason: body.reason, reporter_ip: ip });

    const [{ reportCount }] = await db.select({ reportCount: count() }).from(reportsTable).where(eq(reportsTable.base_id, body.base_id));
    if (reportCount >= 5) {
      await db.update(basesTable).set({ is_active: false }).where(eq(basesTable.id, body.base_id));
    } else {
      await db.update(basesTable).set({ report_count: reportCount }).where(eq(basesTable.id, body.base_id));
    }

    return NextResponse.json({ message: "Report submitted. Thank you for helping us maintain quality." }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
