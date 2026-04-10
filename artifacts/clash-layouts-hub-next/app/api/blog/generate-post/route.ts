import { NextRequest, NextResponse } from "next/server";
import { isAiAvailable, ai } from "@workspace/integrations-gemini-ai";

export async function POST(req: NextRequest) {
  try {
    const { title } = await req.json();
    if (!title?.trim()) return NextResponse.json({ error: "title is required" }, { status: 400 });
    if (!isAiAvailable()) return NextResponse.json({ aiUnavailable: true, html: "" });

    const prompt = `You are a Clash of Clans content writer. Write a complete, SEO-optimized blog post about: "${title}". The post should be 600-900 words, use HTML formatting (h2, h3, p, ul, ol, strong, em tags only — no markdown). Include strategic advice, practical tips, and actionable information for Clash of Clans players. Make it engaging and informative. Return only the HTML content of the post body, no wrapper tags.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { maxOutputTokens: 8192 },
    });

    const html = (response.text ?? "").trim();
    return NextResponse.json({ html });
  } catch (err) {
    console.error("[blog/generate-post]", err);
    return NextResponse.json({ aiUnavailable: true, html: "" });
  }
}
