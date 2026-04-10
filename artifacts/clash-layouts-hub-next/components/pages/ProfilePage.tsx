"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, Shield, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const GOLD = "#C27400";

export function ProfileClient() {
  const { user, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user === null) router.push("/login");
  }, [user, router]);

  if (!user) return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <div className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-black text-white mx-auto mb-4"
          style={{ backgroundColor: GOLD }}>
          {user.display_name?.slice(0, 2).toUpperCase()}
        </div>
        <h1 className="text-2xl font-black">{user.display_name}</h1>
        <p className="text-muted-foreground text-sm">{user.email}</p>
        {user.is_admin && (
          <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary">
            <Shield className="w-3 h-3" />Administrator
          </span>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border">
          <h2 className="font-bold mb-4">Account Details</h2>
          <div className="space-y-3">
            {[
              { label: "Username", value: user.display_name },
              { label: "Email", value: user.email },
              { label: "Account Type", value: user.is_admin ? "Administrator" : "Member" },
              { label: "Member Since", value: user.created_at ? new Date(user.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "N/A" },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-1">
                <span className="text-sm text-muted-foreground">{label}</span>
                <span className="text-sm font-medium">{value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 space-y-2">
          {user.is_admin && (
            <Link href="/admin" className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-muted transition-colors">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <Shield className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold">Admin Panel</p>
                <p className="text-xs text-muted-foreground">Manage bases, blog posts, and users</p>
              </div>
            </Link>
          )}
          <button onClick={() => { logout(); router.push("/"); }}
            className="w-full flex items-center gap-3 p-3 rounded-xl border border-red-200 hover:bg-red-50 transition-colors text-left">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <LogOut className="w-4 h-4 text-red-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-red-600">Log Out</p>
              <p className="text-xs text-muted-foreground">Sign out of your account</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
