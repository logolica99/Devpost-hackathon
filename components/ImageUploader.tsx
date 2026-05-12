'use client';

import { useRef, useState, useCallback } from 'react';

interface Props {
  onCapture: (base64: string) => void;
  label?: string;
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');
      const MAX = 1024;
      let { width, height } = img;
      if (width > MAX || height > MAX) {
        const ratio = Math.min(MAX / width, MAX / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      resolve(dataUrl.split(',')[1]); // return raw base64
    };
    img.onerror = reject;
    img.src = url;
  });
}

export default function ImageUploader({ onCapture, label = 'Upload a photo' }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [mode, setMode] = useState<'idle' | 'camera'>('idle');
  const [dragging, setDragging] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const b64 = await compressImage(file);
    setPreview(`data:image/jpeg;base64,${b64}`);
    onCapture(b64);
  }, [onCapture]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      streamRef.current = stream;
      setMode('camera');
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 100);
    } catch {
      alert('Camera access denied or unavailable.');
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setMode('idle');
  };

  const captureFrame = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')!.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    const b64 = dataUrl.split(',')[1];
    setPreview(dataUrl);
    onCapture(b64);
    stopCamera();
  };

  const reset = () => {
    setPreview(null);
    stopCamera();
  };

  if (mode === 'camera') {
    return (
      <div className="flex flex-col items-center gap-3">
        <video ref={videoRef} autoPlay playsInline className="w-full max-w-sm rounded-xl border border-white/10" />
        <div className="flex gap-3">
          <button onClick={captureFrame} className="px-5 py-2 rounded-full bg-pink-500 text-white font-semibold hover:bg-pink-600 transition">
            Capture
          </button>
          <button onClick={stopCamera} className="px-5 py-2 rounded-full bg-zinc-700 text-white hover:bg-zinc-600 transition">
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (preview) {
    return (
      <div className="flex flex-col items-center gap-3">
        <img src={preview} alt="Preview" className="w-full max-w-sm rounded-xl object-cover border border-white/10" />
        <button onClick={reset} className="text-sm text-zinc-400 hover:text-white underline transition">
          Use a different photo
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        onDrop={onDrop}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onClick={() => fileRef.current?.click()}
        className={`w-full max-w-sm h-44 rounded-xl border-2 border-dashed cursor-pointer flex flex-col items-center justify-center gap-2 transition
          ${dragging ? 'border-pink-400 bg-pink-950/20' : 'border-white/20 hover:border-pink-400 hover:bg-white/5'}`}
      >
        <svg className="w-10 h-10 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p className="text-zinc-400 text-sm text-center px-4">
          {dragging ? 'Drop it here' : label}
        </p>
        <p className="text-zinc-600 text-xs">Drag & drop or click to browse</p>
      </div>

      <p className="text-zinc-500 text-sm">or</p>

      <button onClick={startCamera} className="flex items-center gap-2 px-5 py-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white text-sm transition">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
        </svg>
        Use webcam
      </button>

      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
    </div>
  );
}
