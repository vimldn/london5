// app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default:  'The London Protocol — Zero-Commission Boutique Stays',
    template: '%s | The London Protocol',
  },
  description: 'Discover London\'s finest salvaged stays. Book direct. No Expedia. No commission.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL ?? 'https://londonprotocol.com'),
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-protocol-cream text-protocol-ink antialiased">
        {children}
      </body>
    </html>
  )
}
