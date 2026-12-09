/*
  Every state a screen can be in (P28: empty, loading, error, blocked, long
  labels), plus the two the plan names for phones: a lesson's one-time
  download and data saver (UX.md §7).
*/
import { Ban, CircleAlert, Download, Hourglass, Inbox, RotateCw } from 'lucide-react'
import { Button } from '@/components/sc/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/sc/empty'
import { Skeleton } from '@/components/sc/skeleton'
import { StateIcon } from './ModuleScreen'

function State({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <section className="ep-box grid content-start gap-3" aria-label={name}>
      <p className="ep-kicker">{name}</p>
      {children}
    </section>
  )
}

export function StatesScreen() {
  return (
    <div className="grid gap-6">
      <header className="grid gap-2">
        <p className="ep-kicker">States</p>
        <h2 className="ep-title">Every state, drawn once</h2>
        <p className="ep-lead">What each screen shows when there is nothing yet, while it loads, when something fails, and when the network says no.</p>
      </header>
      <div className="ep-states">
        <State name="Empty">
          <Empty className="p-4">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Inbox />
              </EmptyMedia>
              <EmptyTitle>No drills due</EmptyTitle>
              <EmptyDescription>Finish a lesson and its drills will come back here when they are due.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        </State>

        <State name="Loading">
          <div className="grid gap-3" role="status" aria-busy="true" aria-label="Loading lessons">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="size-7 rounded-full" />
                <div className="grid flex-1 gap-1.5">
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </State>

        <State name="Error">
          <p className="flex items-start gap-2 text-[15px] text-text-primary">
            <CircleAlert className="mt-0.5 size-5 shrink-0 text-state-error" aria-hidden="true" />
            The lab could not start. Your progress is saved.
          </p>
          <Button variant="secondary" className="ep-touch w-fit">
            <RotateCw data-icon="inline-start" />
            Try again
          </Button>
        </State>

        <State name="Blocked and waiting (on the stage)">
          <div className="flex flex-wrap gap-2">
            <span className="ep-blocked">
              <Ban className="size-4" aria-hidden="true" />
              Blocked: CORS
            </span>
            <span className="ep-waiting">
              <Hourglass className="size-4" aria-hidden="true" />
              Waiting for the server
            </span>
          </div>
          <p className="text-[13px] text-text-muted">Every state has an icon and a word, never colour alone.</p>
        </State>

        <State name="Long labels">
          <ol className="ep-rows">
            <li>
              <div className="ep-row">
                <StateIcon state="new" />
                <span className="min-w-0">
                  <span className="ep-row-q block">
                    <span className="ep-row-id mr-2">02-07</span>
                    Why does the browser block my request to another site, even though the same request works perfectly from curl?
                  </span>
                  <span className="ep-row-sub block break-words">Interview: CORS, preflight, simple vs non-simple requests, Access-Control-Allow-Credentials</span>
                </span>
                <span />
              </div>
            </li>
          </ol>
        </State>

        <State name="Phone: download and data saver">
          <p className="flex items-center gap-2 text-[14px] text-text-secondary">
            <Download className="size-4 shrink-0" aria-hidden="true" />
            This lesson downloads 3.5 MB once.
          </p>
          <p className="ep-sample">Sample size; the real lab measures it.</p>
          <p className="text-[14px] leading-relaxed text-text-secondary">With the browser's data saver on, the lab waits for a tap.</p>
          <Button variant="secondary" className="ep-touch w-fit">
            <Download data-icon="inline-start" />
            Load the lab (3.5 MB)
          </Button>
        </State>
      </div>
    </div>
  )
}
