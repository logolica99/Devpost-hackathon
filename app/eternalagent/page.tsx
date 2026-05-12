'use client';

import { useState, useRef, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import DegradedBanner from '@/components/DegradedBanner';
import ApiStatusBadge from '@/components/ApiStatusBadge';
import Link from 'next/link';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  tier?: string;
  toolsCalled?: string[];
  loading?: boolean;
}

const TOOL_LINKS: Record<string, { label: string; href: string }> = {
  analyze_skin:    { label: 'Open SkinSync →',    href: '/skinsync' },
  generate_outfit: { label: 'Open OutfitOracle →', href: '/outfitoracle' },
  create_content:  { label: 'Open GlowScript →',  href: '/glowscript' },
};

const STARTERS = [
  'My skin feels dry and I have some dark spots — what should I do?',
  'I have a job interview tomorrow, what should I wear?',
  'Generate 5 makeup looks for a summer wedding.',
  'What skincare routine would work for my oily skin?',
];

export default function EternalAgentPage() {
  const { user } = useUser();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Hi ${user?.firstName ?? 'there'}! I'm your LuminaAI beauty and style advisor. I can help you with skin analysis, outfit recommendations, and beauty content creation. What would you like to explore today?`,
      tier: 'claude',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [degradedTier, setDegradedTier] = useState('claude');
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (text?: string) => {
    const userText = text ?? input.trim();
    if (!userText || loading) return;
    setInput('');

    const userMsg: Message = { role: 'user', content: userText };
    const loadingMsg: Message = { role: 'assistant', content: '', loading: true };

    setMessages(prev => [...prev, userMsg, loadingMsg]);
    setLoading(true);

    try {
      const history = [...messages, userMsg]
        .filter(m => !m.loading)
        .map(m => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      }).then(r => r.json());

      if (res.tier && res.tier !== 'claude') setDegradedTier(res.tier);

      const assistantMsg: Message = {
        role: 'assistant',
        content: res.content ?? 'I\'m not sure how to help with that. Try asking about skin, outfits, or beauty looks!',
        tier: res.tier ?? 'cache',
        toolsCalled: res.toolsCalled ?? [],
      };

      setMessages(prev => [...prev.slice(0, -1), assistantMsg]);
    } catch {
      setMessages(prev => [
        ...prev.slice(0, -1),
        { role: 'assistant', content: 'Connection error. Please try again.', tier: 'cache' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="flex flex-col h-screen max-h-screen">
      {/* Header */}
      <div className="px-4 py-4 border-b border-white/5 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-lg font-bold text-white flex items-center gap-2">
            <span>◎</span> EternalAgent
          </h1>
          <p className="text-zinc-500 text-xs">Your conversational beauty & style advisor</p>
        </div>
        {degradedTier !== 'claude' && <DegradedBanner tier={degradedTier} />}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Starters (shown only at start) */}
        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {STARTERS.map(s => (
              <button
                key={s}
                onClick={() => send(s)}
                className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-zinc-400 hover:border-emerald-500/40 hover:text-emerald-300 transition"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] space-y-2 ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
              <div
                className={`px-4 py-3 rounded-2xl text-sm leading-relaxed
                  ${msg.role === 'user'
                    ? 'bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/20 text-white'
                    : 'bg-zinc-900 border border-white/10 text-zinc-200'}`}
              >
                {msg.loading ? (
                  <span className="flex gap-1 items-center text-zinc-500">
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </span>
                ) : (
                  msg.content
                )}
              </div>

              {/* Tool call chips */}
              {msg.toolsCalled && msg.toolsCalled.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {msg.toolsCalled.map(tool => {
                    const link = TOOL_LINKS[tool];
                    return link ? (
                      <Link
                        key={tool}
                        href={link.href}
                        className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20 transition"
                      >
                        {link.label}
                      </Link>
                    ) : null;
                  })}
                </div>
              )}

              {/* Tier badge */}
              {msg.tier && msg.role === 'assistant' && !msg.loading && (
                <ApiStatusBadge tier={msg.tier} />
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 pb-4 pt-2 border-t border-white/5 flex-shrink-0">
        <div className="flex gap-2 items-end">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about skin, outfits, or beauty looks…"
            rows={1}
            className="flex-1 px-4 py-3 rounded-xl bg-zinc-900 border border-white/10 text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500/40 text-sm resize-none"
            style={{ maxHeight: 120, overflowY: 'auto' }}
          />
          <button
            onClick={() => send()}
            disabled={loading || !input.trim()}
            className="px-4 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold hover:opacity-90 transition disabled:opacity-40 text-sm flex-shrink-0"
          >
            Send
          </button>
        </div>
        <p className="text-zinc-700 text-xs mt-1.5 text-center">Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
