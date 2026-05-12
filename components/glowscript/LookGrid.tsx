'use client';

import { useState } from 'react';
import LoadingCard from '@/components/LoadingCard';
import type { LookPreset } from '@/lib/look-presets';

interface LookResult {
  preset: LookPreset;
  imageUrl: string | null;
  caption: string;
  loading: boolean;
}

interface Props {
  looks: LookResult[];
  onRegenerateCaption: (index: number) => void;
  brandColor: string;
  brandName: string;
}

export default function LookGrid({ looks, onRegenerateCaption, brandColor, brandName }: Props) {
  const [copied, setCopied] = useState<number | null>(null);

  const copyCaption = async (caption: string, i: number) => {
    await navigator.clipboard.writeText(caption).catch(() => {});
    setCopied(i);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-white">Your 5 Beauty Looks</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {looks.map((look, i) => (
          <div
            key={look.preset.id}
            className="rounded-2xl border border-white/10 bg-zinc-900 overflow-hidden"
          >
            {/* Look image */}
            <div className="relative aspect-square">
              {look.loading || !look.imageUrl ? (
                <LoadingCard className="aspect-square rounded-none" lines={0} />
              ) : (
                <img
                  src={look.imageUrl}
                  alt={look.preset.name}
                  className="w-full h-full object-cover"
                />
              )}
              {/* Brand overlay */}
              {brandName && (
                <div
                  className="absolute bottom-0 inset-x-0 px-3 py-2 text-xs font-semibold text-white"
                  style={{ backgroundColor: `${brandColor}CC` }}
                >
                  {brandName}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="p-3 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-white text-sm">{look.preset.name}</h4>
                <div className="flex gap-1">
                  {look.preset.skuList.map(sku => (
                    <span
                      key={sku.sku_id}
                      className="w-4 h-4 rounded-full border border-white/20 flex-shrink-0"
                      style={{ backgroundColor: sku.color_hex }}
                      title={sku.category}
                    />
                  ))}
                </div>
              </div>

              <p className="text-xs text-zinc-500">{look.preset.description}</p>

              {/* Products */}
              <div className="flex flex-wrap gap-1">
                {look.preset.products.map(p => (
                  <span key={p} className="text-xs bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">
                    {p}
                  </span>
                ))}
              </div>

              {/* Caption */}
              <div className="bg-zinc-800 rounded-lg p-2 space-y-1.5">
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {look.loading ? 'Generating caption…' : look.caption}
                </p>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => copyCaption(look.caption, i)}
                    className="text-xs text-zinc-500 hover:text-white transition"
                  >
                    {copied === i ? '✓ Copied' : 'Copy'}
                  </button>
                  <span className="text-zinc-700">·</span>
                  <button
                    onClick={() => onRegenerateCaption(i)}
                    className="text-xs text-zinc-500 hover:text-violet-300 transition"
                  >
                    Regenerate
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
