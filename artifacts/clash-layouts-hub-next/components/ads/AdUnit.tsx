"use client";

import { useEffect } from "react";

interface AdUnitProps {
  slot: string;
  className?: string;
  format?: "auto" | "rectangle" | "leaderboard";
}

export function AdUnit({ slot, className = "", format = "auto" }: AdUnitProps) {
  useEffect(() => {
    try {
      ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
    } catch {}
  }, []);

  return (
    <div className={`ad-container ${className}`} aria-label="Advertisement">
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
