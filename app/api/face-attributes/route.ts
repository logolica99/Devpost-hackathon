import { NextRequest, NextResponse } from 'next/server';
import { detectFaceAttributes } from '@/lib/perfect-corp';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { image } = await req.json();
    if (!image) return NextResponse.json({ error: 'image required' }, { status: 400 });

    let faceShape = 'oval';
    let skinTone = 'medium';
    let undertone = 'neutral';
    let features: Record<string, unknown> = {};
    let degraded = false;

    try {
      const data = (await detectFaceAttributes(image)) as Record<string, unknown>;
      const attrs = (data?.attributes ?? data) as Record<string, unknown>;
      faceShape = String(attrs?.face_shape ?? attrs?.faceShape ?? 'oval');
      skinTone = String(attrs?.skin_tone ?? attrs?.skinTone ?? 'medium');
      undertone = String(attrs?.undertone ?? 'neutral');
      features = attrs;
    } catch {
      degraded = true;
    }

    return NextResponse.json({ faceShape, skinTone, undertone, features, degraded });
  } catch (err) {
    console.error('[face-attributes]', err);
    return NextResponse.json(
      { faceShape: 'oval', skinTone: 'medium', undertone: 'neutral', features: {}, degraded: true },
      { status: 200 }
    );
  }
}
