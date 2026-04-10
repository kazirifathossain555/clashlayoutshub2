import type { Metadata } from "next";
import { SubmitBaseClient } from "@/components/pages/SubmitBasePage";
export const metadata: Metadata = { title: "Submit a Base — ClashLayoutsHub", description: "Submit your Clash of Clans base layout to ClashLayoutsHub." };
export default function SubmitBasePage() { return <SubmitBaseClient />; }
