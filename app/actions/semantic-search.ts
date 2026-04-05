'use server'
// app/actions/semantic-search.ts
// Full implementation in london-protocol-v2.zip
// Types exported here so other files can import PropertyResult

import { createClient } from '@supabase/supabase-js'
import OpenAI           from 'openai'
import { z }            from 'zod'

export interface ParsedIntent {
  borough:     string | null
  vibes:       string[]
  pastLife:    string | null
  tags:        string[]
  nights:      number | null
  priceMax:    number | null
  rawQuery:    string
  enrichedFor: string
}

export interface PropertyResult {
  id:                string
  slug:              string
  name:              string
  tagline:           string | null
  borough:           string
  protocolNightly:   number
  otaRateCache:      number | null
  commissionSaved:   number | null
  commissionTaxPct:  number
  vibeScore:         number | null
  primaryVibe:       string | null
  pastLife:          string | null
  retainedFeatures:  string[]
  salvagedStayScore: number | null
  matchedTags:       string[]
  similarity:        number
  aeoHeadline:       string | null
  schemaType:        string
}

export interface SearchResponse {
  results:      PropertyResult[]
  parsedIntent: ParsedIntent
  totalFound:   number
  queryId:      string
}

const SearchInputSchema = z.object({
  query:  z.string().min(3).max(500),
  limit:  z.number().min(1).max(20).default(8),
})

export async function semanticSearch(input: z.infer<typeof SearchInputSchema>): Promise<SearchResponse> {
  const { query, limit } = SearchInputSchema.parse(input)
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  const openai   = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! })

  // 1. Parse intent
  const intentRes = await openai.chat.completions.create({
    model: 'gpt-4o-mini', temperature: 0,
    messages: [
      { role: 'system', content: 'Extract travel intent. Return JSON: { borough, vibes, pastLife, tags, nights, priceMax, enrichedFor }' },
      { role: 'user',   content: query },
    ],
    response_format: { type: 'json_object' },
  })
  const intent = JSON.parse(intentRes.choices[0].message.content ?? '{}')

  // 2. Embed enriched query
  const embRes = await openai.embeddings.create({ model: 'text-embedding-3-small', input: intent.enrichedFor ?? query })
  const embedding = embRes.data[0].embedding

  // 3. Vector search
  const { data: results } = await supabase.rpc('match_properties_semantic', {
    query_embedding:  embedding,
    match_threshold:  0.30,
    match_count:      limit,
    filter_borough:   intent.borough ?? null,
    filter_past_life: intent.pastLife ?? null,
    filter_price_max: intent.priceMax ?? null,
  })

  const { data: logRow } = await supabase
    .from('search_queries')
    .insert({ raw_query: query, parsed_intent: intent, result_ids: (results ?? []).map((r: any) => r.id) })
    .select('id').single()

  return {
    results:      (results ?? []).map((r: any): PropertyResult => ({
      id: r.id, slug: r.slug, name: r.name, tagline: r.tagline, borough: r.borough,
      protocolNightly: r.protocol_nightly, otaRateCache: r.ota_rate_cache, commissionSaved: null,
      commissionTaxPct: r.commission_tax_pct, vibeScore: null, primaryVibe: null,
      pastLife: null, retainedFeatures: [], salvagedStayScore: null, matchedTags: [],
      similarity: r.similarity, aeoHeadline: r.aeo_headline, schemaType: r.schema_type,
    })),
    parsedIntent: { borough: intent.borough ?? null, vibes: intent.vibes ?? [], pastLife: intent.pastLife ?? null, tags: intent.tags ?? [], nights: intent.nights ?? null, priceMax: intent.priceMax ?? null, rawQuery: query, enrichedFor: intent.enrichedFor ?? query },
    totalFound:   (results ?? []).length,
    queryId:      logRow?.id ?? '',
  }
}

export async function trackPropertyClick(queryId: string, propertyId: string): Promise<void> {
  if (!queryId || !propertyId) return
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  await supabase.from('search_queries').update({ clicked_id: propertyId }).eq('id', queryId)
}
