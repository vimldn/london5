'use client'
// components/commission/CommissionVerifier.tsx

import { useState, useEffect, useRef, useCallback } from 'react'

interface Props {
  propertyId:   string
  propertyName: string
  checkIn:      string
  checkOut:     string
  adults?:      number
  autoVerify?:  boolean
}

type Phase = 'idle' | 'scanning' | 'done' | 'error'

interface RateData {
  protocolRate:  number
  expediaRate:   number | null
  bookingRate:   number | null
  commissionAmt: number | null
  youSave:       number | null
  youSavePct:    number | null
  scrapedAt:     string
  isCached:      boolean
}

export function CommissionVerifier({ propertyId, propertyName, checkIn, checkOut, adults = 2, autoVerify = false }: Props) {
  const [phase, setPhase]   = useState<Phase>('idle')
  const [data,  setData]    = useState<RateData | null>(null)
  const [error, setError]   = useState<string | null>(null)
  const hasFired            = useRef(false)
  const barsRef             = useRef<HTMLDivElement>(null)

  const verify = useCallback(async () => {
    if (phase === 'scanning') return
    setPhase('scanning')
    setError(null)
    setData(null)
    try {
      const res  = await fetch(`/api/rate-verify?propertyId=${propertyId}&checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      // Small stagger delay so the scanning UI feels real even on cache hit
      await new Promise(r => setTimeout(r, 1200))
      setData(json)
      setPhase('done')
    } catch {
      setError('Rate verification failed. Try again.')
      setPhase('error')
    }
  }, [phase, propertyId, checkIn, checkOut, adults])

  useEffect(() => {
    if (autoVerify && !hasFired.current) { hasFired.current = true; verify() }
  }, [autoVerify, verify])

  useEffect(() => {
    if (!data || !barsRef.current) return
    setTimeout(() => {
      barsRef.current?.querySelectorAll<HTMLDivElement>('[data-bar-pct]').forEach(el => {
        el.style.width = el.dataset.barPct + '%'
      })
    }, 80)
  }, [data])

  const isScanning = phase === 'scanning'
  const isDone     = phase === 'done'

  return (
    <div className="w-full space-y-3">
      {/* Scanner */}
      <div className="bg-white border border-protocol-border rounded-sm overflow-hidden">
        <div className="bg-protocol-ink px-4 py-2.5 flex items-center gap-2">
          <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-white/60">Rate Intelligence Scanner</span>
          <span className={`ml-auto w-1.5 h-1.5 rounded-full flex-shrink-0 ${isScanning ? 'bg-protocol-teal animate-pulse' : isDone ? 'bg-green-400' : 'bg-white/20'}`} />
        </div>
        <div className="px-4 py-3 space-y-2">
          {[
            { label: 'Check-in',        val: new Date(checkIn).toLocaleDateString('en-GB', { weekday:'short', day:'numeric', month:'short', year:'numeric' }), cls: '' },
            { label: 'Protocol direct', val: data ? `£${data.protocolRate} / night` : '—', cls: '' },
            null,
            { label: 'Expedia',         val: data?.expediaRate  ? `£${data.expediaRate} / night`  : isScanning ? null : '—', cls: '' },
            { label: 'Booking.com',     val: data?.bookingRate  ? `£${data.bookingRate} / night`  : isScanning ? null : '—', cls: '' },
            null,
            { label: 'Commission tax',  val: data?.commissionAmt ? `£${data.commissionAmt} (25%)` : isScanning ? null : '—', cls: 'text-[#c0392b]' },
            { label: 'You save',        val: data?.youSave && data.youSavePct ? `£${data.youSave} (${data.youSavePct}%)` : isScanning ? null : '—', cls: 'text-protocol-teal' },
          ].map((row, i) =>
            row === null
              ? <div key={i} className="h-px bg-protocol-border" />
              : (
                <div key={i} className="flex items-baseline justify-between gap-3">
                  <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-protocol-muted">{row.label}</span>
                  {row.val === null
                    ? <span className="h-3 w-20 bg-protocol-cream-dark rounded-sm animate-pulse" />
                    : <span className={`font-mono text-[12px] font-medium ${row.cls || 'text-protocol-ink'}`}>{row.val}</span>
                  }
                </div>
              )
          )}
        </div>
      </div>

      <button
        onClick={verify}
        disabled={isScanning}
        className={`w-full font-mono text-[10px] tracking-[0.12em] uppercase py-2.5 rounded-sm border transition-all ${isScanning ? 'bg-protocol-teal text-white border-protocol-teal cursor-wait' : 'bg-white text-protocol-ink border-protocol-border-strong hover:bg-protocol-cream-dark'}`}
      >
        {isScanning ? 'Scanning Expedia, Booking.com, Hotels.com…' : isDone ? 'Re-verify rates' : 'Verify rates now'}
      </button>

      {error && <p className="font-mono text-[11px] text-red-600 tracking-wide">{error}</p>}

      {isDone && data && (
        <div className="space-y-3">
          {/* Metric cards */}
          {data.commissionAmt && data.youSave && (
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white border border-protocol-border border-l-[3px] border-l-[#c0392b] rounded-sm p-4">
                <p className="font-mono text-[9px] tracking-[0.1em] uppercase text-protocol-faint mb-1.5">Expedia commission tax</p>
                <p className="font-display text-2xl font-normal text-[#c0392b]">£{data.commissionAmt}</p>
                <p className="font-mono text-[10px] text-protocol-faint mt-1">25% of their rate</p>
              </div>
              <div className="bg-white border border-protocol-border border-l-[3px] border-l-protocol-teal rounded-sm p-4">
                <p className="font-mono text-[9px] tracking-[0.1em] uppercase text-protocol-faint mb-1.5">Your saving tonight</p>
                <p className="font-display text-2xl font-normal text-protocol-teal">£{data.youSave}</p>
                <p className="font-mono text-[10px] text-protocol-faint mt-1">{data.youSavePct}% less than Expedia</p>
              </div>
            </div>
          )}

          {/* Bar chart */}
          {data.expediaRate && data.commissionAmt && (
            <div ref={barsRef} className="bg-white border border-protocol-border rounded-sm p-4">
              <p className="font-mono text-[9px] tracking-[0.1em] uppercase text-protocol-faint mb-4">Where the money goes · per night</p>
              <div className="space-y-2.5">
                {[
                  { name: 'Protocol', val: data.protocolRate,  pct: Math.round(data.protocolRate  / data.expediaRate * 88), cls: 'bg-protocol-teal' },
                  { name: 'Expedia',  val: data.expediaRate,   pct: 88,                                                    cls: 'bg-protocol-ink'  },
                  { name: 'Commission', val: data.commissionAmt, pct: Math.round(data.commissionAmt / data.expediaRate * 88), cls: 'bg-[#c0392b]'   },
                ].map(b => (
                  <div key={b.name} className="flex items-center gap-3">
                    <span className="font-mono text-[10px] text-protocol-muted w-[72px] text-right shrink-0">{b.name}</span>
                    <div className="flex-1 h-6 bg-protocol-cream-dark rounded-sm overflow-hidden">
                      <div
                        data-bar-pct={b.pct}
                        className={`h-full ${b.cls} rounded-sm flex items-center pl-2 transition-[width] duration-700`}
                        style={{ width: '0%' }}
                      >
                        <span className="font-mono text-[11px] font-medium text-white whitespace-nowrap">£{b.val}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Verified stamp */}
          <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-protocol-teal-light border border-[rgba(29,158,117,0.2)] rounded-sm">
            <svg className="w-4 h-4 shrink-0 text-protocol-teal" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="font-mono text-[10px] tracking-[0.08em] text-protocol-teal-dark">
              {data.isCached ? `Rates from cache · verified recently` : `Rates verified at ${new Date(data.scrapedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} · live`}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
