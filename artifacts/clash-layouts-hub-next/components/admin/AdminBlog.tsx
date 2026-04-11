"use client";

import { useRef, useState } from "react";
import { Plus, Pencil, Trash2, Sparkles, Loader2, Eye, Upload } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface BlogPost { id: string; title: string; slug: string; excerpt: string; content: string; featured_image?: string; published: boolean; views: number; published_at: string; meta_title?: string; meta_description?: string; }

const defaultForm = (): Partial<BlogPost> => ({ title: "", slug: "", excerpt: "", content: "", featured_image: "", published: false, meta_title: "", meta_description: "" });

function formatDate(s: string) { return new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }

function ImageUploadField({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const inputCls = "flex-1 px-2.5 py-2 border border-border rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary/20";

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (data.url) { onChange(data.url); toast.success("Image uploaded"); }
      else toast.error(data.error || "Upload failed");
    } catch { toast.error("Upload failed"); } finally { setUploading(false); e.target.value = ""; }
  }

  return (
    <div className="flex gap-2">
      <input value={value} onChange={e => onChange(e.target.value)} placeholder="https://... or upload ↓" className={inputCls} />
      <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}
        className="flex items-center gap-1 px-2.5 py-1.5 text-xs border border-border rounded-lg hover:bg-muted disabled:opacity-50 whitespace-nowrap">
        {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
        {uploading ? "Uploading…" : "Upload"}
      </button>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}

