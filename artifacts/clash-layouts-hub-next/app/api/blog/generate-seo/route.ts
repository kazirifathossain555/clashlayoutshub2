import { NextRequest, NextResponse } from "next/server";
import { isAiAvailable, ai } from "@workspace/integrations-gemini-ai";

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { title, content } = await req.json();
    if (!content?.trim()) return NextResponse.json({ error: "content is required" }, { status: 400 });
    if (!isAiAvailable()) return NextResponse.json({ aiUnavailable: true, excerpt: "", meta_title: title ?? "", meta_description: "" });

    const plainText = content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 2000);
    const prompt = `You are an SEO expert. Based on this blog post, generate SEO metadata.
Title: ${title || "(untitled)"}
Content preview: ${plainText}
Return ONLY valid JSON:
{"excerpt":"1-2 sentence summary, 150-200 chars","meta_title":"SEO title under 60 chars","meta_description":"meta description 140-160 chars"}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { maxOutputTokens: 1024 },
    });

    let raw = (response.text ?? "").trim();
    const codeMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (codeMatch) raw = codeMatch[1].trim();
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON");
    return NextResponse.json(JSON.parse(jsonMatch[0]));
  } catch (err) {
    console.error("[blog/generate-seo]", err);
    return NextResponse.json({ aiUnavailable: true, excerpt: "", meta_title: "", meta_description: "" });
  }
}
