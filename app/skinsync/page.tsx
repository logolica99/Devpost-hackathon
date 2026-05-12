'use client';

import { useState, useCallback, useRef } from 'react';
import ImageUploader from '@/components/ImageUploader';
import LoadingCard from '@/components/LoadingCard';
import DegradedBanner from '@/components/DegradedBanner';
import BeforeAfterSlider from '@/components/BeforeAfterSlider';
import SkinReportCard from '@/components/skinsync/SkinReportCard';
import ProductCarousel from '@/components/skinsync/ProductCarousel';
import type { Product } from '@/lib/product-catalog';

interface AnalysisResult {
  concerns: string[];
  skinTone: string;
  undertone: string;
  summary: string;
  tier: string;
  degraded: boolean;
}

interface RecommendResult {
  products: Product[];
  routine: string;
  tier: string;
}

export default function SkinSyncPage() {
  const [image, setImage] = useState<string | null>(null);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [recs, setRecs] = useState<RecommendResult | null>(null);
  const [afterImageUrl, setAfterImageUrl] = useState<string | null>(null);
  const [genLoading, setGenLoading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleCapture = useCallback((b64: string) => {
    setImage(b64);
    setImageDataUrl(`data:image/jpeg;base64,${b64}`);
    setAnalysis(null);
    setRecs(null);
    setAfterImageUrl(null);
  }, []);

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    try {
      // Step 1: skin analysis + recommendations in parallel
      const [analysisRes] = await Promise.allSettled([
        fetch('/api/skin-analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image }),
        }).then(r => r.json()),
      ]);

      const aData: AnalysisResult = analysisRes.status === 'fulfilled'
        ? analysisRes.value
        : { concerns: [], skinTone: 'medium', undertone: 'neutral', summary: 'Analysis unavailable.', tier: 'cache', degraded: true };

      setAnalysis(aData);

      // Step 2: recommendations
      const recRes = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concerns: aData.concerns, skinTone: aData.skinTone }),
      }).then(r => r.json());
      setRecs(recRes);

      // Step 3: generate "after" image
      setGenLoading(true);
      const topConcerns = aData.concerns.slice(0, 3).join(', ') || 'uneven texture';
      const genRes = await fetch('/api/gen-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Photorealistic before-after split of ${aData.skinTone} skin, right side showing healthy glowing skin after 30-day skincare routine, studio lighting, clinical beauty photography. Addressing: ${topConcerns}`,
          style: 'photorealistic',
        }),
      }).then(r => r.json());
      setAfterImageUrl(genRes.imageUrl ?? null);
    } finally {
      setLoading(false);
      setGenLoading(false);
    }
  };

  const handleShare = async () => {
    if (!imageDataUrl || !afterImageUrl) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const W = 1080, H = 540;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;

    const loadImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = src;
    });

    try {
      const [before, after] = await Promise.all([loadImg(imageDataUrl), loadImg(afterImageUrl)]);
      ctx.drawImage(before, 0, 0, W / 2, H);
      ctx.drawImage(after, W / 2, 0, W / 2, H);

      // Divider
      ctx.fillStyle = 'white';
      ctx.fillRect(W / 2 - 1, 0, 2, H);

      // Labels
      ctx.font = 'bold 28px sans-serif';
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(16, H - 52, 120, 36);
      ctx.fillRect(W / 2 + 16, H - 52, 120, 36);
      ctx.fillStyle = 'white';
      ctx.fillText('Before', 24, H - 28);
      ctx.fillText('After', W / 2 + 24, H - 28);

      // Watermark
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.font = '18px sans-serif';
      ctx.fillText('LuminaAI', W - 110, H - 16);

      const link = document.createElement('a');
      link.download = 'lumina-skinsync.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch {
      alert('Could not export image. Try again.');
    }
  };

  const activeTier = analysis?.tier ?? 'claude';

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <span>✦</span> SkinSync
        </h1>
        <p className="text-zinc-400 text-sm mt-1">
          Upload a clear face photo for AI skin analysis and personalized recommendations.
        </p>
      </div>

      {analysis && analysis.tier !== 'claude' && (
        <DegradedBanner tier={analysis.tier} />
      )}

      <ImageUploader onCapture={handleCapture} label="Upload a clear, well-lit face photo" />

      {image && !loading && !analysis && (
        <button
          onClick={handleAnalyze}
          className="w-full py-3 rounded-full bg-gradient-to-r from-pink-500 to-violet-500 text-white font-semibold hover:opacity-90 transition"
        >
          Analyze My Skin →
        </button>
      )}

      {loading && (
        <div className="space-y-4">
          <LoadingCard lines={4} />
          <LoadingCard lines={2} />
        </div>
      )}

      {analysis && !loading && (
        <div className="space-y-6">
          <SkinReportCard
            concerns={analysis.concerns}
            skinTone={analysis.skinTone}
            undertone={analysis.undertone}
            summary={analysis.summary}
            tier={activeTier}
          />

          {recs && (
            <ProductCarousel products={recs.products} routine={recs.routine} />
          )}

          {/* Before / After */}
          {(imageDataUrl || afterImageUrl) && (
            <div className="space-y-3">
              <h3 className="font-semibold text-white">Before & After</h3>
              {genLoading ? (
                <LoadingCard className="aspect-square" lines={0} />
              ) : imageDataUrl && afterImageUrl ? (
                <>
                  <BeforeAfterSlider beforeUrl={imageDataUrl} afterUrl={afterImageUrl} />
                  <button
                    onClick={handleShare}
                    className="w-full py-2.5 rounded-full border border-white/20 text-zinc-300 hover:border-pink-400 hover:text-pink-300 transition text-sm"
                  >
                    ↓ Download as PNG
                  </button>
                </>
              ) : imageDataUrl ? (
                <p className="text-zinc-500 text-sm">Generating after image…</p>
              ) : null}
            </div>
          )}

          {/* Retake */}
          <button
            onClick={() => { setImage(null); setImageDataUrl(null); setAnalysis(null); setRecs(null); setAfterImageUrl(null); }}
            className="text-sm text-zinc-500 hover:text-white underline transition"
          >
            Start over
          </button>
        </div>
      )}

      {/* Hidden canvas for export */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
