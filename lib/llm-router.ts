import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { supabaseAdmin } from './supabase';
import { getChaosState } from './chaos-config';

export type LLMTier = 'claude' | 'gpt4mini' | 'ollama' | 'cache';

export interface RouteResult {
  result: string;
  tier: LLMTier;
  degraded: boolean;
  latencyMs: number;
}

// ─── Latency tracking (last 100 requests per tier) ────────────────────────────

const latencyHistory: Record<LLMTier, number[]> = {
  claude: [],
  gpt4mini: [],
  ollama: [],
  cache: [],
};

function recordLatency(tier: LLMTier, ms: number) {
  latencyHistory[tier].push(ms);
  if (latencyHistory[tier].length > 100) latencyHistory[tier].shift();
}

export function getP95Latency(tier: LLMTier): number | null {
  const arr = [...latencyHistory[tier]].sort((a, b) => a - b);
  if (arr.length === 0) return null;
  const idx = Math.floor(arr.length * 0.95);
  return arr[Math.min(idx, arr.length - 1)];
}

// ─── Timeout helper ───────────────────────────────────────────────────────────

export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('TIMEOUT')), ms);
    promise.then(
      (val) => { clearTimeout(timer); resolve(val); },
      (err) => { clearTimeout(timer); reject(err); }
    );
  });
}

// ─── Circuit Breaker ──────────────────────────────────────────────────────────

const FAILURE_THRESHOLD = 3;
const WINDOW_MS = 10_000;   // 10 s sliding window
const OPEN_DURATION_MS = 30_000; // 30 s open before half-open probe
interface BreakerState {
  failures: number[];      // timestamps of recent failures
  openedAt: number | null; // Date.now() when circuit opened
  state: 'closed' | 'open' | 'half-open';
}

const breakers: Record<string, BreakerState> = {
  claude:   { failures: [], openedAt: null, state: 'closed' },
  gpt4mini: { failures: [], openedAt: null, state: 'closed' },
  ollama:   { failures: [], openedAt: null, state: 'closed' },
};

class CircuitBreaker {
  private key: string;

  constructor(tier: LLMTier) {
    this.key = tier;
    if (!breakers[this.key]) {
      breakers[this.key] = { failures: [], openedAt: null, state: 'closed' };
    }
  }

  private get s(): BreakerState { return breakers[this.key]; }

  isOpen(): boolean {
    const now = Date.now();
    const s = this.s;

    if (s.state === 'closed') return false;

    if (s.state === 'open') {
      if (s.openedAt !== null && now - s.openedAt >= OPEN_DURATION_MS) {
        s.state = 'half-open';
        return false; // allow one probe
      }
      return true;
    }

    // half-open: allow probe
    return false;
  }

  recordSuccess(tier: LLMTier): void {
    const s = this.s;
    s.failures = [];
    s.openedAt = null;
    s.state = 'closed';
    this.persistState(tier, 'closed', 0);
  }

  recordFailure(tier: LLMTier): void {
    const now = Date.now();
    const s = this.s;

    // Prune failures outside the window
    s.failures = s.failures.filter(t => now - t < WINDOW_MS);
    s.failures.push(now);

    if (s.failures.length >= FAILURE_THRESHOLD) {
      s.state = 'open';
      s.openedAt = now;
      this.persistState(tier, 'open', s.failures.length);
    }
  }

  private persistState(tier: LLMTier, state: string, failureCount: number): void {
    // Fire-and-forget
    void supabaseAdmin
      .from('llm_health')
      .upsert({ tier, state, failure_count: failureCount, last_failure: new Date().toISOString() });
  }
}

// ─── LLM clients ─────────────────────────────────────────────────────────────

let _anthropic: Anthropic | null = null;
let _openai: OpenAI | null = null;

function getAnthropic(): Anthropic {
  if (!_anthropic) _anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return _anthropic;
}

function getOpenAI(): OpenAI {
  if (!_openai) _openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return _openai;
}

// ─── Tier implementations ─────────────────────────────────────────────────────

