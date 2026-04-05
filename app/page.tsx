// app/page.tsx
import { NLConcierge } from '@/components/concierge/NLConcierge'

const hasSupabase = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)

export default function HomePage() {
  return (
    <main className="min-h-screen bg-protocol-cream">
      <header className="bg-protocol-ink px-7 py-3.5 flex items-center gap-3">
        <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-white/90">The London Protocol</span>
        <span className="w-1 h-1 rounded-full bg-protocol-teal shrink-0" />
        <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-white/35">Zero-Commission Stays</span>
        <div className="ml-auto flex items-center gap-5">
          <a href="/loop"    className="font-mono text-[10px] tracking-[0.1em] uppercase text-white/40 hover:text-white/70 transition-colors">The Loop</a>
          <a href="/onboard" className="font-mono text-[10px] tracking-[0.1em] uppercase text-white/40 hover:text-white/70 transition-colors">List your property</a>
          <a href="/login"   className="font-mono text-[10px] tracking-[0.1em] uppercase text-white/40 hover:text-white/70 transition-colors">Partner login</a>
        </div>
      </header>

      <div className="bg-protocol-ink border-b border-white/[0.06] px-7 py-2.5 flex items-center gap-4">
        <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-white/40">Tonight</span>
        <span className="font-display text-sm italic text-white/70">47 properties. No Expedia. No commission tax.</span>
        <span className="w-px h-3.5 bg-white/10 shrink-0" />
        <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-white/40">Avg saved</span>
        <span className="font-display text-sm italic text-white/70">£38 per night</span>
      </div>

      {!hasSupabase && (
        <div className="bg-protocol-gold-light border-b border-protocol-gold/20 px-7 py-2.5 flex items-center gap-3">
          <svg className="w-3.5 h-3.5 text-protocol-gold shrink-0" viewBox="0 0 14 14" fill="none">
            <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.2"/>
            <path d="M7 4.5v3M7 9v.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
          <span className="font-mono text-[10px] tracking-[0.08em] text-protocol-gold">
            Running without Supabase — search is in demo mode. Add env vars to enable live data.
          </span>
        </div>
      )}

      <div className="py-14">
        <NLConcierge />
      </div>

      <div className="border-t border-protocol-border bg-white">
        <div className="max-w-3xl mx-auto px-6 py-10 grid grid-cols-3 gap-8">
          {[
            { n: '01', title: 'Describe the experience', body: 'Type what you want in plain English. No dropdowns. No filters.' },
            { n: '02', title: 'We verify the rate live',  body: 'Every result shows the Expedia price alongside ours. You see the commission tax avoided in real time.' },
            { n: '03', title: 'Book direct',              body: 'Payment goes to the hotel. No OTA commission baked in. No surveillance pricing.' },
          ].map(s => (
            <div key={s.n}>
              <p className="font-mono text-[10px] tracking-[0.1em] uppercase text-protocol-teal mb-2">{s.n}</p>
              <p className="font-display text-base font-normal mb-1.5">{s.title}</p>
              <p className="text-[13px] font-light text-protocol-muted leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
