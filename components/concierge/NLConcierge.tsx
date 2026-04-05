'use client'
// components/concierge/NLConcierge.tsx
// Full implementation in london-protocol-v7.zip
// This stub renders so the homepage compiles while you wire up Supabase

import { useState, useTransition } from 'react'

export function NLConcierge() {
  const [query, setQuery] = useState('')
  const [isPending, startTransition] = useTransition()

  const handleSearch = () => {
    if (!query.trim()) return
    startTransition(async () => {
      // Wire to semanticSearch() server action from app/actions/semantic-search.ts
      console.log('Search:', query)
    })
  }

  return (
    <section className="w-full max-w-3xl mx-auto px-4">
      <div className="mb-6">
        <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-protocol-teal mb-2">Natural Language Concierge</p>
        <h2 className="font-display text-3xl font-normal text-protocol-ink leading-tight">
          Tell us the <em className="italic text-protocol-gold">experience</em> you want.
        </h2>
      </div>

      <div className={`bg-white border rounded-sm overflow-hidden transition-all ${isPending ? 'border-protocol-teal' : 'border-protocol-border-strong'}`}>
        <div className="flex items-start">
          <div className="pl-4 pr-3 pt-[15px] text-protocol-faint shrink-0">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
          </div>
          <textarea
            rows={1}
            value={query}
            onChange={e => { setQuery(e.target.value); const el = e.target; el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px' }}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSearch() } }}
            placeholder="I want a converted warehouse in East London with a reading nook and circadian lighting."
            className="flex-1 border-none outline-none resize-none bg-transparent font-sans text-[15px] font-light text-protocol-ink pt-[14px] pb-[14px] pr-3 min-h-[52px] max-h-[140px] leading-relaxed placeholder:text-protocol-faint"
          />
          <button
            onClick={handleSearch}
            disabled={isPending || !query.trim()}
            className="self-end mb-[10px] mr-3 px-4 py-[7px] rounded-sm font-mono text-[10px] tracking-[0.12em] uppercase bg-protocol-ink text-white hover:bg-[#2d2d2a] active:scale-95 transition-all disabled:opacity-40"
          >
            {isPending ? 'Searching…' : 'Search'}
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2 items-center">
        <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-protocol-faint shrink-0">Try →</span>
        {[
          'Converted warehouse · East London · reading nook',
          'Quiet luxury · Bermondsey · printworks',
          'Digital nomad · Shoreditch · studio desk',
        ].map(label => (
          <button
            key={label}
            onClick={() => setQuery(label)}
            className="text-xs text-protocol-muted bg-white border border-protocol-border rounded-full px-3 py-1 hover:border-protocol-muted hover:text-protocol-ink transition-colors"
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  )
}
