'use client';

import LoadingCard from '@/components/LoadingCard';

const STYLE_LABELS = [
  'Minimalist Chic', 'Smart Casual', 'Business Professional', 'Creative Expressive', 'Athleisure',
];

interface OutfitCard {
  imageUrl: string | null;
  style: string;
  liked: boolean | null;
}

interface Props {
  outfits: OutfitCard[];
  onLike: (index: number) => void;
  onDislike: (index: number) => void;
  loadingIndices: Set<number>;
}

export default function OutfitGrid({ outfits, onLike, onDislike, loadingIndices }: Props) {
  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-white">Your Outfit Options</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {outfits.map((outfit, i) => (
          <div key={i} className="flex flex-col gap-2">
            {loadingIndices.has(i) || !outfit.imageUrl ? (
              <LoadingCard className="aspect-[3/4]" lines={0} />
            ) : (
              <div className="relative rounded-xl overflow-hidden aspect-[3/4] bg-zinc-800">
                <img
                  src={outfit.imageUrl}
                  alt={outfit.style}
                  className="w-full h-full object-cover"
                />
                {outfit.liked === true && (
                  <div className="absolute inset-0 bg-violet-500/20 border-2 border-violet-400 rounded-xl" />
                )}
              </div>
            )}
            <p className="text-xs text-zinc-400 text-center leading-tight">{STYLE_LABELS[i] ?? `Look ${i + 1}`}</p>
            <div className="flex gap-1.5 justify-center">
              <button
                onClick={() => onLike(i)}
                className={`flex-1 py-1 rounded-lg text-sm border transition
                  ${outfit.liked === true
                    ? 'bg-pink-500/20 border-pink-500/50 text-pink-300'
                    : 'border-white/10 text-zinc-500 hover:border-pink-400 hover:text-pink-300'}`}
              >
                ♥
              </button>
              <button
                onClick={() => onDislike(i)}
                className={`flex-1 py-1 rounded-lg text-sm border transition
                  ${outfit.liked === false
                    ? 'bg-zinc-700 border-zinc-600 text-zinc-400'
                    : 'border-white/10 text-zinc-500 hover:border-zinc-400 hover:text-zinc-300'}`}
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
