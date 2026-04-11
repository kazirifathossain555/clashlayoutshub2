import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq, or, sql } from "drizzle-orm";
import { makeToken, isAdminEmail, publicUser } from "@/lib/auth";

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { identifier, password } = await req.json();
    if (!identifier || !password)
      return NextResponse.json({ error: "Email/username and password are required" }, { status: 400 });

    const id = identifier.trim().toLowerCase();
    const [user] = await db.select().from(usersTable)
      .where(or(eq(usersTable.email, id), eq(sql`lower(${usersTable.display_name})`, id)))
      .limit(1);

    if (!user) return NextResponse.json({ error: "Invalid email/username or password" }, { status: 401 });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return NextResponse.json({ error: "Invalid email/username or password" }, { status: 401 });

    const admin = isAdminEmail(user.email);
    const token = makeToken(user.id, admin);
    return NextResponse.json({ token, user: publicUser(user) });
  } catch (err) {
    console.error("[login]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
