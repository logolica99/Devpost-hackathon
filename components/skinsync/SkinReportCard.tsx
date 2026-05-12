'use client';

import ApiStatusBadge from '@/components/ApiStatusBadge';

interface Props {
  concerns: string[];
  skinTone: string;
  undertone: string;
  summary: string;
  tier: string;
}

const SEVERITY_ICON: Record<string, string> = {
  acne: '●', redness: '●', dryness: '○', oiliness: '◐',
  aging: '◑', texture: '◒', hyperpigmentation: '◆', 'dark spots': '◆',
  sensitivity: '◇', pores: '◉', wrinkles: '◑', 'fine lines': '◑',
};

function severityFor(concern: string): 'low' | 'medium' | 'high' {
  const high = ['acne', 'hyperpigmentation', 'redness', 'eczema'];
  const medium = ['aging', 'wrinkles', 'dark spots', 'oiliness', 'sensitivity'];
  const lc = concern.toLowerCase();
  if (high.some(h => lc.includes(h))) return 'high';
  if (medium.some(m => lc.includes(m))) return 'medium';
  return 'low';
}

const SEVERITY_STYLES = {
  high:   'bg-red-500/15 border-red-500/30 text-red-300',
  medium: 'bg-amber-500/15 border-amber-500/30 text-amber-300',
  low:    'bg-zinc-700/40 border-white/10 text-zinc-300',
};

const SEVERITY_BAR = {
  high: 'w-full bg-red-400',
  medium: 'w-2/3 bg-amber-400',
  low: 'w-1/3 bg-zinc-400',
};

export default function SkinReportCard({ concerns, skinTone, undertone, summary, tier }: Props) {
  return (
    <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-lg text-white">Skin Analysis Report</h2>
          <p className="text-zinc-400 text-sm mt-0.5 leading-relaxed">{summary}</p>
        </div>
        <ApiStatusBadge tier={tier} />
      </div>

      {/* Skin tone swatch */}
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-full border-2 border-white/20 flex-shrink-0"
          title={`Skin tone: ${skinTone}`}
          style={{ backgroundColor: skinToneToHex(skinTone) }}
        />
        <div>
          <p className="text-sm font-medium text-white capitalize">{skinTone} skin tone</p>
          <p className="text-xs text-zinc-400 capitalize">{undertone} undertone</p>
        </div>
      </div>

      {/* Concern pills + bars */}
      {concerns.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-zinc-500 uppercase tracking-wider">Detected concerns</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {concerns.map(concern => {
              const sev = severityFor(concern);
              const icon = SEVERITY_ICON[concern.toLowerCase()] ?? '◦';
              return (
                <div key={concern} className={`flex flex-col gap-1.5 px-3 py-2 rounded-lg border text-sm ${SEVERITY_STYLES[sev]}`}>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 capitalize font-medium">
                      <span>{icon}</span>
                      {concern}
                    </span>
                    <span className="text-xs opacity-60 capitalize">{sev}</span>
                  </div>
                  <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                    <div className={`h-full rounded-full ${SEVERITY_BAR[sev]}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function skinToneToHex(tone: string): string {
  const map: Record<string, string> = {
    fair: '#F5D5B8', light: '#EEC89A', medium: '#C9956C',
    tan: '#A0714F', dark: '#7B4F2E', deep: '#4A2912',
    unknown: '#C9956C',
  };
  return map[tone.toLowerCase()] ?? '#C9956C';
}
