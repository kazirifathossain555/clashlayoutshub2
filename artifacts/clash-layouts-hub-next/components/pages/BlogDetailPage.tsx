"use client";

import Link from "next/link";
import { CalendarDays, Eye, ChevronRight, BookOpen } from "lucide-react";
import { AdUnit } from "@/components/ads/AdUnit";
import { useQuery } from "@tanstack/react-query";

function formatDate(dateStr: string) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export function BlogDetailClient({ slug }: { slug: string }) {
  const { data: post, isLoading } = useQuery<any>({
    queryKey: [`/api/blog/${slug}`],
    queryFn: () => fetch(`/api/blog/${slug}`).then(r => r.ok ? r.json() : Promise.reject("Not found")),
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse space-y-4">
        <div className="h-8 bg-muted rounded-xl w-3/4" />
        <div className="h-64 bg-muted rounded-2xl" />
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-4 bg-muted rounded" style={{ width: `${70 + Math.random() * 30}%` }} />)}
        </div>
      </div>
    );
  }

  if (!post) return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center">
      <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
      <h1 className="text-2xl font-bold mb-2">Post Not Found</h1>
      <p className="text-muted-foreground mb-6">This blog post doesn't exist or has been removed.</p>
      <Link href="/blog" className="px-6 py-3 bg-primary text-white rounded-xl font-medium">Back to Blog</Link>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6">
        <Link href="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href="/blog" className="hover:text-primary">Blog</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-foreground font-medium truncate max-w-xs">{post.title}</span>
      </nav>

      <article>
        {post.featured_image && (
          <div className="rounded-2xl overflow-hidden mb-8 aspect-[16/9]">
            <img src={post.featured_image} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}

        <h1 className="text-3xl sm:text-4xl font-black mb-4 leading-tight">{post.title}</h1>

        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6 pb-6 border-b border-border">
          <span className="flex items-center gap-1.5"><CalendarDays className="w-4 h-4" />{formatDate(post.published_at)}</span>
          <span className="flex items-center gap-1.5"><Eye className="w-4 h-4" />{post.views?.toLocaleString() ?? 0} views</span>
        </div>

        {post.excerpt && (
          <p className="text-lg text-muted-foreground leading-relaxed mb-8 font-medium">{post.excerpt}</p>
        )}

        <AdUnit slot="blog-detail-above" className="mb-8" />

        <div className="prose prose-sm sm:prose max-w-none text-foreground"
          dangerouslySetInnerHTML={{ __html: post.content || "" }} />

        <AdUnit slot="blog-detail-below" className="mt-8" />
      </article>

      <div className="mt-12 pt-6 border-t border-border">
        <Link href="/blog" className="text-sm text-primary hover:underline font-medium">
          ← Back to Blog
        </Link>
      </div>
    </div>
  );
}
