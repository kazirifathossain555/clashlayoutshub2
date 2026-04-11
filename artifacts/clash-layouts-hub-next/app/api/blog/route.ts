import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { blogPostsTable } from "@workspace/db/schema";
import { eq, desc, count } from "drizzle-orm";
import { getUserFromRequest, isAdminEmail } from "@/lib/auth";

export const dynamic = 'force-dynamic';

function mapPost(p: typeof blogPostsTable.$inferSelect) {
  return {
    ...p,
    published_at: p.published_at.toISOString(),
    created_at: p.created_at.toISOString(),
  };
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const offset = (page - 1) * limit;

    const [posts, [{ total }]] = await Promise.all([
      db.select().from(blogPostsTable).where(eq(blogPostsTable.published, true))
        .orderBy(desc(blogPostsTable.published_at)).limit(limit).offset(offset),
      db.select({ total: count() }).from(blogPostsTable).where(eq(blogPostsTable.published, true)),
    ]);

    return NextResponse.json({ posts: posts.map(mapPost), total, page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error("[blog GET]", err);
    return NextResponse.json({ posts: [], total: 0, page: 1, totalPages: 0 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || !isAdminEmail(user.email))
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const data = await req.json();
    const slug = data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();

    const [post] = await db.insert(blogPostsTable).values({ ...data, slug }).returning();
    return NextResponse.json(mapPost(post), { status: 201 });
  } catch (err) {
    console.error("[blog POST]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
