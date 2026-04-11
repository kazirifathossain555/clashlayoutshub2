import { NextRequest, NextResponse } from "next/server";
import { isAiAvailable, ai } from "@workspace/integrations-gemini-ai";

export const dynamic = 'force-dynamic';

const TH_BUILDINGS: Record<number, string> = {
  3: "Mortar, Archer Tower, Cannon", 4: "Air Defense, Mortar, Hidden Tesla",
  5: "Air Sweeper, Dark Elixir Drill, Wizard Tower", 6: "X-Bow, Wizard Tower, Air Defense",
  7: "X-Bow, Dark Elixir Storage, Skeleton Traps", 8: "Inferno Tower, X-Bow, Bomb Tower",
  9: "Inferno Tower, X-Bow, Bomb Tower", 10: "Inferno Tower, X-Bow, Giant Cannon",
  11: "Eagle Artillery, X-Bow, Inferno Tower", 12: "Scattershot, Eagle Artillery, Inferno Tower",
  13: "Scattershot, Eagle Artillery, Giga Tesla", 14: "Scattershot, Eagle Artillery, Giga Tesla",
  15: "Monolith, Scattershot, Eagle Artillery", 16: "Monolith, Scattershot, Multi-Gear Tower",
  17: "Monolith, Scattershot, Ricochet Cannon", 18: "Monolith, Super X-Bow, Ricochet Cannon",
};

export async function POST(req: NextRequest) {
  try {
    if (!isAiAvailable()) return NextResponse.json({ aiUnavailable: true, tips: [] });

    const { townhall, base_type } = await req.json();
    if (!townhall || !base_type) return NextResponse.json({ error: "townhall and base_type are required" }, { status: 400 });

    const th = Number(townhall);
    const buildings = TH_BUILDINGS[th] ?? "Inferno Tower, Eagle Artillery, Scattershot";
    const prompt = `You are a Clash of Clans expert. Return ONLY valid JSON — no markdown. Generate 4 short tactical tips for TH${th} ${base_type} base. Key buildings: ${buildings}. Each tip: 1-2 sentences, 20-30 words. Return: ["tip1","tip2","tip3","tip4"]`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { maxOutputTokens: 1024 },
    });

    let raw = (response.text ?? "").trim();
    const codeMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (codeMatch) raw = codeMatch[1].trim();
    const arrayMatch = raw.match(/\[[\s\S]*\]/);
    if (!arrayMatch) return NextResponse.json({ aiUnavailable: true, tips: [] });

    const tips = JSON.parse(arrayMatch[0]);
    return NextResponse.json({ tips: Array.isArray(tips) ? tips.map(String).filter(Boolean) : [] });
  } catch (err) {
    console.error("[generate-pro-tips]", err);
    return NextResponse.json({ aiUnavailable: true, tips: [] });
  }
}
