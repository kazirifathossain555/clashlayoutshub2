import type { Metadata } from "next";
import { SignupPageClient } from "@/components/pages/SignupPage";
export const metadata: Metadata = { title: "Sign Up — ClashLayoutsHub", description: "Create a free ClashLayoutsHub account." };
export default function SignupPage() { return <SignupPageClient />; }
