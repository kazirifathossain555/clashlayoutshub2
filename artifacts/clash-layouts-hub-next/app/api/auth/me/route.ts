import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest, publicUser } from "@/lib/auth";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json(publicUser(user));
  } catch (err) {
    console.error("[me]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
