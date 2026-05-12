'use client';

import { useState, useEffect, useCallback } from 'react';
import ChaosToggle from '@/components/chaos/ChaosToggle';

interface TierHealth {
  tier: string;
  state: 'closed' | 'open' | 'half-open';
  failures: number;
  p95LatencyMs: number | null;
}

interface HealthSnapshot {
  tiers: TierHealth[];
  dbHealth: Array<{ tier: string; state: string; failure_count: number; last_failure: string | null }>;
  queueDepth: number;
  timestamp: string;
}

interface ChaosState {
  claude: boolean;
  gpt4mini: boolean;
  perfectcorp: boolean;
  database: boolean;
}

const CHAOS_SERVICES = [
  { service: 'claude',      label: 'Kill Claude API',      description: 'Forces fallback to GPT-4o-mini tier' },
  { service: 'gpt4mini',   label: 'Kill GPT-4o-mini',     description: 'Forces fallback to Ollama tier' },
  { service: 'perfectcorp', label: 'Kill Perfect Corp API', description: 'All AR/AI image APIs return degraded response' },
  { service: 'database',   label: 'Kill Database',         description: 'Simulates Supabase connection failure' },
];

const STATE_COLORS: Record<string, string> = {
  closed:    'text-emerald-400',
  open:      'text-red-400',
  'half-open': 'text-amber-400',
};

const STATE_DOT: Record<string, string> = {
  closed:    'bg-emerald-400',
  open:      'bg-red-400',
  'half-open': 'bg-amber-400',
};

export default function ChaosDashboard() {
  const [chaosState, setChaosState] = useState<ChaosState>({ claude: false, gpt4mini: false, perfectcorp: false, database: false });
  const [health, setHealth] = useState<HealthSnapshot | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const fetchHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/llm-health');
      const data: HealthSnapshot = await res.json();
      setHealth(data);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch {}
  }, []);

  const fetchChaos = useCallback(async () => {
    try {
      const res = await fetch('/api/chaos');
      const data = await res.json();
      setChaosState(data);
    } catch {}
  }, []);

  useEffect(() => {
    fetchHealth();
    fetchChaos();
    const interval = setInterval(fetchHealth, 3000);
    return () => clearInterval(interval);
  }, [fetchHealth, fetchChaos]);

  const handleToggle = async (service: string, value: boolean) => {
    setChaosState(prev => ({ ...prev, [service]: value }));
    try {
      await fetch('/api/chaos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service, value }),
      });
    } catch {}
  };

  const activeTier = health?.tiers.find(t => t.state === 'closed')?.tier ?? 'cache';

  const TIER_BADGE: Record<string, string> = {
    claude:   'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    gpt4mini: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    ollama:   'bg-red-500/20 text-red-300 border-red-500/30',
    cache:    'bg-zinc-700/40 text-zinc-400 border-zinc-600',
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <span>⚡</span> Chaos Lab
          </h1>
          <p className="text-zinc-400 text-sm mt-1">
            Inject failures to test the resilience layer. Watch the circuit breakers respond in real time.
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-zinc-600">Last updated</span>
          <p className="text-xs text-zinc-400">{lastUpdated ?? '—'}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Chaos toggles */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Fault Injection</h2>
          {CHAOS_SERVICES.map(s => (
            <ChaosToggle
              key={s.service}
              service={s.service}
              label={s.label}
              description={s.description}
              value={chaosState[s.service as keyof ChaosState] ?? false}
              onChange={handleToggle}
            />
          ))}
        </div>

        {/* Live metrics */}
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Live Metrics</h2>

          {/* Active tier */}
          <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-4">
            <p className="text-xs text-zinc-500 mb-2">Active LLM Tier</p>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-sm font-semibold ${TIER_BADGE[activeTier] ?? TIER_BADGE.cache}`}>
              <span className={`w-2 h-2 rounded-full ${STATE_DOT[health?.tiers.find(t => t.tier === activeTier)?.state ?? 'closed']}`} />
              {activeTier === 'claude' ? 'Claude (Primary)' : activeTier === 'gpt4mini' ? 'GPT-4o-mini (Fallback 1)' : activeTier === 'ollama' ? 'Ollama (Fallback 2)' : 'Cache (Degraded)'}
            </span>
          </div>

          {/* Request queue */}
          <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-4">
            <p className="text-xs text-zinc-500 mb-1">Request Queue Depth</p>
            <p className="text-2xl font-bold text-white">{health?.queueDepth ?? 0}</p>
            <p className="text-xs text-zinc-600">pending requests</p>
          </div>

          {/* Circuit breaker states */}
          <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-4 space-y-3">
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Circuit Breakers</p>
            {(health?.tiers ?? []).map(t => (
              <div key={t.tier} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${STATE_DOT[t.state] ?? 'bg-zinc-600'}`} />
                  <span className="text-zinc-300 capitalize">{t.tier === 'gpt4mini' ? 'GPT-4o-mini' : t.tier}</span>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className={`font-mono ${STATE_COLORS[t.state]}`}>{t.state}</span>
                  {t.failures > 0 && <span className="text-red-400">{t.failures} fail{t.failures > 1 ? 's' : ''}</span>}
                  {t.p95LatencyMs !== null && (
                    <span className="text-zinc-500 font-mono">p95: {t.p95LatencyMs}ms</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* DB health from Supabase */}
      {health?.dbHealth && health.dbHealth.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Persisted State (Supabase)</h2>
          <div className="rounded-xl border border-white/10 bg-zinc-900/60 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-zinc-500 text-xs uppercase">
                  <th className="text-left px-4 py-2">Tier</th>
                  <th className="text-left px-4 py-2">State</th>
                  <th className="text-left px-4 py-2">Failures</th>
                  <th className="text-left px-4 py-2">Last Failure</th>
                </tr>
              </thead>
              <tbody>
                {health.dbHealth.map(row => (
                  <tr key={row.tier} className="border-b border-white/5 last:border-0">
                    <td className="px-4 py-2.5 text-zinc-300 capitalize font-mono">{row.tier}</td>
                    <td className={`px-4 py-2.5 font-mono ${STATE_COLORS[row.state] ?? 'text-zinc-400'}`}>{row.state}</td>
                    <td className="px-4 py-2.5 text-zinc-400">{row.failure_count}</td>
                    <td className="px-4 py-2.5 text-zinc-600 text-xs">
                      {row.last_failure ? new Date(row.last_failure).toLocaleTimeString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs text-amber-300 space-y-1">
        <p className="font-semibold">How to demo resilience:</p>
        <ol className="list-decimal list-inside space-y-0.5 text-amber-400/80">
          <li>Kill Claude API → watch the active tier badge switch to GPT-4o-mini</li>
          <li>Kill GPT-4o-mini too → tier switches to Ollama (local)</li>
          <li>Make 3 requests quickly → circuit opens, tier switches to Cache</li>
          <li>Wait 30s → circuit goes half-open, next request probes and re-closes</li>
        </ol>
      </div>
    </div>
  );
}
