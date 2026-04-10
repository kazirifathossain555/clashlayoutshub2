import type { Metadata } from "next";
import { BlogDetailClient } from "@/components/pages/BlogDetailPage";

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://clashlayoutshub.com";
    const r = await fetch(`${baseUrl}/api/blog/${params.slug}`, { next: { revalidate: 3600 } });
    if (!r.ok) return { title: "Blog | ClashLayoutsHub" };
    const post = await r.json();
    return {
      title: post.meta_title || post.title,
      description: post.meta_description || post.excerpt,
      alternates: { canonical: `https://clashlayoutshub.com/blog/${params.slug}` },
      openGraph: {
        title: post.title,
        description: post.excerpt,
        images: post.featured_image ? [{ url: post.featured_image }] : [],
        type: "article",
      },
    };
  } catch {
    return { title: "Blog | ClashLayoutsHub" };
  }
}

export default function BlogDetailPage({ params }: Props) {
  return <BlogDetailClient slug={params.slug} />;
}
