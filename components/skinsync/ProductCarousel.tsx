'use client';

import { useState } from 'react';
import type { Product } from '@/lib/product-catalog';

interface Props {
  products: Product[];
  routine: string;
}

export default function ProductCarousel({ products, routine }: Props) {
  const [expanded, setExpanded] = useState(false);

  if (products.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white">Recommended Products</h3>
        <span className="text-xs text-zinc-500">{products.length} matched</span>
      </div>

      {/* Product scroll rail */}
      <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide">
        {products.map(p => (
          <div
            key={p.id}
            className="snap-start flex-shrink-0 w-44 rounded-xl border border-white/10 bg-zinc-900 overflow-hidden"
          >
            <div className="relative h-36 bg-zinc-800">
              <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover opacity-80" />
              <span className="absolute top-2 left-2 text-xs bg-black/60 text-zinc-300 px-1.5 py-0.5 rounded capitalize">
                {p.category}
              </span>
              <span className="absolute top-2 right-2 flex">
                {[...Array(Math.round(p.rating))].map((_, i) => (
                  <span key={i} className="text-amber-400 text-xs">★</span>
                ))}
              </span>
            </div>
            <div className="p-2.5 space-y-0.5">
              <p className="text-white text-xs font-medium leading-tight line-clamp-2">{p.name}</p>
              <p className="text-zinc-500 text-xs">{p.brand}</p>
              <p className="text-pink-400 text-xs font-semibold">${p.price.toFixed(2)}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Routine block */}
      {routine && (
        <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-4">
          <button
            onClick={() => setExpanded(e => !e)}
            className="flex items-center justify-between w-full text-left"
          >
            <span className="text-sm font-medium text-white">Personalized Routine</span>
            <span className="text-zinc-500 text-xs">{expanded ? 'Hide ▲' : 'Show ▼'}</span>
          </button>
          {expanded && (
            <p className="mt-3 text-sm text-zinc-300 leading-relaxed whitespace-pre-line">{routine}</p>
          )}
        </div>
      )}
    </div>
  );
}
