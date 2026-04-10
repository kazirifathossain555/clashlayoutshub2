"use client";

import { useState } from "react";
import { ExternalLink, Flag } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

function formatDate(s: string) { return new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }

export function AdminReportsClient() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery<any>({
    queryKey: [`/api/reports?page=${page}`],
    queryFn: () => fetch(`/api/reports?page=${page}`).then(r => r.json()),
  });

  return (
    <div>
      <h1 className="text-2xl font-black mb-6">Reports</h1>

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                <th className="text-left px-3 py-2">Base ID</th>
                <th className="text-left px-3 py-2">Reason</th>
                <th className="text-left px-3 py-2 hidden sm:table-cell">IP</th>
                <th className="text-left px-3 py-2 hidden md:table-cell">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => <tr key={i}><td colSpan={4}><div className="h-10 bg-muted animate-pulse" /></td></tr>)
              ) : data?.reports?.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-8 text-muted-foreground text-sm">No reports yet</td></tr>
              ) : data?.reports?.map((report: any) => (
                <tr key={report.id} className="hover:bg-muted/20">
                  <td className="px-3 py-2.5 font-mono text-muted-foreground text-[10px]">{report.base_id.slice(0, 12)}…</td>
                  <td className="px-3 py-2.5">
                    <span className="px-1.5 py-0.5 bg-red-50 text-red-600 rounded-full text-[10px] font-semibold">{report.reason}</span>
                  </td>
                  <td className="px-3 py-2.5 text-muted-foreground hidden sm:table-cell">{report.reporter_ip}</td>
                  <td className="px-3 py-2.5 text-muted-foreground hidden md:table-cell">{formatDate(report.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
