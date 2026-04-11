import { NextRequest, NextResponse } from "next/server";
import { makeAdminToken } from "@/lib/auth";

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password)
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword)
      return NextResponse.json({ error: "Admin not configured" }, { status: 500 });

    if (email.toLowerCase() !== adminEmail.toLowerCase() || password !== adminPassword)
      return NextResponse.json({ error: "Invalid admin credentials" }, { status: 401 });

    const token = makeAdminToken("admin");
    return NextResponse.json({ token, user: { id: "admin", email: adminEmail, display_name: "Admin", is_admin: true } });
  } catch (err) {
    console.error("[admin-login]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
