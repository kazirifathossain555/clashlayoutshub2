import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq, sql } from "drizzle-orm";
import { makeToken, publicUser } from "@/lib/auth";

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { email, display_name, password } = await req.json();

    if (!email || !display_name || !password)
      return NextResponse.json({ error: "email, display_name, and password are required" }, { status: 400 });
    if (password.length < 6)
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });

    const existingEmail = await db.select({ id: usersTable.id }).from(usersTable)
      .where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (existingEmail.length)
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });

    const existingUsername = await db.select({ id: usersTable.id }).from(usersTable)
      .where(eq(sql`lower(${usersTable.display_name})`, display_name.toLowerCase())).limit(1);
    if (existingUsername.length)
      return NextResponse.json({ error: "This username is already taken." }, { status: 409 });

    const password_hash = await bcrypt.hash(password, 12);
    const [user] = await db.insert(usersTable)
      .values({ email: email.toLowerCase(), display_name, password_hash })
      .returning();

    const token = makeToken(user.id);
    return NextResponse.json({ token, user: publicUser(user) }, { status: 201 });
  } catch (err) {
    console.error("[register]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