async function callClaude(prompt: string, systemPrompt: string): Promise<string> {
  const msg = await withTimeout(
    getAnthropic().messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: 'user', content: prompt }],
    }),
    15_000
  );
  const block = msg.content[0];
  if (block.type !== 'text') throw new Error('Unexpected content type');
  return block.text;
}

async function callGPT4Mini(prompt: string, systemPrompt: string): Promise<string> {
  const res = await withTimeout(
    getOpenAI().chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 1024,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
    }),
    15_000
  );
  return res.choices[0].message.content ?? '';
}

async function callOllama(prompt: string, systemPrompt: string): Promise<string> {
  const baseUrl = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434';
  const res = await withTimeout(
    fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3',
        stream: false,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
      }),
    }).then(r => {
      if (!r.ok) throw new Error(`Ollama ${r.status}`);
      return r.json();
    }),
    20_000
  );
  return res.message?.content ?? '';
}

// Simple in-process cache: last 50 responses keyed by prompt hash
const responseCache = new Map<string, string>();
const CACHE_LIMIT = 50;

function cacheKey(prompt: string, systemPrompt: string): string {
  return `${systemPrompt.slice(0, 40)}||${prompt.slice(0, 80)}`;
}

function getCached(prompt: string, systemPrompt: string): string | undefined {
  return responseCache.get(cacheKey(prompt, systemPrompt));
}

function setCached(prompt: string, systemPrompt: string, result: string): void {
  if (responseCache.size >= CACHE_LIMIT) {
    const firstKey = responseCache.keys().next().value;
    if (firstKey) responseCache.delete(firstKey);
  }
  responseCache.set(cacheKey(prompt, systemPrompt), result);
}

// ─── Main router ──────────────────────────────────────────────────────────────

type TierDef = {
  name: LLMTier;
  call: (prompt: string, sys: string) => Promise<string>;
  breaker: CircuitBreaker;
};

const tiers: TierDef[] = [
  { name: 'claude',   call: callClaude,   breaker: new CircuitBreaker('claude') },
  { name: 'gpt4mini', call: callGPT4Mini, breaker: new CircuitBreaker('gpt4mini') },
  { name: 'ollama',   call: callOllama,   breaker: new CircuitBreaker('ollama') },
];

export async function routeRequest(
  prompt: string,
  systemPrompt: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _context?: Record<string, unknown>
): Promise<RouteResult> {
  for (const tier of tiers) {
    // Skip if chaos is injected for this tier
    if (getChaosState(tier.name)) continue;

    // Skip if circuit is open
    if (tier.breaker.isOpen()) continue;

    const t0 = Date.now();
    try {
      const result = await tier.call(prompt, systemPrompt);
      const latencyMs = Date.now() - t0;
      tier.breaker.recordSuccess(tier.name);
      recordLatency(tier.name, latencyMs);
      setCached(prompt, systemPrompt, result);
      return {
        result,
        tier: tier.name,
        degraded: tier.name !== 'claude',
        latencyMs,
      };
    } catch {
      tier.breaker.recordFailure(tier.name);
      recordLatency(tier.name, Date.now() - t0);
      // try next tier
    }
  }

  // All tiers failed — return cached result if available
  const cached = getCached(prompt, systemPrompt);
  if (cached) {
    return { result: cached, tier: 'cache', degraded: true, latencyMs: 0 };
  }

  // Nothing works — return a safe degraded message
  return {
    result: 'Analysis unavailable — all AI services are currently unreachable. Please try again shortly.',
    tier: 'cache',
    degraded: true,
    latencyMs: 0,
  };
}

// ─── Health snapshot (used by Chaos Dashboard) ────────────────────────────────

export interface TierHealth {
  tier: LLMTier;
  state: 'closed' | 'open' | 'half-open';
  failures: number;
  p95LatencyMs: number | null;
}

export function getLLMHealth(): TierHealth[] {
  return (['claude', 'gpt4mini', 'ollama'] as LLMTier[]).map(t => ({
    tier: t,
    state: breakers[t]?.state ?? 'closed',
    failures: breakers[t]?.failures.length ?? 0,
    p95LatencyMs: getP95Latency(t),
  }));
}
