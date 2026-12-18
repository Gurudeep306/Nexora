/* Home's loading picture (03 §B1): the header line, the Continue card at its exact height and three rows. */
import { PageHeaderSkeleton } from '@/components/page/PageHeader'
import { Skeleton } from '@/components/sc/skeleton'
import './home.css'

export function HomeSkeleton() {
  return (
    <div role="status" aria-label="Loading your home" aria-busy="true" className="tpl tpl-index home">
      <PageHeaderSkeleton />
      <Skeleton className="home-continue-sk" />
      <div className="home-sk-rows">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="home-sk-row" />
        ))}
      </div>
    </div>
  )
}
