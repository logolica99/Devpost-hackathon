'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserButton } from '@clerk/nextjs';

const NAV = [
  { href: '/skinsync',      label: 'SkinSync',      icon: '✦', desc: 'Skin analysis' },
  { href: '/outfitoracle',  label: 'OutfitOracle',  icon: '◈', desc: 'Outfit try-on' },
  { href: '/glowscript',    label: 'GlowScript',    icon: '◇', desc: 'Beauty content' },
  { href: '/eternalagent',  label: 'EternalAgent',  icon: '◎', desc: 'AI advisor' },
];

export default function Sidebar() {
  const path = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-56 min-h-screen bg-zinc-950 border-r border-white/5 px-4 py-6 gap-6">
      <Link href="/" className="flex items-center gap-2 px-2">
        <span className="text-xl font-bold bg-gradient-to-r from-pink-400 to-violet-400 bg-clip-text text-transparent">
          LuminaAI
        </span>
      </Link>

      <nav className="flex flex-col gap-1 flex-1">
        {NAV.map(item => {
          const active = path.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition
                ${active
                  ? 'bg-pink-500/15 text-pink-300 font-medium'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="mt-auto pt-4 border-t border-white/5">
          <Link
            href="/chaos"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition
              ${path.startsWith('/chaos')
                ? 'bg-red-500/15 text-red-300 font-medium'
                : 'text-zinc-600 hover:text-zinc-300 hover:bg-white/5'
              }`}
          >
            <span className="text-base">⚡</span>
            <span>Chaos Lab</span>
          </Link>
        </div>
      </nav>

      <div className="flex items-center gap-3 px-2">
        <UserButton afterSignOutUrl="/" />
        <span className="text-zinc-500 text-xs">Account</span>
      </div>
    </aside>
  );
}
