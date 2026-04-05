// app/not-found.tsx
export default function NotFound() {
  return (
    <div className="min-h-screen bg-protocol-cream flex items-center justify-center">
      <div className="text-center">
        <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-protocol-teal mb-3">404</p>
        <h1 className="font-display text-3xl font-normal text-protocol-ink mb-2">Page not found.</h1>
        <p className="text-sm text-protocol-muted font-light mb-6">This stay doesn't exist or has been removed.</p>
        <a href="/" className="font-mono text-[10px] tracking-[0.1em] uppercase text-protocol-faint hover:text-protocol-ink transition-colors">
          ← Back to search
        </a>
      </div>
    </div>
  )
}
