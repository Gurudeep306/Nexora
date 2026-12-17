/*
  HoverPreview — a small preview of a lesson, concept or prerequisite when
  the pointer rests on its link (docs/redesign/03-learn.md §A15): 500 ms to
  open, 150 ms grace to close (the kit's hover card), also on focus. Never on
  touch screens: there the link works on its own. `load` fetches the facts
  the first time the card opens; if it fails the card simply isn't shown.
*/
import { useEffect, useState, type ReactElement } from 'react'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/sc/hover-card'
import { StateGlyph } from './StateGlyph'
import type { LearnState } from './logic'

export interface PreviewFacts {
  title: string
  line?: string
  /** "22 min · 5 checks". */
  facts?: string
  state?: LearnState
}

function canHover(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(hover: hover)').matches
}

export function HoverPreview({ children, load }: { children: ReactElement; load: () => Promise<PreviewFacts> }) {
  const [hover] = useState(canHover)
  const [open, setOpen] = useState(false)
  const [data, setData] = useState<PreviewFacts | null | 'error'>(null)
  useEffect(() => {
    if (!open || data) return
    let live = true
    load().then(
      (d) => live && setData(d),
      () => live && setData('error'),
    )
    return () => {
      live = false
    }
  }, [open, data, load])
  if (!hover) return children
  return (
    <HoverCard open={open && data !== 'error'} onOpenChange={setOpen}>
      <HoverCardTrigger render={children} />
      <HoverCardContent className="lk-preview-card">
        {data && data !== 'error' ? (
          <div className="lk-preview">
            <div className="lk-preview-head">
              <span className="lk-preview-title">{data.title}</span>
              {data.state && data.state !== 'none' && <StateGlyph state={data.state} />}
            </div>
            {data.line && <p className="lk-preview-line">{data.line}</p>}
            {data.facts && <p className="lk-preview-facts t-num">{data.facts}</p>}
          </div>
        ) : (
          <div className="lk-preview" aria-busy="true">
            <span className="lk-sk" style={{ inlineSize: '70%', blockSize: 14 }} />
            <span className="lk-sk" style={{ inlineSize: '45%', blockSize: 12 }} />
          </div>
        )}
      </HoverCardContent>
    </HoverCard>
  )
}
