/*
  ReadingLine — one line that says where you are in a course, plus its one
  primary (docs/redesign/03-learn.md §A3).

    12 of 36 lessons · next: Process states · 22 min         [ Continue ]   ⋯

  Under the words, a 1.5px ink rule filled to the share done (max 320px). On a
  phone, once the inline button scrolls off, a sticky "Continue" bar sits above
  the tab bar (an IntersectionObserver watches the inline button).
*/
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Icon } from '@/components/icon/Icon'
import { Ellipsis } from '@/components/icon/lucide'
import { cn } from '@/lib/utils'
import { readingLine, type CourseProgress } from './logic'

export interface ReadingLineMore {
  label: string
  onSelect: () => void
}

export interface ReadingLineProps extends CourseProgress {
  /** Where Continue (or Start) goes: the exact place, anchor and all. */
  to?: string
  /** Shown instead of the computed line after "All n lessons done" (for example a review link). */
  finishedExtra?: ReactNode
  /** The ⋯ menu's rows (Search questions, Past GATE questions, Share, Show map). */
  more?: ReadingLineMore[]
  /** Signed out: the line is hidden and the button says Start. */
  signedOut?: boolean
  loading?: boolean
  /** The sticky bar's label ("Continue · Process states"). Off when false. */
  sticky?: boolean
  className?: string
}

export function ReadingLine({ to, finishedExtra, more, signedOut = false, loading = false, sticky = true, className, ...p }: ReadingLineProps) {
  const navigate = useNavigate()
  const inline = useRef<HTMLDivElement>(null)
  const [off, setOff] = useState(false)
  const line = readingLine(p)
  const action = signedOut ? 'Start' : line.action
  const share = p.total > 0 ? Math.min(1, Math.max(0, p.done / p.total)) : 0

  useEffect(() => {
    const el = inline.current
    if (!sticky || !el || !action || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setOff(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 })
    io.observe(el)
    return () => io.disconnect()
  }, [sticky, action])

  if (loading) {
    return (
      <div className={cn('lk-rl', className)} aria-busy="true">
        <span className="lk-sk" style={{ inlineSize: '50%', blockSize: 14 }} />
      </div>
    )
  }

  const go = () => to && navigate(to)
  const name = action === 'Continue' && p.next ? `Continue ${p.next}` : action ?? undefined

  return (
    <div className={cn('lk-rl', className)} data-finished={line.finished || undefined}>
      <div className="lk-rl-row">
        {!signedOut && (
          <p className="lk-rl-text t-num">
            {line.finished ? (
              <>
                {line.text}
                {finishedExtra && <> · {finishedExtra}</>}
              </>
            ) : (
              line.text
            )}
          </p>
        )}
        <div className="lk-rl-actions" ref={inline}>
          {action && (
            <Button variant="primary" onClick={go} disabled={!to} aria-label={name}>
              {action}
            </Button>
          )}
          {more && more.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="More" />}>
                <Icon icon={Ellipsis} size={16} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {more.map((m) => (
                  <DropdownMenuItem key={m.label} onClick={m.onSelect}>
                    {m.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
      {!signedOut && p.total > 0 && (
        <span className="lk-rl-rule" aria-hidden>
          <span className="lk-rl-fill" style={{ inlineSize: `${share * 100}%` }} />
        </span>
      )}
      {sticky && action && off && (
        <div className="lk-rl-sticky" role="region" aria-label={action}>
          <span className="lk-rl-sticky-text">{p.next && action === 'Continue' ? `Continue · ${p.next}` : action}</span>
          <Button variant="primary" onClick={go} disabled={!to} aria-label={name}>
            {action}
          </Button>
        </div>
      )}
    </div>
  )
}
