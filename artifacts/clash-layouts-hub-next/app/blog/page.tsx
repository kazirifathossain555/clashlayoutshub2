import type { Metadata } from "next";
import { BlogPageClient } from "@/components/pages/BlogPage";

export const metadata: Metadata = {
  title: "Clash of Clans Blog — Guides, Tips & Strategies 2026",
  description: "Read the latest Clash of Clans guides, base tips, attack strategies, and meta updates. Expert advice for all Town Hall levels.",
  alternates: { canonical: "https://clashlayoutshub.com/blog" },
};

export default function BlogPage() {
  return <BlogPageClient />;
}
