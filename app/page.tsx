import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';

const MODULES = [
  {
    href: '/skinsync',
    icon: '✦',
    title: 'SkinSync',
    desc: 'AI-powered skin analysis with before/after visualization and personalized product recommendations.',
    gradient: 'from-pink-500/20 to-rose-500/10',
    border: 'hover:border-pink-500/40',
    tag: 'Perfect Corp · Skin Analysis',
  },
  {
    href: '/outfitoracle',
    icon: '◈',
    title: 'OutfitOracle',
    desc: 'Event-aware outfit generation and virtual try-on — factoring in weather, occasion, and your skin tone.',
    gradient: 'from-violet-500/20 to-purple-500/10',
    border: 'hover:border-violet-500/40',
    tag: 'Perfect Corp · VTO',
  },
  {
    href: '/glowscript',
    icon: '◇',
    title: 'GlowScript',
    desc: 'Generate 5 beauty looks, captions, and branded carousel cards ready for Instagram — in one click.',
    gradient: 'from-amber-500/20 to-orange-500/10',
    border: 'hover:border-amber-500/40',
    tag: 'AI Content · Canvas Export',
  },
  {
    href: '/eternalagent',
    icon: '◎',
    title: 'EternalAgent',
    desc: 'Your conversational beauty & style advisor. Orchestrates all modules via natural language.',
    gradient: 'from-emerald-500/20 to-teal-500/10',
    border: 'hover:border-emerald-500/40',
    tag: 'Claude · Resilient Agent',
  },
];

export default async function HomePage() {
  const { userId } = await auth();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <section className="flex flex-col items-center justify-center text-center px-6 py-24 gap-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs text-zinc-400 mb-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Powered by Claude · Perfect Corp · TrueFoundry
        </div>

        <h1 className="text-5xl md:text-6xl font-bold tracking-tight max-w-3xl">
          Your{' '}
          <span className="bg-gradient-to-r from-pink-400 via-violet-400 to-amber-400 bg-clip-text text-transparent">
            AI beauty &amp; style
          </span>{' '}
          advisor
        </h1>

        <p className="text-zinc-400 text-lg max-w-xl">
          Analyze your skin, try on outfits, create content, and chat with an AI that knows your style — all in one resilient platform.
        </p>

        <div className="flex gap-3 mt-2">
          {userId ? (
            <Link
              href="/skinsync"
              className="px-6 py-3 rounded-full bg-gradient-to-r from-pink-500 to-violet-500 text-white font-semibold hover:opacity-90 transition"
            >
              Open SkinSync →
            </Link>
          ) : (
            <>
              <Link
                href="/sign-up"
                className="px-6 py-3 rounded-full bg-gradient-to-r from-pink-500 to-violet-500 text-white font-semibold hover:opacity-90 transition"
              >
                Get started free
              </Link>
              <Link
                href="/sign-in"
                className="px-6 py-3 rounded-full border border-white/20 text-zinc-300 hover:border-white/40 hover:text-white transition"
              >
                Sign in
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Module cards */}
      <section className="px-6 pb-16 max-w-5xl mx-auto w-full">
        <h2 className="text-sm font-semibold text-zinc-500 uppercase tracking-widest mb-6 text-center">
          Four modules. One platform.
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {MODULES.map(m => (
            <Link
              key={m.href}
              href={userId ? m.href : '/sign-in'}
              className={`group relative flex flex-col gap-3 p-5 rounded-2xl border border-white/10 bg-gradient-to-br ${m.gradient} ${m.border} transition-all duration-200 hover:scale-[1.01]`}
            >
              <div className="flex items-start justify-between">
                <span className="text-2xl">{m.icon}</span>
                <span className="text-xs text-zinc-500 bg-black/30 px-2 py-0.5 rounded-full">{m.tag}</span>
              </div>
              <div>
                <h3 className="font-semibold text-white text-lg">{m.title}</h3>
                <p className="text-zinc-400 text-sm mt-1 leading-relaxed">{m.desc}</p>
              </div>
              <span className="text-xs text-zinc-500 group-hover:text-zinc-300 transition mt-auto">
                Open {m.title} →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Resilience badge strip */}
      <section className="border-t border-white/5 py-8 px-6">
        <div className="max-w-5xl mx-auto flex flex-wrap justify-center gap-6 text-xs text-zinc-500">
          {[
            'Circuit breaker · 3-tier LLM fallback',
            'Claude → GPT-4o-mini → Ollama → Cache',
            'Graceful degradation on every route',
            'Perfect Corp AR/AI APIs',
            'Supabase · Clerk · Vercel',
          ].map(t => (
            <span key={t} className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-zinc-600" />
              {t}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
