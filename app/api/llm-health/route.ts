import { NextResponse } from 'next/server';
import { getLLMHealth } from '@/lib/llm-router';
import { supabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  const inMemory = getLLMHealth();

  // Pull persisted circuit-breaker state from Supabase
  let dbHealth: unknown[] = [];
  try {
    const { data } = await supabaseAdmin.from('llm_health').select('*');
    dbHealth = data ?? [];
  } catch {}

  // Pull request queue depth
  let queueDepth = 0;
  try {
    const { count } = await supabaseAdmin
      .from('request_queue')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending');
    queueDepth = count ?? 0;
  } catch {}

  return NextResponse.json({
    tiers: inMemory,
    dbHealth,
    queueDepth,
    timestamp: new Date().toISOString(),
  });
}
