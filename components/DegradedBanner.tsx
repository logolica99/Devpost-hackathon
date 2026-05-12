'use client';

interface Props {
  tier: string;
}

const MESSAGES: Record<string, string> = {
  gpt4mini: 'Running on backup AI — results may vary slightly',
  ollama: 'Running in offline mode — limited analysis available',
  cache: 'Showing cached results — live processing paused',
};

export default function DegradedBanner({ tier }: Props) {
  if (tier === 'claude' || !MESSAGES[tier]) return null;

  return (
    <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-sm">
      <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
      {MESSAGES[tier]}
    </div>
  );
}
