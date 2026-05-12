import { NextRequest, NextResponse } from 'next/server';
import { generateImage } from '@/lib/perfect-corp';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { prompt, style = 'realistic' } = await req.json();
    if (!prompt) return NextResponse.json({ error: 'prompt required' }, { status: 400 });

    let imageUrl: string | null = null;
    let degraded = false;

    try {
      const data = (await generateImage(prompt, style)) as Record<string, unknown>;
      const dataArr = data?.data as Array<{ url?: string }> | undefined;
      imageUrl = String(data?.image_url ?? data?.url ?? data?.result_url ?? dataArr?.[0]?.url ?? '');
    } catch {
      degraded = true;
      // Return a relevant Unsplash placeholder so the UI doesn't break
      imageUrl = `https://source.unsplash.com/1080x1080/?${encodeURIComponent(prompt.split(' ').slice(0, 3).join('+'))}`;
    }

    return NextResponse.json({ imageUrl, degraded });
  } catch (err) {
    console.error('[gen-image]', err);
    return NextResponse.json({ imageUrl: null, degraded: true }, { status: 200 });
  }
}
