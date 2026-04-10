import type { Metadata } from "next";
import { BaseDetailClient } from "@/components/pages/BaseDetailPage";

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://clashlayoutshub.com";
    const r = await fetch(`${baseUrl}/api/bases/by-slug/${params.slug}`, { next: { revalidate: 3600 } });
    if (!r.ok) return { title: "Base Layout | ClashLayoutsHub" };
    const base = await r.json();
    return {
      title: `${base.title} | TH${base.townhall} ${base.base_type} Base 2026`,
      description: base.description?.slice(0, 160) || `Copy this TH${base.townhall} ${base.base_type} base layout for Clash of Clans 2026.`,
      alternates: { canonical: `https://clashlayoutshub.com/base/${params.slug}` },
      openGraph: {
        title: base.title,
        description: base.description?.slice(0, 200),
        images: base.image_url ? [{ url: base.image_url, alt: base.title }] : [],
      },
    };
  } catch {
    return { title: "Base Layout | ClashLayoutsHub" };
  }
}

export default function BaseDetailPage({ params }: Props) {
  return <BaseDetailClient slug={params.slug} />;
}
