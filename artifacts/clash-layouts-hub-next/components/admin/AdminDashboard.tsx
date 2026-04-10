"use client";

import Link from "next/link";
import { Database, FileText, InboxIcon, Flag, BarChart3, Eye, Copy } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface DashData {
  totalBases: number; totalViews: number; pendingSubmissions: number; activeReports: number;
  basesByTownhall: { townhall: number; count: number }[];
}

export function AdminDashboardClient() {
  const { data, isLoading } = useQuery<DashData>({
    queryKey: ["/api/analytics/dashboard"],
    queryFn: () => fetch("/api/analytics/dashboard").then(r => r.json()),
  });

  const cards = [
    { label: "Total Bases", value: data?.totalBases ?? 0, icon: Database, href: "/admin/bases", color: "text-blue-600 bg-blue-50" },
    { label: "Total Views", value: (data?.totalViews ?? 0).toLocaleString(), icon: Eye, href: "/admin/analytics", color: "text-purple-600 bg-purple-50" },
    { label: "Pending Submissions", value: data?.pendingSubmissions ?? 0, icon: InboxIcon, href: "/admin/submissions", color: "text-yellow-600 bg-yellow-50" },
    { label: "Active Reports", value: data?.activeReports ?? 0, icon: Flag, href: "/admin/reports", color: "text-red-600 bg-red-50" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-black mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map(card => (
          <Link key={card.label} href={card.href}
            className="bg-white rounded-xl border border-border p-5 hover:shadow-md transition-all">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.color} mb-3`}>
              <card.icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-black mb-1">{isLoading ? "—" : card.value}</div>
            <div className="text-xs text-muted-foreground">{card.label}</div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-border p-5">
          <h2 className="font-bold mb-4 text-sm">Bases by Town Hall</h2>
          {isLoading ? (
            <div className="space-y-2">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-4 bg-muted rounded animate-pulse" />)}</div>
          ) : (
            <div className="space-y-2">
              {data?.basesByTownhall?.map(th => (
                <div key={th.townhall} className="flex items-center gap-3">
                  <span className="text-xs font-medium w-10 shrink-0">TH{th.townhall}</span>
                  <div className="flex-1 bg-muted rounded-full h-2">
                    <div className="h-2 bg-primary rounded-full" style={{ width: `${Math.min(100, (th.count / Math.max(1, ...data.basesByTownhall.map(t => t.count))) * 100)}%` }} />
                  </div>
                  <span className="text-xs text-muted-foreground w-8 text-right">{th.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-border p-5">
          <h2 className="font-bold mb-4 text-sm">Quick Actions</h2>
          <div className="space-y-2">
            {[
              { href: "/admin/bases", label: "Add New Base", icon: Database },
              { href: "/admin/blog", label: "Write Blog Post", icon: FileText },
              { href: "/admin/submissions", label: "Review Submissions", icon: InboxIcon },
              { href: "/admin/reports", label: "Check Reports", icon: Flag },
              { href: "/admin/analytics", label: "View Analytics", icon: BarChart3 },
            ].map(action => (
              <Link key={action.href} href={action.href}
                className="flex items-center gap-3 px-3 py-2 rounded-xl border border-border hover:bg-muted transition-colors text-sm">
                <action.icon className="w-4 h-4 text-muted-foreground" />
                {action.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
