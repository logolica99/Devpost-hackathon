import { NextRequest, NextResponse } from 'next/server';
import { getAllChaosState, setChaosState } from '@/lib/chaos-config';

export async function GET() {
  return NextResponse.json(getAllChaosState());
}

export async function POST(req: NextRequest) {
  try {
    const { service, value } = await req.json();
    if (typeof service !== 'string' || typeof value !== 'boolean') {
      return NextResponse.json({ error: 'service (string) and value (boolean) required' }, { status: 400 });
    }
    setChaosState(service, value);
    return NextResponse.json({ ok: true, state: getAllChaosState() });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
