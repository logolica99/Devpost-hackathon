import { NextRequest, NextResponse } from 'next/server';
import { routeRequest } from '@/lib/llm-router';
import { getProductsByConcerns } from '@/lib/product-catalog';

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const { concerns = [], skinTone = 'medium', occasion } = await req.json();

    const products = getProductsByConcerns(concerns, 9);

    const prompt = `You are a skincare expert. Based on the following:
- Skin concerns: ${concerns.join(', ') || 'general maintenance'}
- Skin tone: ${skinTone}
${occasion ? `- Occasion: ${occasion}` : ''}

Recommended products from our catalog: ${products.map(p => `${p.name} by ${p.brand} (${p.category})`).join('; ')}

Write:
1. A 2-step morning routine
2. A 2-step evening routine
3. One sentence explaining why these products suit their profile

Keep it concise and practical.`;

    const { result: routine, tier } = await routeRequest(
      prompt,
      'You are a professional skincare advisor. Be specific, practical, and concise.'
    );

    return NextResponse.json({
      products,
      routine,
      explanation: `Curated for ${skinTone} skin with ${concerns.slice(0, 3).join(', ')} concerns.`,
      tier,
    });
  } catch (err) {
    console.error('[recommend]', err);
    return NextResponse.json(
      { products: [], routine: '', explanation: '', tier: 'cache' },
      { status: 200 }
    );
  }
}
