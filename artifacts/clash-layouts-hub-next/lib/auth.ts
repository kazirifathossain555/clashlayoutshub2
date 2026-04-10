import jwt from "jsonwebtoken";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";

const JWT_SECRET = process.env.SESSION_SECRET || "clash-jwt-secret-2026";
const TOKEN_TTL = "30d";

export function isAdminEmail(email: string): boolean {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) return false;
  return email.toLowerCase() === adminEmail.toLowerCase();
}

export function makeToken(userId: string, isAdmin = false): string {
  return jwt.sign({ sub: userId, admin: isAdmin }, JWT_SECRET, { expiresIn: TOKEN_TTL });
}

export function verifyToken(token: string): { sub: string; admin?: boolean } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { sub: string; admin?: boolean };
  } catch {
    return null;
  }
}

export function getTokenFromRequest(req: NextRequest): string | null {
  const auth = req.headers.get("authorization");
  return auth?.startsWith("Bearer ") ? auth.slice(7) : null;
}

export async function getUserFromRequest(req: NextRequest) {
  const token = getTokenFromRequest(req);
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, payload.sub)).limit(1);
  return user ?? null;
}

export function publicUser(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id,
    email: user.email,
    display_name: user.display_name,
    is_admin: isAdminEmail(user.email),
    created_at: user.created_at,
  };
}

export function makeAdminToken(userId: string): string {
  return jwt.sign({ sub: userId, admin: true }, JWT_SECRET, { expiresIn: TOKEN_TTL });
}
