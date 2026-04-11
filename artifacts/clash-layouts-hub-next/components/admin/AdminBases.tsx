"use client";

import { useRef, useState } from "react";
import { Plus, Pencil, Trash2, Check, X, Eye, Copy, Search, Loader2, Upload } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const TH_LEVELS = [3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18];
const BASE_TYPES = ["War","Farming","Hybrid","Trophy","Anti 3 Star","Anti Air","Legend League","Progress"];
const DIFFICULTIES = ["Easy","Medium","Hard"];

interface Base { id: string; title: string; slug: string; townhall: number; base_type: string; image_url: string; layout_link: string; views: number; copies: number; win_rate: number; approved: boolean; is_active: boolean; difficulty: string; description?: string; key_features: string[]; best_against: string[]; }

const defaultForm = (): Partial<Base> => ({ title: "", townhall: 12, base_type: "War", difficulty: "Medium", win_rate: 80, approved: true, is_active: true, layout_link: "", image_url: "", description: "", key_features: [], best_against: [] });

function ImageUploadField({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const inputCls = "w-full px-2.5 py-2 border border-border rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary/20";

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

function BaseForm({ initial, onSave, onCancel, saving }: { initial: Partial<Base>; onSave: (data: Partial<Base>) => void; onCancel: () => void; saving: boolean }) {
  const [form, setForm] = useState({ ...defaultForm(), ...initial });
  function set(k: string, v: any) { setForm(p => ({ ...p, [k]: v })); }
  const inputCls = "w-full px-2.5 py-2 border border-border rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary/20";

  return (
    <div className="bg-muted/30 rounded-xl border border-border p-4 space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="block text-xs font-medium mb-1">Title *</label>
          <input value={form.title || ""} onChange={e => set("title", e.target.value)} required placeholder="Base title" className={inputCls} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Town Hall</label>
          <select value={form.townhall} onChange={e => set("townhall", parseInt(e.target.value))} className={inputCls}>
            {TH_LEVELS.map(l => <option key={l} value={l}>TH{l}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Type</label>
          <select value={form.base_type} onChange={e => set("base_type", e.target.value)} className={inputCls}>
            {BASE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Difficulty</label>
          <select value={form.difficulty} onChange={e => set("difficulty", e.target.value)} className={inputCls}>
            {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Win Rate %</label>
          <input type="number" min="0" max="100" value={form.win_rate} onChange={e => set("win_rate", parseInt(e.target.value))} className={inputCls} />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium mb-1">Layout Link *</label>
          <input value={form.layout_link || ""} onChange={e => set("layout_link", e.target.value)} required placeholder="https://link.clashofclans.com/..." className={inputCls} />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium mb-1">Image</label>
          <ImageUploadField value={form.image_url || ""} onChange={url => set("image_url", url)} />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium mb-1">Description</label>
          <textarea value={form.description || ""} onChange={e => set("description", e.target.value)} rows={3} className={`${inputCls} resize-none`} />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium mb-1">Key Features (one per line)</label>
          <textarea value={(form.key_features || []).join("\n")} onChange={e => set("key_features", e.target.value.split("\n").filter(Boolean))} rows={3} placeholder="Centralized TH&#10;Multi-compartment walls" className={`${inputCls} resize-none`} />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium mb-1">Best Against (one per line)</label>
          <textarea value={(form.best_against || []).join("\n")} onChange={e => set("best_against", e.target.value.split("\n").filter(Boolean))} rows={3} placeholder="Electro Dragons&#10;Queen Charge" className={`${inputCls} resize-none`} />
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="approved" checked={!!form.approved} onChange={e => set("approved", e.target.checked)} />
          <label htmlFor="approved" className="text-xs">Approved</label>
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="active" checked={!!form.is_active} onChange={e => set("is_active", e.target.checked)} />
          <label htmlFor="active" className="text-xs">Active</label>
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

export function AdminBasesClient() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [thFilter, setThFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const params = new URLSearchParams({ page: String(page), limit: "15", includeUnapproved: "true", ...(search && { search }), ...(thFilter && { townhall: thFilter }) });
  const { data, isLoading } = useQuery<any>({ queryKey: [`/api/bases?${params}`], queryFn: () => fetch(`/api/bases?${params}`).then(r => r.json()) });

  const createMut = useMutation({
    mutationFn: (d: any) => fetch("/api/bases", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/bases"] }); setShowForm(false); toast.success("Base created"); },
    onError: () => toast.error("Failed to create base"),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }: any) => fetch(`/api/bases/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/bases"] }); setEditingId(null); toast.success("Base updated"); },
    onError: () => toast.error("Failed to update base"),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => fetch(`/api/bases/${id}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/bases"] }); toast.success("Base deleted"); },
    onError: () => toast.error("Failed to delete base"),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black">Base Layouts</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 px-3 py-2 bg-primary text-white text-sm rounded-xl font-semibold hover:bg-primary/90 transition-colors">
          <Plus className="w-4 h-4" /> Add Base
        </button>
      </div>

      {showForm && (
        <div className="mb-6">
          <BaseForm initial={defaultForm()} onSave={d => createMut.mutate(d)} onCancel={() => setShowForm(false)} saving={createMut.isPending} />
        </div>
      )}

      <div className="flex gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search bases…"
            className="w-full pl-8 pr-3 py-2 text-sm border border-border rounded-xl focus:outline-none" />
        </div>
        <select value={thFilter} onChange={e => { setThFilter(e.target.value); setPage(1); }} className="px-3 py-2 text-sm border border-border rounded-xl">
          <option value="">All TH</option>
          {TH_LEVELS.map(l => <option key={l} value={l}>TH{l}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                <th className="text-left px-3 py-2">Title</th>
                <th className="text-left px-3 py-2">TH</th>
                <th className="text-left px-3 py-2">Type</th>
                <th className="text-right px-3 py-2 hidden sm:table-cell"><Eye className="w-3 h-3 inline" /></th>
                <th className="text-right px-3 py-2 hidden sm:table-cell"><Copy className="w-3 h-3 inline" /></th>
                <th className="text-center px-3 py-2">Status</th>
                <th className="text-right px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}><td colSpan={7} className="px-3 py-3"><div className="h-4 bg-muted rounded animate-pulse" /></td></tr>
                ))
              ) : data?.bases?.map((base: Base) => (
                editingId === base.id ? (
                  <tr key={base.id}><td colSpan={7} className="px-3 py-3">
                    <BaseForm initial={base} onSave={d => updateMut.mutate({ id: base.id, data: d })} onCancel={() => setEditingId(null)} saving={updateMut.isPending} />
                  </td></tr>
                ) : (
                  <tr key={base.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-3 py-2.5 max-w-[200px]">
                      <a href={`/base/${base.slug}`} target="_blank" rel="noopener noreferrer" className="font-medium hover:text-primary truncate block">{base.title}</a>
                    </td>
                    <td className="px-3 py-2.5"><span className="th-badge !text-[10px]">TH{base.townhall}</span></td>
                    <td className="px-3 py-2.5 text-muted-foreground">{base.base_type}</td>
                    <td className="px-3 py-2.5 text-right hidden sm:table-cell text-muted-foreground">{base.views?.toLocaleString()}</td>
                    <td className="px-3 py-2.5 text-right hidden sm:table-cell text-muted-foreground">{base.copies?.toLocaleString()}</td>
                    <td className="px-3 py-2.5 text-center">
                      {base.approved && base.is_active ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-green-700 bg-green-50 px-1.5 py-0.5 rounded-full"><Check className="w-2.5 h-2.5" />Live</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full"><X className="w-2.5 h-2.5" />Hidden</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => setEditingId(base.id)} className="p-1 rounded hover:bg-muted transition-colors"><Pencil className="w-3.5 h-3.5 text-muted-foreground" /></button>
                        <button onClick={() => { if (confirm("Delete this base?")) deleteMut.mutate(base.id); }} className="p-1 rounded hover:bg-red-50 transition-colors"><Trash2 className="w-3.5 h-3.5 text-red-500" /></button>
                      </div>
                    </td>
                  </tr>
                )
              ))}
            </tbody>
          </table>
        </div>

        {data?.totalPages > 1 && (
          <div className="flex justify-between items-center px-3 py-2 border-t border-border">
            <span className="text-xs text-muted-foreground">Total: {data.total}</span>
            <div className="flex gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-2 py-1 text-xs border border-border rounded disabled:opacity-40 hover:border-primary/50">← Prev</button>
              <span className="px-2 py-1 text-xs">{page}/{data.totalPages}</span>
              <button onClick={() => setPage(p => Math.min(data.totalPages, p + 1))} disabled={page === data.totalPages} className="px-2 py-1 text-xs border border-border rounded disabled:opacity-40 hover:border-primary/50">Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
