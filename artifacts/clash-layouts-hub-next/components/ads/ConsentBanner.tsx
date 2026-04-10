"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const CONSENT_KEY = "clh_consent";

export function ConsentBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem(CONSENT_KEY);
    if (!stored) setShow(true);
  }, []);

  function accept() {
    localStorage.setItem(CONSENT_KEY, "accepted");
    setShow(false);
    try {
      (window as any).gtag?.("consent", "update", {
        ad_storage: "granted", analytics_storage: "granted", personalization_storage: "granted",
      });
    } catch {}
  }

  function decline() {
    localStorage.setItem(CONSENT_KEY, "declined");
    setShow(false);
    try {
      (window as any).gtag?.("consent", "update", {
        ad_storage: "denied", analytics_storage: "denied", personalization_storage: "denied",
      });
    } catch {}
  }

  if (!show) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 p-4 bg-white border-t border-border shadow-2xl">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex-1 text-sm text-muted-foreground">
          <p>
            We use cookies and similar technologies for analytics and advertising. By clicking "Accept All", you agree to our{" "}
            <Link href="/cookie-policy" className="text-primary underline hover:no-underline">Cookie Policy</Link>{" "}
            and{" "}
            <Link href="/privacy-policy" className="text-primary underline hover:no-underline">Privacy Policy</Link>.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button onClick={decline} className="px-4 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors">
            Decline
          </button>
          <button onClick={accept} className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium">
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
