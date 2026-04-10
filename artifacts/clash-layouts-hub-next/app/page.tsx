import type { Metadata } from "next";
import { HomePage } from "@/components/pages/HomePage";

export const metadata: Metadata = {
  title: "ClashLayoutsHub — Best Clash of Clans Base Layouts 2026",
  description: "Browse 1,000+ verified Clash of Clans base layouts for every Town Hall level (TH3–TH18). War bases, farming bases, trophy pushing & more. Updated for 2026.",
  alternates: { canonical: "https://clashlayoutshub.com/" },
};

export default function Page() {
  return <HomePage />;
}
