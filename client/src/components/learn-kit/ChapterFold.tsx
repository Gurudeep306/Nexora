/*
  ChapterFold — a chapter heading that folds its lessons
  (docs/redesign/03-learn.md §A4). The chapter in progress opens by default,
  finished and unstarted ones start folded (Open edX FC-0046); what a member
  opens or folds is remembered per subject (`nx.fold.<subject>`).

    <ChapterFold subject="os" id="ch2" n="2" title="Processes" done={4} total={9}>
      <ol className="lk-index">…IndexRow…</ol>
    </ChapterFold>
*/
import { useId, useState, type ReactNode } from 'react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/sc/collapsible'
import { Icon } from '@/components/icon/Icon'
import { ChevronRight } from '@/components/icon/lucide'
import { cn } from '@/lib/utils'
import { chapterOpenByDefault } from './logic'
import { readFolds, writeFold } from './store'

export interface ChapterFoldProps {
  subject: string
  id: string
  n?: string
  title: string
  done: number
  total: number
  /** The chapter holds the member's current lesson. */
  current?: boolean
  /** No lesson written yet: "Being written". */
  writing?: boolean
  /** A short line under the title ("7 lessons · about 10 h"). */
  facts?: string
  /** Draw a thin bar filled to the share done (chapter cards on the subject page). */
  meter?: boolean
  /**
   * The lesson sidebar's way: the chapter being read always starts open, even if it was
   * folded once, and the others stay folded unless the member opened them.
   */
  follow?: boolean
  children: ReactNode
  className?: string
}

export function ChapterFold({ subject, id, n, title, done, total, current = false, writing = false, facts, meter = false, follow = false, children, className }: ChapterFoldProps) {
  const [open, setOpen] = useState(() => (follow ? current || (readFolds(subject)[id] ?? false) : (readFolds(subject)[id] ?? chapterOpenByDefault(done, total, current))))
  const panel = useId()
  const toggle = (next: boolean) => {
    setOpen(next)
    writeFold(subject, id, next)
  }
  return (
    <Collapsible open={open} onOpenChange={toggle} className={cn('lk-fold', className)} data-writing={writing || undefined}>
      <h3 className="lk-fold-h">
        <CollapsibleTrigger className="lk-fold-trigger" aria-controls={panel}>
          <Icon icon={ChevronRight} size={16} className="lk-fold-chev" />
          {n && (
            <span className="lk-fold-n t-num">
              <span className="sr-only">Chapter </span>
              {n}
            </span>
          )}
          <span className="lk-fold-title">
            {title}
            {facts && <span className="lk-fold-facts t-num">{facts}</span>}
          </span>
          <span className="lk-fold-count t-num">
            {writing ? (
              'Being written'
            ) : (
              <>
                <span aria-hidden>{`${done} / ${total}`}</span>
                <span className="sr-only">{`, ${done} of ${total} done`}</span>
              </>
            )}
          </span>
          {meter && !writing && total > 0 && (
            <span className="lk-fold-meter" aria-hidden="true">
              <span style={{ inlineSize: `${Math.round((done / total) * 100)}%` }} />
            </span>
          )}
        </CollapsibleTrigger>
      </h3>
      <CollapsibleContent id={panel} className="lk-fold-panel">
        {children}
      </CollapsibleContent>
    </Collapsible>
  )
}

/** Three heading skeletons while chapters load. */
export function ChapterFoldSkeleton() {
  return (
    <div aria-hidden className="lk-fold-sk">
      {[0, 1, 2].map((i) => (
        <span key={i} className="lk-sk" style={{ inlineSize: `${60 - i * 10}%`, blockSize: 16 }} />
      ))}
    </div>
  )
}
