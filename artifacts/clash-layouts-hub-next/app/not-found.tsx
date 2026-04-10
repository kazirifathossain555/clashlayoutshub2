import type { Metadata } from "next";
import { NotFoundClient } from "@/components/pages/StaticPages";

export const metadata: Metadata = { title: "Page Not Found — ClashLayoutsHub" };

export default function NotFoundPage() {
  return <NotFoundClient />;
}
