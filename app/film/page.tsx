import type { Metadata } from 'next'
import { QuoteBoard } from '@/components/film/QuoteBoard'
import { QUOTES } from '@/lib/data/quote-board'

export const metadata: Metadata = {
  title: 'Film · quote board',
  description: 'Arrange and trim quotes into the West Ventures film script.',
  robots: { index: false, follow: false },
}

export default function FilmPage() {
  return (
    <main className="pt-[calc(88px+env(safe-area-inset-top))]">
      <QuoteBoard quotes={QUOTES} />
    </main>
  )
}
