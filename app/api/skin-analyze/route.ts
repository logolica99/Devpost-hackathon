import { NextRequest, NextResponse } from 'next/server';
import { analyzeSkin, PerfectCorpChaosError, PerfectCorpTimeoutError } from '@/lib/perfect-corp';
import { routeRequest } from '@/lib/llm-router';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { image } = await req.json();
    if (!image) return NextResponse.json({ error: 'image required' }, { status: 400 });

    // Perfect Corp skin analysis
    let rawResult: unknown = null;
    let concerns: string[] = [];
    let skinTone = 'unknown';
    let undertone = 'unknown';
    let perfectCorpFailed = false;

    try {
      rawResult = await analyzeSkin(image);
      const data = rawResult as Record<string, unknown>;

      // Extract concerns from Perfect Corp response
      const features = (data?.features ?? data?.skin_features ?? []) as Record<string, unknown>[];
      concerns = features
        .filter((f: Record<string, unknown>) => f.score && Number(f.score) > 0.3)
        .map((f: Record<string, unknown>) => String(f.name ?? f.type ?? ''))
        .filter(Boolean)
        .slice(0, 8);

      const toneData = data?.skin_tone as Record<string, string> | undefined;
      skinTone = toneData?.tone ?? toneData?.value ?? 'medium';
      undertone = toneData?.undertone ?? 'neutral';
    } catch (err) {
      perfectCorpFailed = true;
      if (err instanceof PerfectCorpChaosError || err instanceof PerfectCorpTimeoutError) {
        concerns = ['Unable to analyze — AI service temporarily unavailable'];
      }
      // Provide sensible fallback concerns
      if (concerns.length === 0) {
        concerns = ['hydration', 'uneven texture'];
      }
    }

    // LLM summary via resilience layer
    const prompt = perfectCorpFailed
      ? `Generate a gentle skincare concern summary for someone with ${skinTone} skin and ${undertone} undertone. List 2-3 common concerns and brief advice. Keep it encouraging.`
      : `You are a skincare expert. The user's skin analysis detected the following concerns: ${concerns.join(', ')}. Their skin tone is ${skinTone} with ${undertone} undertone. Write a concise, friendly 2-3 sentence summary of their skin health and what they should focus on.`;

    const { result: summary, tier } = await routeRequest(
      prompt,
      'You are a knowledgeable, empathetic skincare advisor. Be concise and encouraging.'
    );

    return NextResponse.json({
      concerns,
      skinTone,
      undertone,
      summary,
      tier,
      degraded: perfectCorpFailed,
      rawResult: rawResult ?? null,
    });
  } catch (err) {
    console.error('[skin-analyze]', err);
    return NextResponse.json(
      { error: 'Analysis failed', concerns: [], skinTone: 'unknown', undertone: 'unknown', summary: 'Unable to complete analysis. Please try again.', tier: 'cache', degraded: true },
      { status: 200 } // return 200 with degraded flag — never 500 to client
    );
  }
}
