'use client';

import { useState, useCallback } from 'react';
import ImageUploader from '@/components/ImageUploader';
import DegradedBanner from '@/components/DegradedBanner';
import LookGrid from '@/components/glowscript/LookGrid';
import { LOOK_PRESETS, type LookPreset } from '@/lib/look-presets';

interface LookResult {
  preset: LookPreset;
  imageUrl: string | null;
  caption: string;
  loading: boolean;
}

export default function GlowScriptPage() {
  const [selfie, setSelfie] = useState<string | null>(null);
  const [skinTone, setSkinTone] = useState('medium');
  const [undertone, setUndertone] = useState('neutral');
  const [looks, setLooks] = useState<LookResult[]>([]);
  const [generating, setGenerating] = useState(false);
  const [degradedTier, setDegradedTier] = useState('claude');
  const [brandName, setBrandName] = useState('');
  const [brandColor, setBrandColor] = useState('#C4956A');
  const [exporting, setExporting] = useState(false);

  const handleCapture = useCallback(async (b64: string) => {
    setSelfie(b64);
    // Auto-detect face attributes
    try {
      const res = await fetch('/api/face-attributes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: b64 }),
      }).then(r => r.json());
      if (res.skinTone) setSkinTone(res.skinTone);
      if (res.undertone) setUndertone(res.undertone);
    } catch {}
  }, []);

  const generateLooks = async () => {
    if (!selfie) return;
    setGenerating(true);

    // Initialize all 5 looks in loading state
    const initial: LookResult[] = LOOK_PRESETS.map(preset => ({
      preset,
      imageUrl: null,
      caption: '',
      loading: true,
    }));
    setLooks(initial);

    // Run VTO + captions in parallel for all 5 looks
    const results = await Promise.allSettled(
      LOOK_PRESETS.map(async (preset) => {
        const [vtoRes, captionRes] = await Promise.allSettled([
          fetch('/api/virtual-tryon', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ personImage: selfie, type: 'makeup', skuList: preset.skuList }),
          }).then(r => r.json()),
          fetch('/api/gen-caption', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lookName: preset.name, description: preset.description, skinTone, undertone }),
          }).then(r => r.json()),
        ]);

        const imageUrl = vtoRes.status === 'fulfilled' ? (vtoRes.value.resultImageUrl ?? null) : null;
        const caption = captionRes.status === 'fulfilled' ? (captionRes.value.caption ?? '') : `✨ ${preset.name} ✨ #beauty #makeup`;
        const tier = captionRes.status === 'fulfilled' ? (captionRes.value.tier ?? 'cache') : 'cache';
        if (tier !== 'claude') setDegradedTier(tier);

        return { preset, imageUrl, caption, loading: false };
      })
    );

    const finalLooks: LookResult[] = results.map((r, i) =>
      r.status === 'fulfilled'
        ? r.value
        : { preset: LOOK_PRESETS[i], imageUrl: null, caption: `✨ ${LOOK_PRESETS[i].name} ✨ #beauty`, loading: false }
    );
    setLooks(finalLooks);
    setGenerating(false);
  };

  const regenerateCaption = async (index: number) => {
    const look = looks[index];
    if (!look) return;
    setLooks(prev => prev.map((l, i) => i === index ? { ...l, loading: true } : l));
    try {
      const res = await fetch('/api/gen-caption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lookName: look.preset.name, description: look.preset.description, skinTone, undertone }),
      }).then(r => r.json());
      setLooks(prev => prev.map((l, i) => i === index ? { ...l, caption: res.caption, loading: false } : l));
    } catch {
      setLooks(prev => prev.map((l, i) => i === index ? { ...l, loading: false } : l));
    }
  };

  const handleExport = async () => {
    if (looks.length === 0) return;
    setExporting(true);
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();

      const captionLines = looks.map(l => `${l.preset.name}\n${l.caption}`).join('\n\n---\n\n');
      zip.file('captions.txt', captionLines);

      // Generate canvas cards for each look
      for (const look of looks) {
        if (!look.imageUrl) continue;
        const canvas = document.createElement('canvas');
        canvas.width = 1080;
        canvas.height = 1080;
        const ctx = canvas.getContext('2d')!;

        // Background
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, 1080, 1080);

        // Load and draw look image
        try {
          await new Promise<void>((res, rej) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => { ctx.drawImage(img, 0, 0, 1080, 900); res(); };
            img.onerror = rej;
            img.src = look.imageUrl!;
          });
        } catch {}

        // Brand footer
        ctx.fillStyle = brandColor || '#C4956A';
        ctx.fillRect(0, 900, 1080, 180);
        ctx.fillStyle = 'white';
        ctx.font = 'bold 42px sans-serif';
        ctx.fillText(brandName || 'LuminaAI', 40, 960);
        ctx.font = '28px sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        const captionShort = look.caption.slice(0, 60) + (look.caption.length > 60 ? '…' : '');
        ctx.fillText(captionShort, 40, 1010);

        // Convert canvas to blob and add to zip
        const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/png'));
        if (blob) zip.file(`${look.preset.id}.png`, blob);
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'lumina-glowscript.zip';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('[export]', err);
      alert('Export failed. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <span>◇</span> GlowScript
        </h1>
        <p className="text-zinc-400 text-sm mt-1">
          Generate 5 beauty looks with AI captions and export branded Instagram carousel cards.
        </p>
      </div>

      {degradedTier !== 'claude' && <DegradedBanner tier={degradedTier} />}

      {/* Upload + settings row */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">1. Your photo</h2>
          <ImageUploader onCapture={handleCapture} label="Upload a clear face photo" />
          {selfie && (
            <p className="text-xs text-emerald-400">
              Detected: {skinTone} skin · {undertone} undertone
            </p>
          )}
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">2. Brand kit (optional)</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Brand name</label>
              <input
                type="text"
                value={brandName}
                onChange={e => setBrandName(e.target.value)}
                placeholder="e.g. GlowByMe"
                className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-white/10 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-amber-500/40"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Accent color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={brandColor}
                  onChange={e => setBrandColor(e.target.value)}
                  className="w-10 h-10 rounded-lg border-0 bg-transparent cursor-pointer"
                />
                <span className="text-zinc-400 text-sm font-mono">{brandColor}</span>
              </div>
            </div>
          </div>

          {selfie && looks.length === 0 && !generating && (
            <button
              onClick={generateLooks}
              className="w-full py-3 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold hover:opacity-90 transition mt-4"
            >
              Generate 5 Looks →
            </button>
          )}
        </div>
      </div>

      {/* Look grid */}
      {looks.length > 0 && (
        <>
          <LookGrid
            looks={looks}
            onRegenerateCaption={regenerateCaption}
            brandColor={brandColor}
            brandName={brandName}
          />

          {!generating && (
            <div className="flex gap-3">
              <button
                onClick={handleExport}
                disabled={exporting}
                className="flex-1 py-3 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold hover:opacity-90 transition disabled:opacity-50"
              >
                {exporting ? 'Exporting…' : '↓ Export ZIP (5 PNGs + captions)'}
              </button>
              <button
                onClick={() => { setLooks([]); setSelfie(null); }}
                className="px-5 py-3 rounded-full border border-white/10 text-zinc-400 hover:text-white transition text-sm"
              >
                Reset
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
