"use client";

import { useQuery } from "@tanstack/react-query";
import { BarChart3, TrendingUp, Eye, Copy } from "lucide-react";

export function AdminAnalyticsClient() {
  const { data: views, isLoading: viewsLoading } = useQuery<any[]>({
    queryKey: ["/api/analytics/views"],
    queryFn: () => fetch("/api/analytics/views").then(r => r.json()),
  });

  const { data: topBases, isLoading: topLoading } = useQuery<any[]>({
    queryKey: ["/api/analytics/top-bases"],
    queryFn: () => fetch("/api/analytics/top-bases").then(r => r.json()),
  });

  const maxViews = views && views.length > 0 ? Math.max(...views.map(v => v.views), 1) : 1;

  return (
    <div>
      <h1 className="text-2xl font-black mb-6">Analytics</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Views Chart */}
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h2 className="font-bold text-sm">Views (Last 30 Days)</h2>
          </div>
          {viewsLoading ? (
            <div className="h-40 bg-muted rounded-xl animate-pulse" />
          ) : views && views.length > 0 ? (
            <div className="flex items-end gap-0.5 h-40">
              {views.map((row, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-0.5" title={`${row.date}: ${row.views} views`}>
                  <div className="w-full bg-primary/80 rounded-t-sm transition-all" style={{ height: `${(row.views / maxViews) * 100}%`, minHeight: 2 }} />
                </div>
              ))}
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center text-muted-foreground text-sm">No data yet</div>
          )}
        </div>

        {/* Top Bases */}
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-primary" />
            <h2 className="font-bold text-sm">Top Bases by Copies</h2>
          </div>
          {topLoading ? (
            <div className="space-y-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-6 bg-muted rounded animate-pulse" />)}</div>
          ) : topBases && topBases.length > 0 ? (
            <div className="space-y-2">
              {topBases.slice(0, 8).map((base, i) => (
                <div key={base.id} className="flex items-center gap-2">
                  <span className="text-xs font-bold text-muted-foreground w-4">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium truncate">{base.title}</div>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-0.5"><Copy className="w-2.5 h-2.5" />{base.copies?.toLocaleString()}</span>
                      <span className="flex items-center gap-0.5"><Eye className="w-2.5 h-2.5" />{base.views?.toLocaleString()}</span>
                    </div>
                  </div>
                  <span className="th-badge !text-[10px]">TH{base.townhall}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">No data yet</div>
          )}
        </div>
      </div>
    </div>
  );
}
