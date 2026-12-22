/* Home's loading picture: the header, the four stat cards, Continue beside Today, and the tiles, at their real sizes. */
import { PageWait } from '@/components/page/Loading'
import { PageHeaderSkeleton } from '@/components/page/PageHeader'
import { Skeleton } from '@/components/sc/skeleton'
import './home.css'

export function HomeSkeleton() {
  return (
    <div role="status" aria-label="Loading your home" aria-busy="true" className="tpl tpl-index home">
      <PageWait label="Loading your home" />
      <PageHeaderSkeleton />
      <div className="tpl-body">
        <div className="home-stats-row">
          <div className="pm-grid" data-cols="4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="home-sk-stat" />
            ))}
          </div>
        </div>
        <div className="home-lead">
          <Skeleton className="home-continue-sk" />
          <div className="home-sk-rows">
            {[0, 1].map((i) => (
              <Skeleton key={i} className="home-sk-row" />
            ))}
          </div>
        </div>
        <div className="pm-grid home-launch" data-cols="4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <Skeleton key={i} className="home-sk-tile" />
          ))}
        </div>
      </div>
    </div>
  )
}
