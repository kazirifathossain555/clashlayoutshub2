"use client";

import { useState } from "react";
import { useTranslation } from "@/contexts/LanguageContext";
import { toast } from "sonner";

interface ReportModalProps {
  baseId: string;
  open: boolean;
  onClose: () => void;
}

const REASONS = [
  { value: "broken_link", label: "Broken Link" },
  { value: "outdated", label: "Outdated" },
  { value: "wrong_th", label: "Wrong TH Level" },
  { value: "spam", label: "Spam" },
  { value: "other", label: "Other" },
];

export function ReportModal({ baseId, open, onClose }: ReportModalProps) {
  const { t } = useTranslation();
  const [reason, setReason] = useState("broken_link");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base_id: baseId, reason }),
      });
      const data = await r.json();
      toast.success(data.message || "Report submitted");
      onClose();
    } catch {
      toast.error("Failed to submit report");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl" onClick={e => e.stopPropagation()}>
        <h3 className="font-bold text-lg mb-4">{t.reportModal.title}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">{t.reportModal.reason}</label>
            {REASONS.map(r => (
              <label key={r.value} className="flex items-center gap-2 py-1 cursor-pointer">
                <input type="radio" name="reason" value={r.value} checked={reason === r.value}
                  onChange={() => setReason(r.value)} className="text-primary" />
                <span className="text-sm">{r.label}</span>
              </label>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2 text-sm border border-border rounded-xl hover:bg-muted transition-colors">
              {t.reportModal.cancel}
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 py-2 text-sm bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50">
              {loading ? "Submitting..." : t.reportModal.submit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
