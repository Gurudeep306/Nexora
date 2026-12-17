/*
  IndexRow — one row in any contents list: number, title, one line, facts,
  state (docs/redesign/03-learn.md §A1). Lists are rows with hairlines between
  them, never cards. The whole row is one link whose name is the title.

    <ol className="lk-index"><IndexRow n="1.4" title="Process states" to="/courses/os/process-states"
      line="One process, five states." facts="22 min · 5 checks" state="part" /></ol>

  Resting the pointer (or focus) on a row for 200 ms calls `onIntent`, so a
  page can prefetch the route and its first API call. `preview` adds a hover
  card after 500 ms (never on touch). Right click or a long press opens Open,
  Open in new tab, Copy link and, when `onSave` is given, Save.
*/
import { useId, useRef, type ReactElement, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from '@/components/sc/context-menu'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/sc/hover-card'
import { StateGlyph } from './StateGlyph'
import type { LearnState } from './logic'

export interface IndexRowProps {
  /** "1.4", "12" — shown in tabular figures. */
  n?: string
  title: ReactNode
  to?: string
  /** One line under the title (at most two lines are shown). */
  line?: ReactNode
  /** Right-hand facts: "22 min · 5 checks". */
  facts?: ReactNode
  state?: LearnState
  /** The fact behind the state glyph ("4 of 9 pages read"). */
  stateFact?: string
  /** "Not written yet": no link, quiet text. */
  muted?: boolean
  /** A 16px quiet glyph before the title (Explore rows). */
  glyph?: ReactNode
  /** Hover card content, shown after 500 ms of rest on pointer devices. */
  preview?: () => ReactNode
  /** Called after 200 ms of pointer rest or on focus: prefetch the route and its data here. */
  onIntent?: () => void
  /** Adds "Save" to the row's context menu. */
  onSave?: () => void
  /** `book` sets the title in the reading face (subject pages). */
  variant?: 'ui' | 'book'
  /** Rows that are buttons (open the mic, the AI panel) instead of links. */
  onSelect?: () => void
  className?: string
  /** The row's anchor id ("#t-<topic>" links land on it). */
  id?: string
}

const INTENT_MS = 200

export function IndexRow({
  n,
  title,
  to,
  line,
  facts,
  state = 'none',
  stateFact,
  muted = false,
  glyph,
  preview,
  onIntent,
  onSave,
  variant = 'ui',
  onSelect,
  className,
  id,
}: IndexRowProps) {
  const factsId = useId()
  const navigate = useNavigate()
  const timer = useRef<number | undefined>(undefined)
  const fired = useRef(false)
  const intent = () => {
    if (!onIntent || fired.current) return
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      fired.current = true
      onIntent()
    }, INTENT_MS)
  }
  const cancel = () => window.clearTimeout(timer.current)

  const body = (
    <>
      {n !== undefined && <span className="lk-row-n t-num" aria-hidden>{n}</span>}
      {glyph && <span className="lk-row-glyph" aria-hidden>{glyph}</span>}
      <span className="lk-row-main">
        <span className="lk-row-title">{title}</span>
        {line && <span className="lk-row-line">{line}</span>}
      </span>
      {facts != null && (
        <span className="lk-row-facts t-num" id={factsId}>
          {facts}
        </span>
      )}
      {state !== 'none' || stateFact ? <StateGlyph state={state} fact={stateFact} className="lk-row-state" /> : <span className="lk-row-state" aria-hidden />}
    </>
  )

  const shared = {
    className: 'lk-row-link',
    'data-lk-row-link': '',
    'aria-describedby': facts != null ? factsId : undefined,
    onPointerEnter: intent,
    onPointerLeave: cancel,
    onFocus: intent,
    onBlur: cancel,
  }

  let target: ReactNode
  if (muted || (!to && !onSelect)) {
    target = <div className="lk-row-link" data-muted="">{body}</div>
  } else if (onSelect) {
    target = (
      <button type="button" {...shared} onClick={onSelect}>
        {body}
      </button>
    )
  } else {
    target = (
      <Link to={to!} {...shared}>
        {body}
      </Link>
    )
  }

  if (preview && to && !muted) {
    target = (
      <HoverCard>
        <HoverCardTrigger render={target as ReactElement} />
        <HoverCardContent className="lk-preview-card">{preview()}</HoverCardContent>
      </HoverCard>
    )
  }

  if (to && !muted) {
    const href = () => new URL(to, window.location.origin).href
    target = (
      <ContextMenu>
        <ContextMenuTrigger className="lk-row-menu-zone">{target}</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onClick={() => navigate(to)}>Open</ContextMenuItem>
          <ContextMenuItem onClick={() => window.open(href(), '_blank', 'noopener')}>Open in new tab</ContextMenuItem>
          <ContextMenuItem onClick={() => void navigator.clipboard?.writeText(href())}>Copy link</ContextMenuItem>
          {onSave && (
            <>
              <ContextMenuSeparator />
              <ContextMenuItem onClick={onSave}>Save</ContextMenuItem>
            </>
          )}
        </ContextMenuContent>
      </ContextMenu>
    )
  }

  return (
    <li id={id} className={cn('lk-row', className)} data-state={state} data-muted={muted || undefined} data-variant={variant}>
      {target}
    </li>
  )
}

/** A row's loading shape: number block, title bar 60%, line bar 40% (A1 states). */
export function IndexRowSkeleton() {
  return (
    <li className="lk-row" aria-hidden data-skeleton="">
      <div className="lk-row-link">
        <span className="lk-row-n"><span className="lk-sk" style={{ inlineSize: 16, blockSize: 12 }} /></span>
        <span className="lk-row-main">
          <span className="lk-sk" style={{ inlineSize: '60%', blockSize: 14 }} />
          <span className="lk-sk" style={{ inlineSize: '40%', blockSize: 12 }} />
        </span>
      </div>
    </li>
  )
}
