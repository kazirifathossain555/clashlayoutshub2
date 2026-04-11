import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { basesTable } from "@workspace/db/schema";
import { eq, and, desc, asc, ilike, count } from "drizzle-orm";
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

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const townhall = searchParams.get("townhall") ? parseInt(searchParams.get("townhall")!) : undefined;
    const base_type = searchParams.get("base_type") || undefined;
    const difficulty = searchParams.get("difficulty") || undefined;
    const sort = searchParams.get("sort") || "latest";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || undefined;
    const includeUnapproved = searchParams.get("includeUnapproved") === "true";

    const conditions: ReturnType<typeof eq>[] = [];
    if (!includeUnapproved) {
      conditions.push(eq(basesTable.approved, true));
      conditions.push(eq(basesTable.is_active, true));
    }
    if (townhall) conditions.push(eq(basesTable.townhall, townhall));
    if (base_type) conditions.push(eq(basesTable.base_type, base_type));
    if (difficulty) conditions.push(eq(basesTable.difficulty, difficulty));
    if (search) conditions.push(ilike(basesTable.title, `%${search}%`));

    let orderBy;
    switch (sort) {
      case "most_viewed": orderBy = desc(basesTable.views); break;
      case "top_rated": orderBy = desc(basesTable.rating_avg); break;
      case "most_copied": orderBy = desc(basesTable.copies); break;
      default: orderBy = desc(basesTable.created_at);
    }

    const offset = (page - 1) * limit;
    const whereClause = conditions.length ? and(...conditions) : undefined;

    const [bases, [{ total }]] = await Promise.all([
      db.select().from(basesTable).where(whereClause).orderBy(orderBy).limit(limit).offset(offset),
      db.select({ total: count() }).from(basesTable).where(whereClause),
    ]);

    return NextResponse.json({ bases: bases.map(mapBase), total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error("[bases GET]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || !isAdminEmail(user.email))
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json();
    const slug = body.slug || (body.title || "base").toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();

    const [base] = await db.insert(basesTable).values({ ...body, slug }).returning();
    return NextResponse.json(mapBase(base), { status: 201 });
  } catch (err) {
    console.error("[bases POST]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
