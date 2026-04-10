"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Shield } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const GOLD = "#C27400";

export function LoginPageClient() {
  const { login } = useAuth();
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await r.json();
      if (!r.ok) { toast.error(data.error || "Login failed"); return; }
      login(data.token, data.user);
      toast.success("Logged in!");
      router.push(data.user.is_admin ? "/admin" : "/");
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  }

  const inputCls = "w-full px-3 py-3 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white transition-colors";

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mx-auto mb-4">
            <Shield className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-black">Welcome back</h1>
          <p className="text-muted-foreground text-sm mt-1">Log in to your ClashLayoutsHub account</p>
        </div>

        <div className="bg-white rounded-2xl border border-border shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-id" className="block text-sm font-medium mb-1.5">Email or Username</label>
              <input id="login-id" type="text" value={identifier} onChange={e => setIdentifier(e.target.value)}
                required placeholder="Enter email or username" autoComplete="username" className={inputCls} />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-pw" className="text-sm font-medium">Password</label>
                <Link href="/forgot-password" className="text-xs font-medium text-muted-foreground hover:underline" style={{ color: GOLD }}>Forgot password?</Link>
              </div>
              <div className="relative">
                <input id="login-pw" type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                  required placeholder="••••••••" autoComplete="current-password" className={`${inputCls} pr-11`} />
                <button type="button" onClick={() => setShowPw(!showPw)} aria-label={showPw ? "Hide" : "Show"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3 text-white rounded-xl font-bold text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-1 active:scale-[0.98]"
              style={{ backgroundColor: GOLD }}>
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? "Logging in…" : "Log In"}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-5">
            Don't have an account?{" "}
            <Link href="/signup" className="font-semibold hover:underline" style={{ color: GOLD }}>Sign up free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
