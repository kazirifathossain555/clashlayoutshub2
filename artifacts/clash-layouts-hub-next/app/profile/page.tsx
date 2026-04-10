import type { Metadata } from "next";
import { ProfileClient } from "@/components/pages/ProfilePage";
export const metadata: Metadata = { title: "My Profile — ClashLayoutsHub" };
export default function ProfilePage() { return <ProfileClient />; }
