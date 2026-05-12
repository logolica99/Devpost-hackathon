interface Props {
  className?: string;
  lines?: number;
}

export default function LoadingCard({ className = '', lines = 3 }: Props) {
  return (
    <div className={`rounded-xl bg-zinc-900 border border-white/10 p-4 space-y-3 ${className}`}>
      <div className="h-40 rounded-lg bg-zinc-800 animate-pulse" />
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-3 rounded bg-zinc-800 animate-pulse"
          style={{ width: `${100 - i * 15}%`, animationDelay: `${i * 0.1}s` }}
        />
      ))}
    </div>
  );
}
