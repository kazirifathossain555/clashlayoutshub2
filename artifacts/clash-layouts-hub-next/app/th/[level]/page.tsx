import type { Metadata } from "next";
import { THPageClient } from "@/components/pages/THPage";

interface Props { params: { level: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const th = parseInt(params.level);
  return {
    title: `TH${th} Base Layouts 2026 — Best Town Hall ${th} Bases`,
    description: `Browse the best Town Hall ${th} base layouts for War, Farming, Trophy, and Hybrid in 2026. One-click copy link to Clash of Clans. Updated for the current meta.`,
    alternates: { canonical: `https://clashlayoutshub.com/th/${th}` },
    openGraph: {
      title: `Best TH${th} Base Layouts 2026 | ClashLayoutsHub`,
      description: `Download and copy the best TH${th} base layouts for Clash of Clans 2026 meta. War, Farming, Trophy & Hybrid bases.`,
    },
  };
}

export function generateStaticParams() {
  return [3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18].map(level => ({ level: String(level) }));
}

export default function THPage({ params }: Props) {
  return <THPageClient level={params.level} />;
}
