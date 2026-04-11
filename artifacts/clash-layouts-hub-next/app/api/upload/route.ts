import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest, isAdminEmail } from "@/lib/auth";

export const dynamic = 'force-dynamic';

function optimizeCloudinaryUrl(url: string): string {
  if (!url.includes("res.cloudinary.com")) return url;
  if (url.includes("f_auto")) return url;
  return url.replace("/upload/", "/upload/f_auto,q_auto/");
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || !isAdminEmail(user.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const cloudName = process.env.NEXT_PUBLIC_ADMIN_CLOUDINARY_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_ADMIN_PRESET;

    if (!cloudName || !uploadPreset) {
      return NextResponse.json(
        { error: "Cloudinary is not configured. Set NEXT_PUBLIC_ADMIN_CLOUDINARY_NAME and NEXT_PUBLIC_ADMIN_PRESET." },
        { status: 503 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const uploadForm = new FormData();
    uploadForm.append("file", file);
    uploadForm.append("upload_preset", uploadPreset);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: "POST", body: uploadForm }
    );

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      console.error("[upload] Cloudinary error:", errBody);
      return NextResponse.json({ error: "Upload to Cloudinary failed" }, { status: 502 });
    }

    const result = await response.json();
    const rawUrl: string = result.secure_url ?? result.url ?? "";
    const optimizedUrl = optimizeCloudinaryUrl(rawUrl);

    return NextResponse.json({ url: optimizedUrl, public_id: result.public_id });
  } catch (err) {
    console.error("[upload]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
