import type { Fragrance } from '@/content/types'
import { NotchedProjectCard } from '@/components/ui/notched-project-card'
import { FragranceCover } from './FragranceCover'

export function FragranceCard({ f, badge }: { f: Fragrance; badge?: string }) {
  return (
    <NotchedProjectCard
      to={`/aromaty/${f.slug}`}
      title={`${f.brand} ${f.name}`}
      description={f.tagline}
      cover={<FragranceCover f={f} />}
      badge={badge ?? f.family}
      tags={f.mood}
    />
  )
}
