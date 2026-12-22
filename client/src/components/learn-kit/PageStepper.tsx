/*
  PageStepper — move between the pages of one lesson
  (docs/redesign/03-learn.md §A6):  ‹  3 / 24  ›
  The middle button opens a list of the pages. `,` and `.` move a page (the
  reader registers those keys; this part only draws and links). On the last
  page › becomes "Finish ›" and scrolls to the end block.
*/
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/sc/popover'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/sc/tooltip'
import { Icon } from '@/components/icon/Icon'
import { ChevronLeft, ChevronRight } from '@/components/icon/lucide'
import { cn } from '@/lib/utils'
import { pageStep } from './logic'

export interface StepperPage {
  title: string
  to: string
}

export interface PageStepperProps {
  /** 1-based. */
  page: number
  pages: StepperPage[]
  /** Scroll to the end block (the last page's "Finish"). */
  onFinish?: () => void
  className?: string
}

export function PageStepper({ page, pages, onFinish, className }: PageStepperProps) {
  const [open, setOpen] = useState(false)
  const of = pages.length
  const s = pageStep(page, of)
  const prev = s.prev ? pages[s.prev - 1] : null
  const next = s.next ? pages[s.next - 1] : null
  return (
    <nav aria-label="Pages in this lesson" className={cn('lk-stepper', className)}>
      {prev ? (
        <Button nativeButton={false} variant="ghost" size="icon-sm" aria-label={`Previous page: ${prev.title}`} render={<Link to={prev.to} />}>
          <Icon icon={ChevronLeft} size={16} />
        </Button>
      ) : (
        <Tooltip>
          <TooltipTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Previous page" disabled />}>
            <Icon icon={ChevronLeft} size={16} />
          </TooltipTrigger>
          <TooltipContent>First page</TooltipContent>
        </Tooltip>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="ghost" size="sm" className="t-num" />}>
          <span className="sr-only">Page </span>
          {page}
          <span aria-hidden> / </span>
          <span className="sr-only"> of </span>
          {of}
          <span className="sr-only">, choose a page</span>
        </PopoverTrigger>
        <PopoverContent className="lk-stepper-pop" align="center">
          <ol className="lk-stepper-list" aria-label="Pages">
            {pages.map((p, i) => (
              <li key={p.to}>
                <Link to={p.to} className="lk-stepper-item" data-current={i + 1 === page || undefined} aria-current={i + 1 === page ? 'page' : undefined} onClick={() => setOpen(false)}>
                  <span className="lk-row-n t-num">{i + 1}</span>
                  <span>{p.title}</span>
                </Link>
              </li>
            ))}
          </ol>
        </PopoverContent>
      </Popover>
      {next ? (
        <Button nativeButton={false} variant="ghost" size="icon-sm" aria-label={`Next page: ${next.title}`} render={<Link to={next.to} />}>
          <Icon icon={ChevronRight} size={16} />
        </Button>
      ) : (
        <Button variant="ghost" size="sm" onClick={onFinish}>
          Finish ›
        </Button>
      )}
    </nav>
  )
}