function BlogForm({ initial, onSave, onCancel, saving }: { initial: Partial<BlogPost>; onSave: (d: Partial<BlogPost>) => void; onCancel: () => void; saving: boolean }) {
  const [form, setForm] = useState({ ...defaultForm(), ...initial });
  const [genLoading, setGenLoading] = useState(false);
  const [seoLoading, setSeoLoading] = useState(false);
  function set(k: string, v: any) { setForm(p => ({ ...p, [k]: v })); }
  const inputCls = "w-full px-2.5 py-2 border border-border rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary/20";

  async function generateContent() {
    if (!form.title?.trim()) { toast.error("Enter a title first"); return; }
    setGenLoading(true);
    try {
      const r = await fetch("/api/blog/generate-post", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: form.title }) });
      const d = await r.json();
      if (d.html) { set("content", d.html); toast.success("Content generated (1500+ words)"); }
      else toast.error("AI unavailable");
    } catch { toast.error("Failed"); } finally { setGenLoading(false); }
  }

  async function generateSeo() {
    if (!form.content?.trim()) { toast.error("Generate content first"); return; }
    setSeoLoading(true);
    try {
      const r = await fetch("/api/blog/generate-seo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: form.title, content: form.content }) });
      const d = await r.json();
      if (d.meta_title) { set("meta_title", d.meta_title); set("meta_description", d.meta_description); set("excerpt", d.excerpt); }
      else toast.error("AI unavailable");
    } catch { toast.error("Failed"); } finally { setSeoLoading(false); }
  }

  return (
    <div className="bg-muted/30 rounded-xl border border-border p-4 space-y-3 max-h-[80vh] overflow-y-auto">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="block text-xs font-medium mb-1">Title *</label>
          <input value={form.title || ""} onChange={e => set("title", e.target.value)} required className={inputCls} />
        </div>
        <div className="col-span-2 flex gap-2">
          <button type="button" onClick={generateContent} disabled={genLoading}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs bg-secondary text-white rounded-lg disabled:opacity-50">
            {genLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
            {genLoading ? "Generating 1500+ words…" : "AI Generate Content"}
          </button>
          <button type="button" onClick={generateSeo} disabled={seoLoading}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs border border-border rounded-lg disabled:opacity-50">
            {seoLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}Generate SEO
          </button>
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium mb-1">Content (HTML)</label>
          <textarea value={form.content || ""} onChange={e => set("content", e.target.value)} rows={8} className={`${inputCls} resize-y font-mono text-[11px]`} />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium mb-1">Excerpt</label>
          <textarea value={form.excerpt || ""} onChange={e => set("excerpt", e.target.value)} rows={2} className={`${inputCls} resize-none`} />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium mb-1">Featured Image</label>
          <ImageUploadField value={form.featured_image || ""} onChange={url => set("featured_image", url)} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Slug</label>
          <input value={form.slug || ""} onChange={e => set("slug", e.target.value)} placeholder="auto-generated" className={inputCls} />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium mb-1">Meta Title</label>
          <input value={form.meta_title || ""} onChange={e => set("meta_title", e.target.value)} className={inputCls} />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium mb-1">Meta Description</label>
          <textarea value={form.meta_description || ""} onChange={e => set("meta_description", e.target.value)} rows={2} className={`${inputCls} resize-none`} />
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="published" checked={!!form.published} onChange={e => set("published", e.target.checked)} />
          <label htmlFor="published" className="text-xs">Published</label>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button onClick={onCancel} className="px-3 py-1.5 text-xs border border-border rounded-lg hover:bg-muted">Cancel</button>
        <button onClick={() => onSave(form)} disabled={saving}
          className="px-3 py-1.5 text-xs bg-primary text-white rounded-lg disabled:opacity-50 flex items-center gap-1">
          {saving && <Loader2 className="w-3 h-3 animate-spin" />}Save
        </button>
      </div>
    </div>
  );
}

export function AdminBlogClient() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery<any>({
    queryKey: [`/api/blog?page=${page}&limit=10&all=true`],
    queryFn: () => fetch(`/api/blog?page=${page}&limit=10`).then(r => r.json()),
  });

  const createMut = useMutation({
    mutationFn: (d: any) => fetch("/api/blog", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/blog"] }); setShowForm(false); toast.success("Post created"); },
    onError: () => toast.error("Failed"),
  });

  const updateMut = useMutation({
    mutationFn: ({ slug, data }: any) => fetch(`/api/blog/${slug}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/blog"] }); setEditingSlug(null); toast.success("Post updated"); },
    onError: () => toast.error("Failed"),
  });

  const deleteMut = useMutation({
    mutationFn: (slug: string) => fetch(`/api/blog/${slug}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/blog"] }); toast.success("Post deleted"); },
    onError: () => toast.error("Failed"),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black">Blog Posts</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 px-3 py-2 bg-primary text-white text-sm rounded-xl font-semibold hover:bg-primary/90">
          <Plus className="w-4 h-4" />New Post
        </button>
      </div>

      {showForm && (
        <div className="mb-6">
          <BlogForm initial={defaultForm()} onSave={d => createMut.mutate(d)} onCancel={() => setShowForm(false)} saving={createMut.isPending} />
        </div>
      )}

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                <th className="text-left px-3 py-2">Title</th>
                <th className="text-left px-3 py-2 hidden sm:table-cell">Published</th>
                <th className="text-right px-3 py-2 hidden sm:table-cell"><Eye className="w-3 h-3 inline" /></th>
                <th className="text-center px-3 py-2">Status</th>
                <th className="text-right px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => <tr key={i}><td colSpan={5} className="px-3 py-3"><div className="h-4 bg-muted rounded animate-pulse" /></td></tr>)
              ) : data?.posts?.map((post: BlogPost) => (
                editingSlug === post.slug ? (
                  <tr key={post.id}><td colSpan={5} className="px-3 py-3">
                    <BlogForm initial={post} onSave={d => updateMut.mutate({ slug: post.slug, data: d })} onCancel={() => setEditingSlug(null)} saving={updateMut.isPending} />
                  </td></tr>
                ) : (
                  <tr key={post.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-3 py-2.5 max-w-[250px]">
                      <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className="font-medium hover:text-primary truncate block">{post.title}</a>
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground hidden sm:table-cell">{formatDate(post.published_at)}</td>
                    <td className="px-3 py-2.5 text-right hidden sm:table-cell text-muted-foreground">{post.views?.toLocaleString()}</td>
                    <td className="px-3 py-2.5 text-center">
                      {post.published ? (
                        <span className="text-[10px] font-semibold text-green-700 bg-green-50 px-1.5 py-0.5 rounded-full">Published</span>
                      ) : (
                        <span className="text-[10px] font-semibold text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">Draft</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => setEditingSlug(post.slug)} className="p-1 rounded hover:bg-muted"><Pencil className="w-3.5 h-3.5 text-muted-foreground" /></button>
                        <button onClick={() => { if (confirm("Delete?")) deleteMut.mutate(post.slug); }} className="p-1 rounded hover:bg-red-50"><Trash2 className="w-3.5 h-3.5 text-red-500" /></button>
                      </div>
                    </td>
                  </tr>
                )
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
