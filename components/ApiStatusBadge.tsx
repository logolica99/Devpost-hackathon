interface Props {
  tier: string;
}

const TIER_STYLES: Record<string, { dot: string; label: string }> = {
  claude:   { dot: 'bg-emerald-400', label: 'Claude' },
  gpt4mini: { dot: 'bg-amber-400',   label: 'GPT-4o-mini' },
  ollama:   { dot: 'bg-red-400',     label: 'Offline' },
  cache:    { dot: 'bg-zinc-400',    label: 'Cached' },
};

export default function ApiStatusBadge({ tier }: Props) {
  const style = TIER_STYLES[tier] ?? TIER_STYLES.cache;
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/40 border border-white/10 text-xs text-zinc-300">
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}
