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

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { error: "Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET." },
        { status: 503 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "clashlayoutshub";

    const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
    const encoder = new TextEncoder();
    const data = encoder.encode(paramsToSign + apiSecret);
    const hashBuffer = await crypto.subtle.digest("SHA-1", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const signature = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");

    const uploadForm = new FormData();
    uploadForm.append("file", file);
    uploadForm.append("api_key", apiKey);
    uploadForm.append("timestamp", String(timestamp));
    uploadForm.append("signature", signature);
    uploadForm.append("folder", folder);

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
