'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  { href: '/skinsync',     label: 'Skin',    icon: '✦' },
  { href: '/outfitoracle', label: 'Outfit',  icon: '◈' },
  { href: '/glowscript',   label: 'Glow',    icon: '◇' },
  { href: '/eternalagent', label: 'Agent',   icon: '◎' },
];

export default function MobileNav() {
  const path = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-zinc-950/95 backdrop-blur border-t border-white/10 flex">
      {NAV.map(item => {
        const active = path.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex-1 flex flex-col items-center justify-center py-3 gap-0.5 text-xs transition
              ${active ? 'text-pink-400' : 'text-zinc-500 hover:text-white'}`}
          >
            <span className="text-lg leading-none">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
