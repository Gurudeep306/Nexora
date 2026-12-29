/*
  A subject's own map: every chapter as a box (number, title, lessons done) on
  its real prerequisite links. Finished chapters have a filled number, one under
  way a ring; never locked. The whole map is always on screen, on a phone too:
  it takes the room left under the tabs, and a long course folds into rows
  (chapterMap.ts) instead of scrolling.
*/
import { useLayoutEffect, useMemo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { progressOf, useNotesProgress } from '@/gate/notes/progress'
import { BADGE, BADGE_GAP, LINE_GAP, META_LH, TITLE_LH, layoutChapterMap } from './chapterMap'
import { useCourseProgress, useCourseTree, type TreeChapter, type TreeSubject } from './tree'
import './courses.css'

const pct = (n: number) => `${Math.round(n * 100)}%`

function written(href: string): [string, string] | null {
  const m = /^\/courses\/(?!dsa\/)([^/]+)\/(?!skill(?:\/|$))([^/?#]+)/.exec(href)
  return m ? [m[1], m[2]] : null
}

/** Never plan for less height than this (a phone held sideways). */
const LEAST = 260

type Room = { w: number; h: number; scale: number; font: string }

/** The room for the map: the page's width, and the window's height left under what is above it. */
function useRoom(el: HTMLElement | null): Room | null {
  const [room, setRoom] = useState<Room | null>(null)
  useLayoutEffect(() => {
    if (!el) return
    const read = () => {
      const box = el.getBoundingClientRect()
      if (!box.width) return
      let below = 0
      for (let p = el.parentElement; p; p = p.parentElement) below += parseFloat(getComputedStyle(p).paddingBottom) || 0
      const next: Room = {
        w: Math.floor(box.width),
        h: Math.max(LEAST, Math.floor(window.innerHeight - (box.top + window.scrollY) - below)),
        scale: (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16,
        font: getComputedStyle(el).fontFamily,
      }
      setRoom((r) => (r && r.w === next.w && r.h === next.h && r.scale === next.scale && r.font === next.font ? r : next))
    }
    read()
    // The width, and anything above the map that grows or shrinks (the reading line loading).
    const seen = new ResizeObserver(read)
    seen.observe(el)
    const page = el.closest('.tpl')
    if (page) for (const part of page.querySelectorAll(':scope > *')) seen.observe(part)
    window.addEventListener('resize', read)
    let live = true
    void document.fonts?.ready.then(() => live && setRoom((r) => (r ? { ...r } : r))) // measure again in the real font
    return () => {
      live = false
      seen.disconnect()
      window.removeEventListener('resize', read)
    }
  }, [el])
  return room
}

let pen: CanvasRenderingContext2D | null = null
function measurer(font: string) {
  pen ??= document.createElement('canvas').getContext('2d')
  return (text: string, px: number) => {
    if (!pen) return text.length * px * 0.58
    pen.font = `600 ${px}px ${font}`
    return pen.measureText(text).width
  }
}

export function SubjectWeb({ subjectId }: { subjectId: string }) {
  const tree = useCourseTree()
  const progress = useCourseProgress(tree.data ?? null)
  const notes = useNotesProgress()
  const s: TreeSubject | undefined = tree.data?.subjects.find((x) => x.id === subjectId)
  const [el, setEl] = useState<HTMLElement | null>(null)
  const room = useRoom(el)
  const layout = useMemo(
    () => (s && room ? layoutChapterMap(s.chapters, s.links, { w: room.w, h: room.h, scale: room.scale, measure: measurer(room.font) }) : null),
    [s, room],
  )

  if (!s || s.chapters.length < 2) return null
  const p = progress[s.id]?.chapters ?? {}
  const tone = s.color || 'var(--color-accent-brand)'
  // Where a chapter opens: its first lesson not finished, else its first.
  const openAt = (c: TreeChapter) => {
    const next = c.lessons.find((l) => {
      const k = written(l.href)
      return !k || !progressOf(notes, k[0], k[1]).completed
    })
    return (next ?? c.lessons[0])?.href ?? `/courses/${s.id}`
  }
  const lessonsDone = (c: TreeChapter) =>
    c.lessons.filter((l) => {
      const k = written(l.href)
      return k ? progressOf(notes, k[0], k[1]).completed : false
    }).length

  const at = new Map(layout?.boxes.map((b) => [b.id, b]))

  return (
    <section
      ref={setEl}
      className="sw"
      aria-label={`${s.name}: chapters and what each needs first`}
      style={{ ['--cm-tone' as string]: tone }}
    >
      {layout && (
        <div
          className="sw-plane"
          data-compact={layout.compact || undefined}
          style={
            {
              width: layout.w,
              height: layout.h,
              '--sw-title': `${layout.title}px`,
              '--sw-title-lh': TITLE_LH,
              '--sw-meta': `${layout.meta}px`,
              '--sw-meta-lh': META_LH,
              '--sw-badge': `${layout.meta * BADGE}px`,
              '--sw-pad': `${layout.padY}px ${layout.padX}px`,
              '--sw-gap': `${LINE_GAP}px`,
              '--sw-badge-gap': `${BADGE_GAP}px`,
            } as CSSProperties
          }
        >
          <svg className="sw-links" viewBox={`0 0 ${layout.w} ${layout.h}`} aria-hidden="true">
            <defs>
              <marker id={`sw-dart-${s.id}`} viewBox="0 0 12 12" refX="6" refY="6" markerWidth="8" markerHeight="8" orient="auto">
                <path d="M1 1.5 L11 6 L1 10.5 L4 6 Z" fill="context-stroke" />
              </marker>
            </defs>
            {layout.links.map((l) => (
              <path key={`${l.from}>${l.to}`} d={l.d} className={(p[l.from] ?? 0) >= 1 ? 'sw-link is-lit' : 'sw-link'} markerEnd={`url(#sw-dart-${s.id})`} />
            ))}
          </svg>
          {s.chapters.map((c, i) => {
            const b = at.get(c.id)
            if (!b) return null
            const cp = p[c.id] ?? 0
            const state = cp >= 1 ? 'done' : cp > 0 ? 'going' : 'new'
            const has = c.written && c.lessons.length > 0
            const count = has ? `${lessonsDone(c)} of ${c.lessons.length} lessons` : `${c.lessons.length} topics`
            return (
              <Link key={c.id} to={openAt(c)} className="sw-chapter ui-solid" data-state={state} style={{ left: b.x, top: b.y, width: b.w, height: b.h }}>
                <span className="sw-top" aria-hidden="true">
                  {!layout.tight && <span className="sw-n">{i + 1}</span>}
                  {!layout.compact && <span className="sw-meta">{layout.short && has ? `${lessonsDone(c)} of ${c.lessons.length}` : count}</span>}
                  {layout.compact && <span className="sw-title">{c.title}</span>}
                </span>
                {!layout.compact && (
                  <span className="sw-title" aria-hidden="true">
                    {c.title}
                  </span>
                )}
                <span className="sr-only">
                  Chapter {i + 1}: {c.title}, {count}
                </span>
                <span className="sr-only">{state === 'done' ? ', finished' : state === 'going' ? `, ${pct(cp)} done` : ', not started'}</span>
                <span className="sw-bar" aria-hidden="true">
                  <span style={{ width: pct(cp) }} />
                </span>
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}
