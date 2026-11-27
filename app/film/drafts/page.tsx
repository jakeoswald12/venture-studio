import type { Metadata } from 'next'
import { Container, PageIntro } from '@/components/site/Section'
import { Screenplay } from '@/components/film/Screenplay'
import { BEATS, VERSIONS } from '@/lib/data/film'

export const metadata: Metadata = {
  title: 'Film drafts',
  description: 'Working screenplay for the West Ventures film.',
  robots: { index: false, follow: false },
}

export default function FilmPage() {
  return (
    <main>
      <PageIntro label="Earlier drafts · not linked from the site" title="Film drafts">
        Every spoken line is a real quote, in the order it was first said or written. Lines with a surviving recording use the
        real voice; the rest are ElevenLabs readings until replaced.
      </PageIntro>
      <Container className="pb-32">
        <Screenplay versions={VERSIONS} beats={BEATS} />
      </Container>
    </main>
  )
}
