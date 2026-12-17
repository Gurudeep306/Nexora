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
  children: ReactNode
  className?: string
}

export function ChapterFold({ subject, id, n, title, done, total, current = false, writing = false, children, className }: ChapterFoldProps) {
  const [open, setOpen] = useState(() => readFolds(subject)[id] ?? chapterOpenByDefault(done, total, current))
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
          <span className="lk-fold-title">{title}</span>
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
