import { NextRequest, NextResponse } from 'next/server';
import { routeRequest } from '@/lib/llm-router';

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const { lookName, description, skinTone, undertone } = await req.json();

    const { result: caption, tier } = await routeRequest(
      `Write a single Instagram caption (max 150 chars, include 3-5 relevant hashtags) for a beauty look called "${lookName}". The look is: ${description}. The person has ${skinTone} skin with ${undertone} undertone. Make it engaging and aspirational.`,
      'You are a beauty influencer content strategist. Write punchy, trendy Instagram captions.'
    );

    return NextResponse.json({ caption, tier });
  } catch {
    return NextResponse.json({ caption: '✨ Beauty vibes ✨ #beauty #makeup #glam', tier: 'cache' });
  }
}
