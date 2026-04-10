import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordClient } from "@/components/pages/ResetPasswordPage";
export const metadata: Metadata = { title: "Reset Password — ClashLayoutsHub" };

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-[80vh] flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" /></div>}>
      <ResetPasswordClient />
    </Suspense>
  );
}
