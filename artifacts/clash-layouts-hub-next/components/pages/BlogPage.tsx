"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, Eye, ArrowRight, BookOpen } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const GOLD = "#C27400";

function deriveTag(title: string, slug: string): string {
  const text = `${title} ${slug}`.toLowerCase();
  if (text.includes("war")) return "War";
  if (text.includes("farm")) return "Farming";
  if (text.includes("trophy")) return "Trophy";
  if (text.includes("legend")) return "Legend";
  if (text.includes("hybrid")) return "Hybrid";
  if (text.includes("guide")) return "Guide";
  if (text.includes("tip")) return "Tips";
  return "Strategy";
}

function formatDate(dateStr: string) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function BlogPageClient() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery<any>({
    queryKey: [`/api/blog?page=${page}&limit=9`],
    queryFn: () => fetch(`/api/blog?page=${page}&limit=9`).then(r => r.json()),
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-black mb-3">Clash of Clans Blog</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Expert guides, base tips, attack strategies, and meta updates for all Town Hall levels. Updated regularly for 2026.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="bg-muted rounded-xl animate-pulse h-64" />)}
        </div>
      ) : data?.posts?.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.posts.map((post: any) => {
              const tag = deriveTag(post.title, post.slug);
              return (
                <Link key={post.id} href={`/blog/${post.slug}`}
                  className="group flex flex-col bg-white rounded-2xl border border-border overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                  <div className="relative h-48 overflow-hidden bg-muted flex-shrink-0">
                    {post.featured_image ? (
                      <img src={post.featured_image} alt={post.title} loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${GOLD}22 0%, ${GOLD}08 100%)` }}>
                        <BookOpen className="w-10 h-10 opacity-30" style={{ color: GOLD }} />
                      </div>
                    )}
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold backdrop-blur-sm"
                      style={{ backgroundColor: GOLD, color: "#1a1200" }}>{tag}</span>
                  </div>
                  <div className="flex flex-col flex-1 p-5">
                    <h2 className="font-black text-base leading-snug line-clamp-2 mb-2 group-hover:text-primary transition-colors">{post.title}</h2>
                    {post.excerpt && <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-4 flex-1">{post.excerpt}</p>}
                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-border/60">
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5" />{formatDate(post.published_at)}</span>
                        <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{post.views?.toLocaleString() ?? 0}</span>
                      </div>
                      <span className="flex items-center gap-1 text-xs font-bold" style={{ color: GOLD }}>
                        Read More<ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-4 py-2 border border-border rounded-lg text-sm disabled:opacity-40 hover:border-primary/50 transition-colors">← Prev</button>
              <span className="text-sm text-muted-foreground">Page {page} of {data.totalPages}</span>
              <button onClick={() => setPage(p => Math.min(data.totalPages, p + 1))} disabled={page === data.totalPages}
                className="px-4 py-2 border border-border rounded-lg text-sm disabled:opacity-40 hover:border-primary/50 transition-colors">Next →</button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-20 text-muted-foreground">
          <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No blog posts yet</p>
          <p className="text-sm mt-2">Check back soon for Clash of Clans guides and strategies.</p>
        </div>
      )}
    </div>
  );
}
