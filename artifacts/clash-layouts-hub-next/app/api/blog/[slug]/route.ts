import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { blogPostsTable } from "@workspace/db/schema";
import { eq, sql } from "drizzle-orm";
import { getUserFromRequest, isAdminEmail } from "@/lib/auth";

export const dynamic = 'force-dynamic';

function mapPost(p: typeof blogPostsTable.$inferSelect) {
  return { ...p, published_at: p.published_at.toISOString(), created_at: p.created_at.toISOString() };
}

export async function GET(_req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const [post] = await db.select().from(blogPostsTable).where(eq(blogPostsTable.slug, params.slug));
    if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await db.update(blogPostsTable).set({ views: sql`${blogPostsTable.views} + 1` }).where(eq(blogPostsTable.id, post.id));
    return NextResponse.json(mapPost(post));
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || !isAdminEmail(user.email)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const data = await req.json();
    const [post] = await db.update(blogPostsTable).set(data).where(eq(blogPostsTable.slug, params.slug)).returning();
    if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(mapPost(post));
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || !isAdminEmail(user.email)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const [post] = await db.delete(blogPostsTable).where(eq(blogPostsTable.slug, params.slug)).returning();
    if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ message: "Deleted" });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
