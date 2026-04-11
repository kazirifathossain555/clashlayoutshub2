import { NextRequest, NextResponse } from "next/server";
import { db } from "@workspace/db";
import { basesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { isAiAvailable, ai } from "@workspace/integrations-gemini-ai";

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const [base] = await db.select().from(basesTable).where(eq(basesTable.id, params.id)).limit(1);
    if (!base) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (base.ai_analysis) return NextResponse.json({ analysis: base.ai_analysis, cached: true });
    if (!isAiAvailable()) return NextResponse.json({ aiUnavailable: true, analysis: null });

    const keyFeats = (base.key_features || []).join(", ") || "centralized Town Hall, multi-compartment walls";
    const bestAgainst = (base.best_against || []).join(", ") || "Electro Dragons, Queen Charge";

    const prompt = `You are a professional Clash of Clans base analyst. Write a 450+ word SEO-optimized guide for TH${base.townhall} ${base.base_type} base titled "${base.title}". Win rate: ${base.win_rate}%. Key features: ${keyFeats}. Best against: ${bestAgainst}. Write in fluent paragraphs, no markdown headers. Include target keyword "Best TH${base.townhall} ${base.base_type} Base 2026" naturally 2-3 times.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { maxOutputTokens: 8192 },
    });

    const analysis = response.text ?? "";
    if (analysis) {
      await db.update(basesTable).set({ ai_analysis: analysis, updated_at: new Date() }).where(eq(basesTable.id, params.id));
    }

    return NextResponse.json({ analysis, cached: false });
  } catch (err) {
    console.error("[analyze]", err);
    return NextResponse.json({ aiUnavailable: true, analysis: null });
  }
}
