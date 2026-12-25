import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { Popover, PopoverContent, PopoverTrigger, useToast } from '@/components/ui'
import { Button } from '@/components/sc/button'
import { Icon } from '@/components/icon/Icon'
import { useSite } from '@/context/SiteContext'
import { openAssistantEvent } from '@/context/AgentContext'
import { cn } from '@/lib/utils'
import { HIGHLIGHT_COLORS, useLessonHighlights, type Highlight as Mark, type HighlightColor, type HighlightPlace } from '@/gate/notes/highlights'
import { describe, locate, wholeWords } from './anchor'
import { SKIP, buildIndex, buildOldIndex, rangeToSpan, spanToRange, type TextIndex } from './textIndex'
import './highlights.css'

/*
  Highlights and margin notes: in every course's lessons, and (PageHighlights)
  on every other page.

  Select text and a small toolbar offers four colours, a note, copy and Ask AI.
  Tap a highlight to change its colour, write a note or remove it. The list
  button in the lesson header shows them all and jumps to each.

  Highlights are painted with the browser's Custom Highlight API, so the
  lesson's own markup is never changed (React keeps owning it). Each one is
  saved as its quote plus a little text on each side and found again on every
  visit (./anchor.ts). `target` is the element that holds the lesson's text
  itself. Drawings, live editors and controls are not part of that text
  (./textIndex.ts); selecting there still offers Copy and Ask AI.
*/

const EDITABLE = 'input, textarea, select, .monaco-editor, [contenteditable="true"]'
const supportsPaint = typeof CSS !== 'undefined' && 'highlights' in CSS && typeof Highlight !== 'undefined'

function caretOffset(x: number, y: number, idx: TextIndex): number | null {
  const doc = document as Document & { caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null }
  let node: Node | null = null
  let offset = 0
  if (doc.caretPositionFromPoint) {
    const p = doc.caretPositionFromPoint(x, y)
    if (p) ({ offsetNode: node, offset } = p)
  } else if (document.caretRangeFromPoint) {
    const r = document.caretRangeFromPoint(x, y)
    if (r) {
      node = r.startContainer
      offset = r.startOffset
    }
  }
  if (!node) return null
  const hit = idx.nodes.find((n) => n.node === node)
  return hit ? hit.start + offset : null
}

type Located = { h: Mark; start: number; end: number; range: Range | null }
/** `start` is -1 for text that can't be highlighted (inside a drawing): only Copy and Ask AI then. */
type Pick = { idx: TextIndex; from: Element; start: number; end: number; text: string; x: number; y: number; below: boolean; block: string }
type Editing = { id: string; x: number; y: number }

/** The longest passage one highlight keeps (the server cuts at the same length). */
const QUOTE_MAX = 4000

/** How many lessons on screen have their own highlighter; the page-wide one (PageHighlights) steps aside for them. */
let readers = 0
const watching = new Set<() => void>()
const count = (d: number) => {
  readers += d
  watching.forEach((f) => f())
}
export const useLessonOnScreen = () =>
  useSyncExternalStore(
    (f) => {
      watching.add(f)
      return () => watching.delete(f)
    },
    () => readers > 0,
    () => false,
  )

interface Props {
  target: RefObject<HTMLElement | null>
  subject: string
  lesson: string
  enabled: boolean
  /** The names and address, for anything but the written notes (the server knows those). Called with the element the selection starts in. */
  place?: (at: Element | null) => HighlightPlace
  /** Any page that isn't a lesson: no list button, and what is on the page may change under one address. */
  page?: boolean
}

