import { NextRequest, NextResponse } from "next/server";
import { isAiAvailable, ai } from "@workspace/integrations-gemini-ai";

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { title } = await req.json();
    if (!title?.trim()) return NextResponse.json({ error: "title is required" }, { status: 400 });
    if (!isAiAvailable()) return NextResponse.json({ aiUnavailable: true, html: "" });

    const prompt = `You are a senior Clash of Clans content writer and SEO specialist. Write a comprehensive, deeply detailed, SEO-optimized blog post about: "${title}".

Requirements:
- Minimum 1500 words, ideally 1800-2000 words
- Use HTML formatting ONLY: h2, h3, p, ul, ol, li, strong, em tags — absolutely no markdown
- Include a compelling introduction that hooks readers
- Cover multiple strategic angles: beginner tips, advanced tactics, meta analysis, and pro-level insights
- Add specific data points, win rates, and tactical recommendations where relevant
- Include a detailed "Pro Tips" section with at least 5 actionable bullet points
- Add a FAQ section with 3-5 common questions and detailed answers
- End with a strong conclusion summarizing key takeaways
- Naturally weave in related Clash of Clans terms and concepts for SEO
- Write in an authoritative but engaging voice that Clash of Clans players will trust

Return ONLY the HTML content of the post body — no wrapper div, no \`\`\`html blocks, just the raw HTML tags.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { maxOutputTokens: 16384 },
    });

    const html = (response.text ?? "").trim();
    return NextResponse.json({ html });
  } catch (err) {
    console.error("[blog/generate-post]", err);
    return NextResponse.json({ aiUnavailable: true, html: "" });
  }
}
