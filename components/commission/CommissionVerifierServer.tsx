// components/commission/CommissionVerifierServer.tsx
import { createClient } from '@supabase/supabase-js'
import { CommissionVerifier } from './CommissionVerifier'

interface Props {
  propertyId:   string
  propertyName: string
  checkIn:      string
  checkOut:     string
  adults?:      number
}

export async function CommissionVerifierServer({ propertyId, propertyName, checkIn, checkOut, adults = 2 }: Props) {
  let isStale = true

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY
      )
      const { data: cached } = await supabase
        .from('latest_rate_intelligence')
        .select('protocol_rate, expedia_rate, commission_saved, scraped_at')
        .eq('property_id', propertyId)
        .single()
      const cacheAgeMins = cached?.scraped_at
        ? Math.floor((Date.now() - new Date(cached.scraped_at).getTime()) / 60000)
        : null
      isStale = !cached || (cacheAgeMins !== null && cacheAgeMins > 240)
    } catch { /* no data yet */ }
  }

  return (
    <CommissionVerifier
      propertyId={propertyId}
      propertyName={propertyName}
      checkIn={checkIn}
      checkOut={checkOut}
      adults={adults}
      autoVerify={isStale}
    />
  )
}
