import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { usersTable, passwordResetTokensTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { randomBytes } from "crypto";
import nodemailer from "nodemailer";

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) return NextResponse.json({ error: "Email is required" }, { status: 400 });

    const [user] = await db.select().from(usersTable)
      .where(eq(usersTable.email, email.toLowerCase())).limit(1);

    if (user) {
      const token = randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await db.insert(passwordResetTokensTable).values({ user_id: user.id, token, expires_at: expiresAt });

      const resetUrl = `${process.env.NEXT_PUBLIC_SITE_URL || "https://clashlayoutshub.com"}/reset-password?token=${token}`;
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: Number(process.env.SMTP_PORT || 587),
        secure: false,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });

      transporter.sendMail({
        from: process.env.SMTP_FROM || "noreply@clashlayoutshub.com",
        to: user.email,
        subject: "Reset your ClashLayoutsHub password",
        html: `<p>Click <a href="${resetUrl}">here</a> to reset your password. Link expires in 1 hour.</p>`,
      }).catch(err => console.error("[forgot-password] email error:", err));
    }

    return NextResponse.json({ message: "If that email is registered, a reset link has been sent." });
  } catch (err) {
    console.error("[forgot-password]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
