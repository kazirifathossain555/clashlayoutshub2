"use client";

import { useState } from "react";
import { Check, X, ExternalLink } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

function formatDate(s: string) { return new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }

export function AdminSubmissionsClient() {
  const qc = useQueryClient();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const params = new URLSearchParams({ page: String(page), ...(status && { status }) });
  const { data, isLoading } = useQuery<any>({
    queryKey: [`/api/submissions?${params}`],
    queryFn: () => fetch(`/api/submissions?${params}`).then(r => r.json()),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, status }: any) => fetch(`/api/submissions/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/submissions"] }); toast.success("Status updated"); },
    onError: () => toast.error("Failed"),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black">Submissions</h1>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} className="px-3 py-2 text-sm border border-border rounded-xl">
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                <th className="text-left px-3 py-2">Submitter</th>
                <th className="text-left px-3 py-2 hidden sm:table-cell">TH / Type</th>
                <th className="text-center px-3 py-2">Status</th>
                <th className="text-left px-3 py-2 hidden md:table-cell">Date</th>
                <th className="text-right px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => <tr key={i}><td colSpan={5}><div className="h-10 bg-muted animate-pulse" /></td></tr>)
              ) : data?.submissions?.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-8 text-muted-foreground text-sm">No submissions found</td></tr>
              ) : data?.submissions?.map((sub: any) => (
                <tr key={sub.id} className="hover:bg-muted/20">
                  <td className="px-3 py-2.5">
                    <div className="font-medium">{sub.submitter_name}</div>
                    {sub.submitter_email && <div className="text-muted-foreground">{sub.submitter_email}</div>}
                  </td>
                  <td className="px-3 py-2.5 hidden sm:table-cell">
                    <span className="th-badge !text-[10px] mr-1">TH{sub.townhall}</span>{sub.base_type}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                      sub.status === "approved" ? "bg-green-50 text-green-700" :
                      sub.status === "rejected" ? "bg-red-50 text-red-600" : "bg-yellow-50 text-yellow-700"
                    }`}>{sub.status}</span>
                  </td>
                  <td className="px-3 py-2.5 text-muted-foreground hidden md:table-cell">{formatDate(sub.submitted_at)}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex justify-end items-center gap-1">
                      {sub.layout_link && (
                        <a href={sub.layout_link} target="_blank" rel="noopener noreferrer" className="p-1 rounded hover:bg-muted transition-colors">
                          <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
                        </a>
                      )}
                      {sub.status !== "approved" && (
                        <button onClick={() => updateMut.mutate({ id: sub.id, status: "approved" })} className="p-1 rounded hover:bg-green-50 transition-colors">
                          <Check className="w-3.5 h-3.5 text-green-600" />
                        </button>
                      )}
                      {sub.status !== "rejected" && (
                        <button onClick={() => updateMut.mutate({ id: sub.id, status: "rejected" })} className="p-1 rounded hover:bg-red-50 transition-colors">
                          <X className="w-3.5 h-3.5 text-red-500" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data?.totalPages > 1 && (
          <div className="flex justify-between items-center px-3 py-2 border-t border-border">
            <span className="text-xs text-muted-foreground">Total: {data.total}</span>
            <div className="flex gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-2 py-1 text-xs border border-border rounded disabled:opacity-40">← Prev</button>
              <span className="px-2 py-1 text-xs">{page}/{data.totalPages}</span>
              <button onClick={() => setPage(p => Math.min(data.totalPages, p + 1))} disabled={page === data.totalPages} className="px-2 py-1 text-xs border border-border rounded disabled:opacity-40">Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
