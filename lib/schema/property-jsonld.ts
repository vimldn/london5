// lib/schema/property-jsonld.ts
import type { PropertyResult } from '@/app/actions/semantic-search'

interface PropertySchemaInput {
  property:   PropertyResult
  checkIn?:   string
  checkOut?:  string
  baseUrl?:   string
}

export function generatePropertySchema({ property: p, checkIn, checkOut, baseUrl = 'https://londonprotocol.com' }: PropertySchemaInput) {
  const url = `${baseUrl}/stay/${p.slug}`

  const schema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type':    ['LodgingBusiness', 'Hotel'],
    '@id':       url,
    name:        p.name,
    description: p.aeoHeadline ?? p.tagline,
    url,
    address: {
      '@type':         'PostalAddress',
      addressLocality:  fmt(p.borough),
      addressRegion:   'London',
      addressCountry:  'GB',
    },
    offers: [
      {
        '@type':        'Offer',
        name:           'Protocol-Direct Rate',
        price:           p.protocolNightly,
        priceCurrency:  'GBP',
        availability:   'https://schema.org/InStock',
        url,
        validFrom:       checkIn,
        priceValidUntil: checkOut,
        seller: { '@type': 'Organization', name: 'The London Protocol', url: baseUrl },
      },
      ...(p.otaRateCache ? [{
        '@type':        'Offer',
        name:           'OTA Rate (comparison)',
        price:           p.otaRateCache,
        priceCurrency:  'GBP',
        availability:   'https://schema.org/InStock',
        seller:         { '@type': 'Organization', name: 'Online Travel Agency' },
      }] : []),
    ],
  }

  // Salvaged Stay augmentation
  if (p.pastLife) {
    schema['additionalProperty'] = [
      { '@type': 'PropertyValue', name: 'SalvagedStay', value: fmt(p.pastLife) },
      ...(p.retainedFeatures?.length ? [{ '@type': 'PropertyValue', name: 'RetainedFeatures', value: p.retainedFeatures.join(', ') }] : []),
    ]
    schema['containsPlace'] = {
      '@type':      'LandmarksOrHistoricalBuildings',
      name:         `Former ${fmt(p.pastLife)}`,
      description:  `Originally a ${fmt(p.pastLife).toLowerCase()}, converted to boutique hotel with retained architectural features.`,
    }
  }

  // Readaway / amenity tags
  const amenities = []
  if (p.matchedTags?.includes('reading-nook') || p.matchedTags?.includes('analogue-library')) {
    amenities.push({ '@type': 'LocationFeatureSpecification', name: 'Readaway Lounge', value: true })
  }
  if (p.matchedTags?.includes('circadian-lighting')) {
    amenities.push({ '@type': 'LocationFeatureSpecification', name: 'Circadian Lighting System', value: true })
  }
  if (amenities.length) schema['amenityFeature'] = amenities

  return schema
}

export function generateSwapSchema(swap: {
  name: string; slug: string; description: string; contrastThesis: string
  propertyA: { name: string; borough: string; slug: string; nights: number }
  propertyB: { name: string; borough: string; slug: string; nights: number }
  loopRate: number; baseUrl?: string
}) {
  const base = swap.baseUrl ?? 'https://londonprotocol.com'
  return {
    '@context': 'https://schema.org',
    '@type':    'TouristTrip',
    '@id':      `${base}/loop/${swap.slug}`,
    name:        swap.name,
    description: swap.description,
    abstract:    swap.contrastThesis,
    offers: { '@type': 'Offer', price: swap.loopRate, priceCurrency: 'GBP', availability: 'https://schema.org/InStock', url: `${base}/loop/${swap.slug}` },
    itinerary: {
      '@type': 'ItemList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: `Nights 1–${swap.propertyA.nights}: ${swap.propertyA.name}`, item: { '@type': 'LodgingBusiness', name: swap.propertyA.name, url: `${base}/stay/${swap.propertyA.slug}` } },
        { '@type': 'ListItem', position: 2, name: `Nights ${swap.propertyA.nights + 1}–${swap.propertyA.nights + swap.propertyB.nights}: ${swap.propertyB.name}`, item: { '@type': 'LodgingBusiness', name: swap.propertyB.name, url: `${base}/stay/${swap.propertyB.slug}` } },
      ],
    },
  }
}

function fmt(s: string) { return (s ?? '').split('_').map(w => w[0]?.toUpperCase() + w.slice(1)).join(' ') }