export function LessonHighlights({ target, subject, lesson, enabled, place, page = false }: Props) {
  const toast = useToast()
  const { featureOn } = useSite()
  const aiOn = featureOn('ai_tutor')
  const { hash } = useLocation()
  const { list, create, update, remove } = useLessonHighlights(subject, lesson, enabled)
  const [version, setVersion] = useState(0) // bumps when the lesson's text changes
  const [pick, setPick] = useState<Pick | null>(null)
  const [editing, setEditing] = useState<Editing | null>(null)
  const [listOpen, setListOpen] = useState(false)
  const prose = useCallback(() => target.current, [target])

  useEffect(() => {
    if (!enabled || page) return
    count(1)
    return () => count(-1)
  }, [enabled, page])

  // The lesson's text changes when it renders (maths, lazy blocks): re-index then.
  // Without highlights there is nothing to find, so nothing is watched.
  const some = list.length > 0
  useEffect(() => {
    if (!enabled || !some) return
    const root = prose()
    if (!root) return
    let t = 0
    const bump = () => {
      window.clearTimeout(t)
      t = window.setTimeout(() => setVersion((v) => v + 1), 150)
    }
    const mo = new MutationObserver((records) => {
      if (records.some((r) => !(r.target instanceof Element ? r.target : r.target.parentElement)?.closest(SKIP))) bump()
    })
    mo.observe(root, { childList: true, subtree: true, characterData: true })
    bump()
    return () => {
      mo.disconnect()
      window.clearTimeout(t)
    }
  }, [enabled, some, prose, subject, lesson])

  // Where each highlight sits in the current text.
  const { index, located } = useMemo<{ index: TextIndex | null; located: Located[] }>(() => {
    void version
    const root = prose()
    if (!enabled || !root || !list.length) return { index: null, located: [] }
    const idx = buildIndex(root)
    let old: TextIndex | null = null
    const find = (h: Mark): Located => {
      const at = locate(idx.text, h.quote, h.prefix, h.suffix, page)
      if (at >= 0) return { h, start: at, end: at + h.quote.length, range: spanToRange(at, at + h.quote.length, idx) }
      if (page) return { h, start: -1, end: -1, range: null }
      old ??= buildOldIndex(root)
      const was = locate(old.text, h.quote, h.prefix, h.suffix)
      const range = was < 0 ? null : spanToRange(was, was + h.quote.length, old)
      const span = range && rangeToSpan(range, idx)
      return span ? { h, start: span[0], end: span[1], range } : { h, start: -1, end: -1, range: null }
    }
    return { index: idx, located: list.map(find) }
  }, [list, version, enabled, prose, page])
  // Paint them.
  useEffect(() => {
    if (!supportsPaint) return
    const reg = (CSS as unknown as { highlights: Map<string, Highlight> }).highlights
    for (const c of HIGHLIGHT_COLORS) {
      const ranges = located.filter((l) => l.range && l.h.color === c.id).map((l) => l.range!)
      if (ranges.length) reg.set(`nx-hl-${c.id}`, new Highlight(...ranges))
      else reg.delete(`nx-hl-${c.id}`)
    }
    const noted = located.filter((l) => l.range && l.h.note.trim()).map((l) => l.range!)
    if (noted.length) reg.set('nx-hl-note', new Highlight(...noted))
    else reg.delete('nx-hl-note')
    return () => {
      for (const c of HIGHLIGHT_COLORS) reg.delete(`nx-hl-${c.id}`)
      reg.delete('nx-hl-note')
    }
  }, [located])

  // Selecting text in the lesson shows the toolbar.
  useEffect(() => {
    if (!enabled) return
    const root = prose()
    if (!root) return
    // The toolbar has its own Ask AI; the page-wide one steps aside here.
    root.setAttribute('data-agent-ignore', '')
    let timer = 0
    const read = (_: unknown, wait = 120) => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        const sel = window.getSelection()
        if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return setPick(null)
        const range = sel.getRangeAt(0)
        const a = range.startContainer instanceof Element ? range.startContainer : range.startContainer.parentElement
        const b = range.endContainer instanceof Element ? range.endContainer : range.endContainer.parentElement
        if (!a || !b || !root.contains(a) || !root.contains(b) || a.closest(EDITABLE)) return setPick(null)
        const idx = buildIndex(root)
        const span = rangeToSpan(range, idx)
        const text = span ? idx.text.slice(span[0], span[1]) : sel.toString()
        if (!text.trim()) return setPick(null)
        const r = range.getBoundingClientRect()
        const coarse = window.matchMedia('(pointer: coarse)').matches
        const below = coarse || r.top < 70
        // Half the toolbar's width, so no colour is ever off the side of a phone.
        const half = Math.min(170, window.innerWidth / 2)
        const x = Math.min(Math.max(r.left + r.width / 2, half), window.innerWidth - half)
        const y = below ? Math.min(r.bottom + 10, window.innerHeight - 60) : r.top - 10
        setPick({ idx, from: a, start: span ? span[0] : -1, end: span ? span[1] : -1, text, x, y, below, block: a.closest('[data-block-id]')?.getAttribute('data-block-id') ?? '' })
      }, wait)
    }
    // The toolbar leaves while the page moves and comes back beside the text if it is still selected.
    const moved = () => {
      setPick(null)
      if (!window.getSelection()?.isCollapsed) read(null, 250)
    }
    // Dragging a phone's selection handles sends no touch events to the page, only this.
    const dragged = () => window.matchMedia('(pointer: coarse)').matches && read(null, 350)
    document.addEventListener('mouseup', read)
    document.addEventListener('keyup', read)
    document.addEventListener('touchend', read)
    document.addEventListener('selectionchange', dragged)
    window.addEventListener('scroll', moved, { passive: true, capture: true })
    return () => {
      root.removeAttribute('data-agent-ignore')
      window.clearTimeout(timer)
      document.removeEventListener('mouseup', read)
      document.removeEventListener('keyup', read)
      document.removeEventListener('touchend', read)
      document.removeEventListener('selectionchange', dragged)
      window.removeEventListener('scroll', moved, { capture: true })
    }
  }, [enabled, prose, subject, lesson])

  // Clicking highlighted text opens its editor.
  useEffect(() => {
    if (!enabled) return
    const root = prose()
    if (!root) return
    const onClick = (e: MouseEvent) => {
      if (!window.getSelection()?.isCollapsed || (e.target as Element).closest('a, button, summary, label')) return
      if (!index) return
      const at = caretOffset(e.clientX, e.clientY, index)
      if (at == null) return
      // Where two overlap, the shorter one is the one meant.
      const hit = located.filter((l) => l.start >= 0 && at >= l.start && at < l.end).sort((a, b) => a.end - a.start - (b.end - b.start))[0]
      if (!hit) return
      // On a post or a card, the click is for the highlight, not for opening it.
      e.stopPropagation()
      setEditing({ id: hit.h.id, x: e.clientX, y: e.clientY })
    }
    root.addEventListener('click', onClick)
    return () => root.removeEventListener('click', onClick)
  }, [enabled, prose, located, index])

  const flash = (l: Located) => {
    if (!l.range) return
    const el = l.range.startContainer.parentElement
    // Inside a closed fold: open it first.
    for (let d = el?.closest('details'); d; d = d.parentElement?.closest('details')) d.open = true
    el?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    if (supportsPaint) {
      const reg = (CSS as unknown as { highlights: Map<string, Highlight> }).highlights
      reg.set('nx-hl-flash', new Highlight(l.range))
      window.setTimeout(() => reg.delete('nx-hl-flash'), 1400)
    }
  }

  // A link to one highlight (#hl=<id>, from the Notebook) jumps to it once found.
  const jumped = useRef<string | null>(null)
  useEffect(() => {
    const id = /^#hl=([\w-]+)$/.exec(hash)?.[1]
    if (!id || jumped.current === id) return
    const l = located.find((x) => x.h.id === id && x.range)
    if (!l) return
    jumped.current = id
    window.setTimeout(() => flash(l), 200)
  }, [hash, located])

  const save = async (color: HighlightColor, thenEdit: boolean) => {
    if (!pick) return
    const p = { ...pick }
    const idx = p.idx
    if (p.start < 0) return
    ;[p.start, p.end] = wholeWords(idx.text, p.start, Math.min(p.end, p.start + QUOTE_MAX))
    p.end = Math.min(p.end, p.start + QUOTE_MAX)
    setPick(null)
    window.getSelection()?.removeAllRanges()
    // The older ones were placed in this same text (it may have changed since).
    const older = index?.text === idx.text ? located : []
    const same = older.find((l) => l.start === p.start && l.end === p.end)
    // Marking over older highlights replaces them; one with a note is kept.
    const under = older.filter((l) => l !== same && l.start >= p.start && l.end <= p.end && !l.h.note.trim())
    try {
      if (same) {
        if (!thenEdit) await update(same.h.id, { color })
        else setEditing({ id: same.h.id, x: p.x, y: p.below ? p.y : p.y + 20 })
        return
      }
      const made = await create({ ...describe(idx.text, p.start, p.end), block: p.block, color, ...place?.(p.from) })
      await Promise.all(under.map((l) => remove(l.h.id).catch(() => {})))
      if (thenEdit) setEditing({ id: made.id, x: p.x, y: p.below ? p.y : p.y + 20 })
    } catch {
      toast.error('Could not save the highlight', 'Check your connection and try again.')
    }
  }

  if (!enabled) return null
  const edit = editing ? list.find((h) => h.id === editing.id) : undefined

  return (
    <>
      {!page && <Popover open={listOpen} onOpenChange={setListOpen}>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" aria-label={list.length ? `Highlights in this lesson: ${list.length}` : 'Highlights in this lesson'}>
            Highlights
            {list.length > 0 && <span className="nr-hl-count">{list.length}</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" sideOffset={8} aria-label="Highlights and notes" className="nr-hl-list w-[340px] max-w-[calc(100vw-16px)] p-0">
          <div className="nr-hl-list-head">
            <p className="m-0">Highlights and notes</p>
            <span>{list.length}</span>
          </div>
          {list.length === 0 ? (
            <p className="nr-hl-empty">Select a word or a sentence in the lesson, then pick a colour or add a note. It is saved to your account and is here when you come back.</p>
          ) : (
            <ul className="nr-hl-items">
              {located.map((l) => (
                <li key={l.h.id}>
                  <button
                    type="button"
                    className="nr-hl-item"
                    disabled={!l.range}
                    onClick={() => {
                      setListOpen(false)
                      flash(l)
                    }}
                  >
                    <span className="nr-hl-swatch" data-c={l.h.color} aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="nr-hl-quote">{l.h.quote}</span>
                      {l.h.note.trim() && <span className="nr-hl-note">{l.h.note}</span>}
                      {!l.range && <span className="nr-hl-gone">Not in the version on screen: the text has changed, or you highlighted it in another language.</span>}
                    </span>
                  </button>
                  <button type="button" className="nr-hl-del" aria-label="Remove this highlight" title="Remove" onClick={() => void remove(l.h.id)}>
                    <Icon name="delete" className="size-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {!supportsPaint && list.length > 0 && <p className="nr-hl-empty">This browser cannot colour the text itself; your highlights are listed here.</p>}
        </PopoverContent>
      </Popover>}

      {pick &&
        createPortal(
          <div className={cn('nr-hl-bar', pick.below && 'is-below')} style={{ left: pick.x, top: pick.y }} role="toolbar" aria-label="Selected text" onPointerDown={(e) => e.preventDefault()}>
            {pick.start >= 0 && HIGHLIGHT_COLORS.map((c) => (
              <button key={c.id} type="button" className="nr-hl-dot" data-c={c.id} aria-label={`Highlight in ${c.label.toLowerCase()}`} title={c.label} onClick={() => void save(c.id, false)} />
            ))}
            {pick.start >= 0 && <span className="nr-hl-sep" aria-hidden="true" />}
            {pick.start >= 0 && (
              <button type="button" className="nr-hl-act" onClick={() => void save('yellow', true)}>
                <Icon name="edit" className="size-3.5" aria-hidden="true" /> Note
              </button>
            )}
            <button
              type="button"
              className="nr-hl-act"
              aria-label="Copy the selected text"
              onClick={() => {
                const t = pick.text
                void navigator.clipboard?.writeText(t).then(() => toast.done('Copied'))
                setPick(null)
              }}
            >
              <Icon name="copy" className="size-3.5" aria-hidden="true" />
            </button>
            {aiOn && (
              <button
                type="button"
                className="nr-hl-act"
                onClick={() => {
                  const t = pick.text
                  setPick(null)
                  window.getSelection()?.removeAllRanges()
                  const q = t.length > 600 ? `${t.slice(0, 600)}…` : t
                  openAssistantEvent(`Explain this from the lesson:\n\n> ${q.replace(/\n+/g, '\n> ')}`)
                }}
              >
                <Icon name="sparkles" className="size-3.5" aria-hidden="true" /> Ask AI
              </button>
            )}
          </div>,
          document.body,
        )}

      {edit && editing && createPortal(<Editor key={edit.id} h={edit} at={editing} onClose={() => setEditing(null)} onUpdate={update} onRemove={remove} />, document.body)}
    </>
  )
}

function Editor({ h, at, onClose, onUpdate, onRemove }: { h: Mark; at: Editing; onClose: () => void; onUpdate: (id: string, p: { color?: HighlightColor; note?: string }) => Promise<void>; onRemove: (id: string) => Promise<void> }) {
  const toast = useToast()
  const [note, setNote] = useState(h.note)
  const box = useRef<HTMLDivElement>(null)
  const area = useRef<HTMLTextAreaElement>(null)
  const w = Math.min(320, window.innerWidth - 16)
  const left = Math.min(Math.max(at.x - w / 2, 8), window.innerWidth - w - 8)
  const top = at.y + 16 + 230 > window.innerHeight ? Math.max(8, at.y - 16 - 230) : at.y + 16

  const commit = useCallback(async () => {
    if (note !== h.note) {
      try {
        await onUpdate(h.id, { note })
      } catch {
        toast.error('Could not save the note')
        return
      }
    }
    onClose()
  }, [note, h.note, h.id, onUpdate, onClose, toast])

  useEffect(() => {
    area.current?.focus()
    const key = (e: KeyboardEvent) => e.key === 'Escape' && void commit()
    const out = (e: PointerEvent) => box.current && !box.current.contains(e.target as Node) && void commit()
    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', out)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', out)
    }
  }, [commit])

  return (
    <div ref={box} className="nr-hl-editor" style={{ left, top, width: w }} role="dialog" aria-label="Edit highlight">
      <div className="nr-hl-editor-row">
        {HIGHLIGHT_COLORS.map((c) => (
          <button key={c.id} type="button" className={cn('nr-hl-dot', h.color === c.id && 'is-on')} data-c={c.id} aria-label={c.label} aria-pressed={h.color === c.id} onClick={() => void onUpdate(h.id, { color: c.id })} />
        ))}
        <button
          type="button"
          className="nr-hl-act ml-auto"
          onClick={() => {
            void onRemove(h.id)
            onClose()
          }}
        >
          <Icon name="delete" className="size-3.5" aria-hidden="true" /> Remove
        </button>
      </div>
      <label className="sr-only" htmlFor={`hl-note-${h.id}`}>
        Your note
      </label>
      <textarea
        id={`hl-note-${h.id}`}
        ref={area}
        value={note}
        maxLength={2000}
        rows={3}
        placeholder="Add a note in your own words…"
        onChange={(e) => setNote(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void commit()
        }}
      />
      <div className="nr-hl-editor-foot">
        <span>{note.length > 1800 ? `${2000 - note.length} left` : 'Saved to your account'}</span>
        <button type="button" className="nr-hl-save" onClick={() => void commit()}>
          Done
        </button>
      </div>
    </div>
  )
}
