import { NextRequest, NextResponse } from "next/server";
import { isAiAvailable, ai } from "@workspace/integrations-gemini-ai";

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { townhall, base_type, title } = await req.json();
    if (!townhall || !base_type) return NextResponse.json({ error: "townhall and base_type required" }, { status: 400 });
    if (!isAiAvailable()) return NextResponse.json({ aiUnavailable: true, description: "" });

    const prompt = `Write a compelling 80-120 word description for a TH${townhall} ${base_type} base layout${title ? ` titled "${title}"` : ""}. Focus on its defensive strengths, what attack strategies it counters, and why players should use it. Be specific and informative. Return only the description text, no quotes or extra formatting.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { maxOutputTokens: 512 },
    });

    return NextResponse.json({ description: (response.text ?? "").trim() });
  } catch (err) {
    console.error("[suggest-description]", err);
    return NextResponse.json({ aiUnavailable: true, description: "" });
  }
}
