'use client';

interface Props {
  service: string;
  label: string;
  description: string;
  value: boolean;
  onChange: (service: string, value: boolean) => void;
}

export default function ChaosToggle({ service, label, description, value, onChange }: Props) {
  return (
    <div className={`flex items-center justify-between p-4 rounded-xl border transition
      ${value ? 'border-red-500/40 bg-red-500/5' : 'border-white/10 bg-zinc-900/60'}`}>
      <div>
        <p className={`font-medium text-sm ${value ? 'text-red-300' : 'text-white'}`}>{label}</p>
        <p className="text-xs text-zinc-500 mt-0.5">{description}</p>
        {value && <p className="text-xs text-red-400 mt-1 font-mono">CHAOS INJECTED ⚡</p>}
      </div>
      <button
        onClick={() => onChange(service, !value)}
        className={`relative w-12 h-6 rounded-full transition-colors flex-shrink-0
          ${value ? 'bg-red-500' : 'bg-zinc-700'}`}
      >
        <span
          className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform
            ${value ? 'translate-x-6' : 'translate-x-0.5'}`}
        />
      </button>
    </div>
  );
}
