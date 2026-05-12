'use client';

import { useState, useCallback } from 'react';
import ImageUploader from '@/components/ImageUploader';
import DegradedBanner from '@/components/DegradedBanner';
import EventInputForm from '@/components/outfitoracle/EventInputForm';
import OutfitGrid from '@/components/outfitoracle/OutfitGrid';

const STYLE_VARIANTS = [
  'minimalist chic', 'smart casual', 'business professional', 'creative expressive', 'athleisure',
];

interface OutfitCard {
  imageUrl: string | null;
  style: string;
  liked: boolean | null;
}

interface FormValues {
  occasion: string;
  location: string;
  temp: number;
  weatherDesc: string;
}

export default function OutfitOraclePage() {
  const [selfie, setSelfie] = useState<string | null>(null);
  const [outfits, setOutfits] = useState<OutfitCard[]>([]);
  const [generating, setGenerating] = useState(false);
  const [loadingIndices, setLoadingIndices] = useState(new Set<number>());
  const [tryOnResults, setTryOnResults] = useState<Record<number, string | null>>({});
  const [degradedTier] = useState('claude');

  const handleCapture = useCallback((b64: string) => setSelfie(b64), []);

  const handleGenerate = async (values: FormValues) => {
    setGenerating(true);
    setOutfits(STYLE_VARIANTS.map(s => ({ imageUrl: null, style: s, liked: null })));
    setTryOnResults({});

    const prompts = STYLE_VARIANTS.map(variant =>
      `Fashion editorial photo, ${values.occasion}-appropriate outfit, ${values.temp}°F weather ${values.weatherDesc ? `(${values.weatherDesc})` : ''}, ${variant} aesthetic, flat lay product shot, white background, high quality`
    );

    // Generate all 5 in parallel
    const results = await Promise.allSettled(
      prompts.map(prompt =>
        fetch('/api/gen-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, style: 'fashion' }),
        }).then(r => r.json())
      )
    );

    const cards: OutfitCard[] = results.map((r, i) => ({
      imageUrl: r.status === 'fulfilled' ? (r.value.imageUrl ?? null) : null,
      style: STYLE_VARIANTS[i],
      liked: null,
    }));

    setOutfits(cards);
    setGenerating(false);
  };

  const handleLike = async (i: number) => {
    setOutfits(prev => prev.map((o, idx) => idx === i ? { ...o, liked: true } : o));

    // Virtual try-on if selfie available
    if (!selfie || !outfits[i]?.imageUrl) return;
    setLoadingIndices(prev => new Set(prev).add(i));
    try {
      const res = await fetch('/api/virtual-tryon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ personImage: selfie, garmentImage: null, type: 'clothing' }),
      }).then(r => r.json());
      setTryOnResults(prev => ({ ...prev, [i]: res.resultImageUrl ?? null }));
    } finally {
      setLoadingIndices(prev => { const s = new Set(prev); s.delete(i); return s; });
    }
  };

  const handleDislike = (i: number) => {
    setOutfits(prev => prev.map((o, idx) => idx === i ? { ...o, liked: false } : o));
  };

  const likedOutfits = outfits.filter(o => o.liked === true);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <span>◈</span> OutfitOracle
        </h1>
        <p className="text-zinc-400 text-sm mt-1">
          Tell us your event details and upload a selfie for personalized outfit generation and virtual try-on.
        </p>
      </div>

      {degradedTier !== 'claude' && <DegradedBanner tier={degradedTier} />}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">1. Your selfie</h2>
          <ImageUploader onCapture={handleCapture} label="Upload a full-body or face photo for try-on" />
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">2. Event details</h2>
          <EventInputForm onSubmit={handleGenerate} loading={generating} />
        </div>
      </div>

      {/* Outfit grid */}
      {outfits.length > 0 && (
        <OutfitGrid
          outfits={outfits}
          onLike={handleLike}
          onDislike={handleDislike}
          loadingIndices={loadingIndices}
        />
      )}

      {/* Try-on results */}
      {Object.entries(tryOnResults).filter(([, url]) => url).length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-white">Virtual Try-On Results</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {Object.entries(tryOnResults).map(([idx, url]) =>
              url ? (
                <div key={idx} className="rounded-xl overflow-hidden border border-white/10 aspect-[3/4] bg-zinc-800">
                  <img src={url} alt={`Try-on ${idx}`} className="w-full h-full object-cover" />
                </div>
              ) : null
            )}
          </div>
        </div>
      )}

      {/* Liked outfits summary */}
      {likedOutfits.length > 0 && (
        <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4 text-sm text-violet-300">
          You liked {likedOutfits.length} outfit{likedOutfits.length > 1 ? 's' : ''}: {likedOutfits.map(o => o.style).join(', ')}. Head to GlowScript to match your makeup look!
        </div>
      )}
    </div>
  );
}
