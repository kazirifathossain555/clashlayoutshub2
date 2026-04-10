"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Flame, TrendingUp, Clock, Users, Database } from "lucide-react";
import { useTranslation } from "@/contexts/LanguageContext";
import { BaseCard } from "@/components/base/BaseCard";
import { useQuery } from "@tanstack/react-query";

const TH_LEVELS = [3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18];
const GOLD = "#C27400";

function THCard({ level, count, topType }: { level: number; count: number; topType: string }) {
  return (
    <Link href={`/th/${level}`}
      className="group bg-white rounded-xl border border-border p-3 sm:p-4 text-center hover:border-primary/50 hover:shadow-md transition-all duration-200">
      <div className="flex items-center justify-center mb-2 h-16">
        <img src={`/assets/townhalls/th${level}.png`} alt={`Town Hall ${level}`} loading="lazy"
          className="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.25)] transition-transform duration-200 group-hover:scale-110"
          onError={(e) => {
            const t = e.currentTarget; t.style.display = "none";
            const fb = t.nextElementSibling as HTMLElement | null;
            if (fb) fb.style.display = "flex";
          }} />
        <div className="w-14 h-14 bg-gradient-to-br from-primary/20 to-primary/5 rounded-xl items-center justify-center hidden">
          <span className="font-black text-lg text-primary">{level}</span>
        </div>
      </div>
      <div className="th-badge inline-block mb-1">TH{level}</div>
      <p className="text-xs text-muted-foreground mt-1">{count} bases</p>
      {topType && <p className="text-xs text-secondary font-medium mt-0.5 truncate">{topType}</p>}
    </Link>
  );
}

export function HomePage() {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const { data: stats } = useQuery<any>({ queryKey: ["/api/bases/stats"], queryFn: () => fetch("/api/bases/stats").then(r => r.json()) });
  const { data: trending } = useQuery<any[]>({ queryKey: ["/api/bases/trending"], queryFn: () => fetch("/api/bases/trending").then(r => r.json()) });
  const { data: latestData } = useQuery<any>({ queryKey: ["/api/bases?sort=latest&limit=12"], queryFn: () => fetch("/api/bases?sort=latest&limit=12").then(r => r.json()) });
  const { data: baseOfDay } = useQuery<any>({ queryKey: ["/api/bases/base-of-day"], queryFn: () => fetch("/api/bases/base-of-day").then(r => r.json()) });
  const { data: blogData } = useQuery<any>({ queryKey: ["/api/blog?limit=3"], queryFn: () => fetch("/api/blog?limit=3").then(r => r.json()) });

  const thMap: Record<number, { count: number; topType: string }> = {};
  stats?.thSummary?.forEach((s: any) => { thMap[s.townhall] = { count: s.count, topType: s.topType }; });

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) router.push(`/?search=${encodeURIComponent(searchQuery.trim())}`);
  }

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="hero-gradient text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl font-black mb-4 leading-tight">
            Best Clash of Clans<br />
            <span style={{ color: "#FFD700" }}>Base Layouts 2026</span>
          </h1>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
            Browse {(stats?.totalBases ?? 0).toLocaleString()}+ verified base layouts for every Town Hall level. Copy with one click.
          </p>
          <form onSubmit={handleSearch} className="max-w-lg mx-auto flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/60" />
              <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/15 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:border-white/50 focus:bg-white/20 transition-all" />
            </div>
            <button type="submit" className="px-5 py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90"
              style={{ backgroundColor: GOLD, color: "#1a1200" }}>
              Search
            </button>
          </form>

          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-6 mt-10">
            {[
              { icon: Database, label: `${(stats?.totalBases ?? 0).toLocaleString()} ${t.stats.bases}` },
              { icon: Users, label: `${(stats?.totalCopies ?? 0).toLocaleString()} ${t.stats.playersHelped}` },
              { icon: Clock, label: t.stats.updatedDaily },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-sm text-white/70">
                <Icon className="w-4 h-4 text-white/50" />{label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Browse by TH */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold mb-6">{t.browseByTH}</h2>
          <div className="grid grid-cols-4 sm:grid-cols-8 md:grid-cols-8 lg:grid-cols-16 gap-2 sm:gap-3">
            {TH_LEVELS.map(level => (
              <THCard key={level} level={level}
                count={thMap[level]?.count ?? 0}
                topType={thMap[level]?.topType ?? ""} />
            ))}
          </div>
        </div>
      </section>

      {/* Base of the Day */}
      {baseOfDay && !baseOfDay.base && baseOfDay.id && (
        <section className="py-8 px-4 bg-gradient-to-r from-primary/5 to-secondary/5">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-2 mb-4">
              <Flame className="w-5 h-5 text-orange-500" />
              <h2 className="text-xl font-bold">{t.baseOfDay}</h2>
            </div>
            <div className="max-w-sm">
              <BaseCard base={baseOfDay} showTrending />
            </div>
          </div>
        </section>
      )}

      {/* Trending */}
      {trending && trending.length > 0 && (
        <section className="py-12 px-4 bg-muted/30">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                <h2 className="text-2xl font-bold">{t.trending}</h2>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {trending.map(base => <BaseCard key={base.id} base={base} showTrending />)}
            </div>
          </div>
        </section>
      )}

      {/* Latest Bases */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">{t.latestBases}</h2>
          </div>
          {latestData?.bases?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {latestData.bases.map((base: any) => <BaseCard key={base.id} base={base} />)}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>{t.noBasesFound}</p>
              <p className="text-sm mt-2">Seed some bases in the admin panel to get started.</p>
            </div>
          )}
        </div>
      </section>

      {/* Blog Preview */}
      {blogData?.posts?.length > 0 && (
        <section className="py-12 px-4 bg-muted/30">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">From the Blog</h2>
              <Link href="/blog" className="text-sm text-primary hover:underline font-medium">{t.viewAll} →</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {blogData.posts.map((post: any) => (
                <Link key={post.id} href={`/blog/${post.slug}`}
                  className="bg-white rounded-xl border border-border overflow-hidden card-hover group">
                  <div className="aspect-[16/9] overflow-hidden bg-muted">
                    {post.featured_image && (
                      <img src={post.featured_image} alt={post.title} loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-primary transition-colors mb-2">{post.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">{post.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
