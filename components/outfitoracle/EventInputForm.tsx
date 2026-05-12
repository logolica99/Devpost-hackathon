'use client';

import { useState, useEffect } from 'react';

const OCCASIONS = [
  'casual day out', 'business meeting', 'first date', 'wedding guest',
  'beach / vacation', 'gym / workout', 'brunch', 'gala / formal',
  'job interview', 'concert / festival', 'girls night out', 'WFH cozy',
];

interface WeatherData {
  temp: number;
  description: string;
  city: string;
  degraded?: boolean;
}

interface FormValues {
  occasion: string;
  location: string;
  temp: number;
  weatherDesc: string;
}

interface Props {
  onSubmit: (values: FormValues) => void;
  loading: boolean;
}

export default function EventInputForm({ onSubmit, loading }: Props) {
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [location, setLocation] = useState('');
  const [manualTemp, setManualTemp] = useState(72);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  useEffect(() => {
    if (!location.trim() || location.length < 3) return;
    const t = setTimeout(async () => {
      setWeatherLoading(true);
      try {
        const res = await fetch(`/api/weather?city=${encodeURIComponent(location)}`);
        const data = await res.json();
        setWeather(data);
        setManualTemp(data.temp);
      } catch {
        setWeather(null);
      } finally {
        setWeatherLoading(false);
      }
    }, 800);
    return () => clearTimeout(t);
  }, [location]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      occasion,
      location,
      temp: weather?.temp ?? manualTemp,
      weatherDesc: weather?.description ?? '',
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Occasion */}
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-2">Occasion</label>
        <div className="flex flex-wrap gap-2">
          {OCCASIONS.map(occ => (
            <button
              key={occ}
              type="button"
              onClick={() => setOccasion(occ)}
              className={`px-3 py-1.5 rounded-full text-sm border transition capitalize
                ${occasion === occ
                  ? 'bg-violet-500/20 border-violet-500/50 text-violet-300'
                  : 'border-white/10 text-zinc-400 hover:border-white/30 hover:text-white'}`}
            >
              {occ}
            </button>
          ))}
        </div>
      </div>

      {/* Location */}
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-1.5">
          Location <span className="text-zinc-600">(for live weather)</span>
        </label>
        <div className="relative">
          <input
            type="text"
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder="e.g. New York, London, Tokyo"
            className="w-full px-4 py-2.5 rounded-xl bg-zinc-800 border border-white/10 text-white placeholder-zinc-600 focus:outline-none focus:border-violet-500/50 text-sm"
          />
          {weatherLoading && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 text-xs animate-pulse">Fetching…</span>
          )}
        </div>
        {weather && !weather.degraded && (
          <p className="mt-1.5 text-xs text-emerald-400">
            {weather.city}: {weather.temp}°F, {weather.description}
          </p>
        )}
      </div>

      {/* Manual temp (shown if no weather fetched) */}
      {!weather && (
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1.5">
            Temperature: <span className="text-violet-300">{manualTemp}°F</span>
          </label>
          <input
            type="range"
            min={10} max={110} value={manualTemp}
            onChange={e => setManualTemp(Number(e.target.value))}
            className="w-full accent-violet-500"
          />
          <div className="flex justify-between text-xs text-zinc-600 mt-0.5">
            <span>10°F (Freezing)</span>
            <span>110°F (Hot)</span>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded-full bg-gradient-to-r from-violet-500 to-purple-500 text-white font-semibold hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Generating outfits…' : 'Generate Outfits →'}
      </button>
    </form>
  );
}
