import { NextRequest, NextResponse } from 'next/server';
import { virtualTryOnClothing, virtualTryOnMakeup } from '@/lib/perfect-corp';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { personImage, garmentImage, type, skuList } = await req.json();
    if (!personImage) return NextResponse.json({ error: 'personImage required' }, { status: 400 });

    let resultImageUrl: string | null = null;
    let degraded = false;

    try {
      let data: Record<string, unknown>;

      if (type === 'makeup') {
        data = (await virtualTryOnMakeup(personImage, skuList ?? [])) as Record<string, unknown>;
      } else {
        if (!garmentImage) throw new Error('garmentImage required for clothing VTO');
        data = (await virtualTryOnClothing(personImage, garmentImage)) as Record<string, unknown>;
      }

      resultImageUrl = String(
        data?.result_image_url ??
        data?.image_url ??
        data?.url ??
        data?.output_image ??
        ''
      );
    } catch {
      degraded = true;
    }

    return NextResponse.json({ resultImageUrl, degraded });
  } catch (err) {
    console.error('[virtual-tryon]', err);
    return NextResponse.json({ resultImageUrl: null, degraded: true }, { status: 200 });
  }
}
