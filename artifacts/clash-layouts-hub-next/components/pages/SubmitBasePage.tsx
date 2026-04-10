"use client";

import { useState } from "react";
import { Shield, Loader2 } from "lucide-react";
import { toast } from "sonner";

const GOLD = "#C27400";
const TH_LEVELS = [3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18];
const BASE_TYPES = ["War","Farming","Hybrid","Trophy","Anti 3 Star","Anti Air","Legend League","Progress"];

export function SubmitBaseClient() {
  const [form, setForm] = useState({
    submitter_name: "", submitter_email: "", townhall: "12", base_type: "War",
    layout_link: "", image_url: "", notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.layout_link.startsWith("https://link.clashofclans.com")) {
      toast.error("Please enter a valid Clash of Clans layout link");
      return;
    }
    setLoading(true);
    try {
      const r = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, townhall: parseInt(form.townhall) }),
      });
      if (!r.ok) { const d = await r.json(); toast.error(d.error || "Failed"); return; }
      setDone(true);
    } catch { toast.error("Network error"); } finally { setLoading(false); }
  }

  const inputCls = "w-full px-3 py-3 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white";

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mx-auto mb-4">
          <Shield className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-black">Submit a Base Layout</h1>
        <p className="text-muted-foreground text-sm mt-1">Share your best base layout with the ClashLayoutsHub community. After review, it will be added to our library.</p>
      </div>

      {done ? (
        <div className="bg-white rounded-2xl border border-border p-8 text-center">
          <div className="text-3xl mb-3">🎉</div>
          <h2 className="text-lg font-bold mb-2">Submission Received!</h2>
          <p className="text-sm text-muted-foreground">Thank you for contributing! Our team will review your base and add it to the library within 24-48 hours.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-border shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Your Name</label>
                <input name="submitter_name" value={form.submitter_name} onChange={handleChange} required placeholder="Username or name" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Email <span className="text-muted-foreground font-normal">(optional)</span></label>
                <input name="submitter_email" type="email" value={form.submitter_email} onChange={handleChange} placeholder="For updates" className={inputCls} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Town Hall Level</label>
                <select name="townhall" value={form.townhall} onChange={handleChange} className={inputCls}>
                  {TH_LEVELS.map(th => <option key={th} value={th}>TH{th}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Base Type</label>
                <select name="base_type" value={form.base_type} onChange={handleChange} className={inputCls}>
                  {BASE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Layout Link <span className="text-destructive">*</span></label>
              <input name="layout_link" value={form.layout_link} onChange={handleChange} required
                placeholder="https://link.clashofclans.com/en?action=OpenLayout&id=..." className={inputCls} />
              <p className="text-xs text-muted-foreground mt-1">Copy the layout link directly from Clash of Clans (Share → Copy Link).</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Screenshot URL <span className="text-muted-foreground font-normal">(optional)</span></label>
              <input name="image_url" value={form.image_url} onChange={handleChange} type="url" placeholder="https://i.imgur.com/..." className={inputCls} />
              <p className="text-xs text-muted-foreground mt-1">Upload your screenshot to Imgur or similar and paste the direct URL.</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Additional Notes <span className="text-muted-foreground font-normal">(optional)</span></label>
              <textarea name="notes" value={form.notes} onChange={handleChange} rows={3}
                placeholder="Win rate, key features, what attacks it counters..." className={`${inputCls} resize-none`} />
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3 text-white rounded-xl font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ backgroundColor: GOLD }}>
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? "Submitting…" : "Submit Base Layout"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
