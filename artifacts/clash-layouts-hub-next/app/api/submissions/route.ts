import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { submissionsTable } from "@workspace/db/schema";
import { eq, desc, count } from "drizzle-orm";
import { getUserFromRequest, isAdminEmail } from "@/lib/auth";

export const dynamic = 'force-dynamic';

function mapSub(s: typeof submissionsTable.$inferSelect) {
  return { ...s, submitted_at: s.submitted_at.toISOString() };
}

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || !isAdminEmail(user.email)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || undefined;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = 20;
    const offset = (page - 1) * limit;

    const whereClause = status ? eq(submissionsTable.status, status) : undefined;
    const [submissions, [{ total }]] = await Promise.all([
      db.select().from(submissionsTable).where(whereClause).orderBy(desc(submissionsTable.submitted_at)).limit(limit).offset(offset),
      db.select({ total: count() }).from(submissionsTable).where(whereClause),
    ]);

    return NextResponse.json({ submissions: submissions.map(mapSub), total, page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const [sub] = await db.insert(submissionsTable).values(body).returning();
    return NextResponse.json(mapSub(sub), { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
