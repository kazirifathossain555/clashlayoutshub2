"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Copy, Eye, Star, Shield, ChevronRight, Loader2, CheckCircle2, AlertTriangle, Zap } from "lucide-react";
import { useTranslation } from "@/contexts/LanguageContext";
import { BaseCard } from "@/components/base/BaseCard";
import { ReportModal } from "@/components/base/ReportModal";
import { AdUnit } from "@/components/ads/AdUnit";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface BaseDetailClientProps { slug: string }

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hov, setHov] = useState(0);
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(star => (
        <button key={star} type="button" onMouseEnter={() => setHov(star)} onMouseLeave={() => setHov(0)} onClick={() => onChange(star)}>
          <Star className={`w-5 h-5 ${(hov || value) >= star ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
        </button>
      ))}
    </div>
  );
}

export function BaseDetailClient({ slug }: BaseDetailClientProps) {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [copied, setCopied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [name, setName] = useState("");
  const [analyzing, setAnalyzing] = useState(false);

  const { data: base, isLoading } = useQuery<any>({
    queryKey: [`/api/bases/by-slug/${slug}`],
    queryFn: () => fetch(`/api/bases/by-slug/${slug}`).then(r => r.ok ? r.json() : Promise.reject("Not found")),
  });

  const { data: similar } = useQuery<any[]>({
    queryKey: [`/api/bases/${base?.id}/similar`],
    queryFn: () => fetch(`/api/bases/${base?.id}/similar`).then(r => r.json()),
    enabled: !!base?.id,
  });

  const { data: comments } = useQuery<any[]>({
    queryKey: [`/api/comments/${base?.id}`],
    queryFn: () => fetch(`/api/comments/${base?.id}`).then(r => r.json()),
    enabled: !!base?.id,
  });

  const { data: analysis, refetch: runAnalysis } = useQuery<any>({
    queryKey: [`/api/bases/${base?.id}/analyze`],
    queryFn: () => fetch(`/api/bases/${base?.id}/analyze`).then(r => r.json()),
    enabled: false,
  });

  const commentMutation = useMutation({
    mutationFn: (data: any) => fetch(`/api/comments/${base.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [`/api/comments/${base?.id}`] });
      setComment(""); setRating(0); setName("");
      toast.success("Comment posted!");
    },
    onError: () => toast.error("Failed to post comment"),
  });

  async function handleCopy() {
    if (!base) return;
    try {
      await fetch(`/api/bases/${base.id}/copy`, { method: "POST" });
      window.open(base.layout_link, "_blank", "noopener,noreferrer");
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      window.open(base.layout_link, "_blank", "noopener,noreferrer");
    }
  }

  async function handleView() {
    if (!base) return;
    await fetch(`/api/bases/${base.id}/view`, { method: "POST" });
  }

  async function handleAnalyze() {
    setAnalyzing(true);
    await runAnalysis();
    setAnalyzing(false);
  }

  async function handleCommentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) return;
    commentMutation.mutate({ commenter_name: name || "Anonymous", text: comment, rating: rating || undefined });
  }

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded-xl w-2/3" />
          <div className="h-64 bg-muted rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!base) return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center">
      <h1 className="text-2xl font-bold mb-2">Base Not Found</h1>
      <p className="text-muted-foreground mb-6">This base layout doesn't exist or has been removed.</p>
      <Link href="/" className="px-6 py-3 bg-primary text-white rounded-xl font-medium">Go Home</Link>
    </div>
  );

  const healthScore = base.health_score ?? Math.max(0, (base.win_rate ?? 80) - (base.report_count ?? 0) * 5);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8" onMouseEnter={handleView}>
      <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6 flex-wrap">
        <Link href="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href={`/th/${base.townhall}`} className="hover:text-primary">TH{base.townhall} Bases</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-foreground font-medium truncate max-w-[200px]">{base.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Base Image */}
          <div className="bg-white rounded-2xl border border-border overflow-hidden">
            <div className="relative aspect-[4/3] overflow-hidden bg-muted">
              {base.image_url ? (
                <img src={base.image_url} alt={base.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-border">
                  <Shield className="w-20 h-20 text-muted-foreground/20" />
                </div>
              )}
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="th-badge">TH{base.townhall}</span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-secondary/10 text-secondary">{base.base_type}</span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground">{base.difficulty}</span>
                  </div>
                  <h1 className="text-2xl font-black">{base.title}</h1>
                </div>
                <div className="text-center">
                  <div className={`text-2xl font-black ${healthScore >= 70 ? "text-green-600" : healthScore >= 40 ? "text-yellow-600" : "text-red-600"}`}>
                    {healthScore}
                  </div>
                  <div className="text-xs text-muted-foreground">Health</div>
                </div>
              </div>

              {base.description && <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{base.description}</p>}

              <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Eye className="w-4 h-4" />{(base.views ?? 0).toLocaleString()} views</span>
                <span className="flex items-center gap-1"><Copy className="w-4 h-4" />{(base.copies ?? 0).toLocaleString()} copies</span>
                {base.rating_avg && base.rating_count > 0 && (
                  <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />{Number(base.rating_avg).toFixed(1)} ({base.rating_count})</span>
                )}
                <span>Win Rate: <strong className="text-foreground">{base.win_rate}%</strong></span>
              </div>
            </div>
          </div>

          {/* AI Analysis */}
          <div className="bg-white rounded-2xl border border-border p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-bold">{t.aiAnalysis}</h2>
              </div>
              {!analysis?.analysis && (
                <button onClick={handleAnalyze} disabled={analyzing}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm rounded-xl font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50">
                  {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                  {analyzing ? "Analyzing…" : t.analyzeBase}
                </button>
              )}
            </div>
            {analysis?.analysis ? (
              <div className="prose prose-sm max-w-none text-muted-foreground leading-relaxed">
                <p>{analysis.analysis}</p>
                {analysis.cached && <p className="text-xs text-muted-foreground mt-2 italic">AI analysis (cached)</p>}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{t.aiAnalysisDescription}</p>
            )}
          </div>

          <AdUnit slot="base-detail-mid" className="my-4" />

          {/* Comments */}
          <div className="bg-white rounded-2xl border border-border p-5">
            <h2 className="text-lg font-bold mb-4">{t.comments} ({comments?.length ?? 0})</h2>
            <form onSubmit={handleCommentSubmit} className="space-y-3 mb-6">
              <div>
                <label className="block text-xs font-medium mb-1">Your Name (optional)</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Anonymous"
                  className="w-full px-3 py-2 text-sm border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Rate this base</label>
                <StarRating value={rating} onChange={setRating} />
              </div>
              <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder={t.leaveComment} rows={3}
                className="w-full px-3 py-2 text-sm border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none" />
              <button type="submit" disabled={!comment.trim() || commentMutation.isPending}
                className="px-4 py-2 bg-primary text-white text-sm rounded-xl font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50">
                {commentMutation.isPending ? "Posting…" : t.postComment}
              </button>
            </form>

            <div className="space-y-4">
              {comments?.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No comments yet. Be the first!</p>}
              {comments?.map((c: any) => (
                <div key={c.id} className="border-b border-border pb-4 last:border-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm">{c.commenter_name || "Anonymous"}</span>
                    {c.rating && (
                      <span className="flex items-center gap-1 text-xs text-yellow-500">
                        <Star className="w-3 h-3 fill-yellow-400" />{c.rating}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{c.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-border p-5 sticky top-20">
            <button onClick={handleCopy}
              className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-base transition-all ${copied ? "bg-green-600" : "bg-primary hover:bg-primary/90"} text-white`}>
              {copied ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              {copied ? t.copiedToClipboard : t.copyLayout}
            </button>

            <div className="mt-4 space-y-2">
              {base.key_features?.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Key Features</h4>
                  <ul className="space-y-1">
                    {base.key_features.map((f: string, i: number) => (
                      <li key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="w-1.5 h-1.5 bg-primary rounded-full" />{f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {base.best_against?.length > 0 && (
                <div className="mt-3">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Best Against</h4>
                  <div className="flex flex-wrap gap-1">
                    {base.best_against.map((a: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 bg-secondary/10 text-secondary text-xs rounded-full">{a}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-border">
              <button onClick={() => setReportOpen(true)}
                className="w-full flex items-center justify-center gap-2 py-2 text-sm text-muted-foreground hover:text-destructive border border-border rounded-xl hover:border-destructive/30 transition-colors">
                <AlertTriangle className="w-4 h-4" /> {t.reportIssue}
              </button>
            </div>
          </div>

          <AdUnit slot="base-detail-sidebar" />

          {/* Similar Bases */}
          {similar && similar.length > 0 && (
            <div>
              <h3 className="font-bold mb-3">{t.similarBases}</h3>
              <div className="space-y-3">
                {similar.slice(0, 3).map(b => <BaseCard key={b.id} base={b} />)}
              </div>
            </div>
          )}
        </div>
      </div>

      <ReportModal baseId={base.id} open={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  );
}
