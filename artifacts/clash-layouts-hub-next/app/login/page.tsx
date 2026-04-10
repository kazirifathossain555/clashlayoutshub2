import type { Metadata } from "next";
import { LoginPageClient } from "@/components/pages/LoginPage";
export const metadata: Metadata = { title: "Login — ClashLayoutsHub", description: "Log in to your ClashLayoutsHub account." };
export default function LoginPage() { return <LoginPageClient />; }
