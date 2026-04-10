"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Mail } from "lucide-react";
import { toast } from "sonner";

const GOLD = "#C27400";

export function ForgotPasswordClient() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/auth/forgot-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      setSent(true);
    } catch { toast.error("Network error"); } finally { setLoading(false); }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mx-auto mb-4">
            <Mail className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-black">Forgot your password?</h1>
          <p className="text-muted-foreground text-sm mt-1">Enter your email and we'll send a reset link</p>
        </div>
        {sent ? (
          <div className="bg-white rounded-2xl border border-border p-6 text-center">
            <p className="text-sm text-muted-foreground">If that email is registered, a reset link has been sent. Check your inbox.</p>
            <Link href="/login" className="block mt-4 text-sm font-medium hover:underline" style={{ color: GOLD }}>Back to Login</Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-border shadow-sm p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com"
                  className="w-full px-3 py-3 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white" />
              </div>
              <button type="submit" disabled={loading}
                className="w-full py-3 text-white rounded-xl font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2"
                style={{ backgroundColor: GOLD }}>
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? "Sending…" : "Send Reset Link"}
              </button>
            </form>
            <p className="text-center text-sm text-muted-foreground mt-4">
              <Link href="/login" className="hover:underline" style={{ color: GOLD }}>Back to Login</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
