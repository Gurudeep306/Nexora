/*
  The motion lab under Nexora Ink (docs/redesign/03 §G12, research/12 §5):
  the author's contract for the figure grammar. Laid out like Storybook's
  stories page (MIT; a list of kinds and examples, a canvas, a notes panel):

    left   every structure kind → its examples, with a search
    middle the grammar sheet (ink ramp, strokes, the state table drawn with
           real cells, arrowheads, label scale), then the chosen example in
           its Figure, or every step of it as a contact sheet
    right  the kind's grammar notes and the example's per-frame state limits

  Top strip: Light · Dark · 360 px · Contact sheet. The old look keeps the
  plain gallery (MotionLab.tsx).
*/
import { useMemo, useState } from 'react'
import type { Lesson, LessonMaker } from '@/motion/model'
import { LESSONS } from '@/motion/lessons'
import { KIND_EXAMPLES } from '@/motion/gallery'
import { MotionPlayer } from '@/motion/Player'
import { MotionStage } from '@/motion/MotionStage'
import { motion } from '@/motion/record'
import { STATE_DRAWING, STATE_LIMITS, stateLimitProblems, type FigState } from '@/motion/grammar'
import './motion-lab.css'

interface Example {
  id: string
  kind: string
  title: string
  make: () => Lesson
}

const defaults = (m: LessonMaker) => Object.fromEntries((m.inputs ?? []).map((i) => [i.key, i.value]))

/** Every example: the library lessons by their main kind, and the gallery's kind examples. */
function examples(): Example[] {
  const out: Example[] = LESSONS.map((m) => {
    const f = m.make(defaults(m)).frames[0]
    return { id: m.id, kind: f.structures[0]?.kind ?? 'note', title: m.title, make: () => m.make(defaults(m)) }
  })
  for (const k of KIND_EXAMPLES) out.push({ id: k.id, kind: k.kind, title: k.title, make: k.lesson })
  return out
}

/** One line per kind from 03 §G9: what the grammar asks of it. */
const KIND_NOTES: Record<string, string> = {
  loop: 'Stations clockwise from the top, each with its job inside the ring; the counter in the middle with its old value; what runs before and after above. The marker says which pass.',
  array: 'Cells with radius 2 sharing their edges; indices above in mono 11; a range is a bracket under the cells; swaps arc one over, one under.',
  list: 'Records: a value cell and a next cell; the pointer starts at a 2.5px dot; null is a diagonal slash. New records wait below the row until linked.',
  tree: 'Circles with values, straight 1.25px edges stopping short, a tidy layout. Rotations are staged: edges re-point, then nodes move.',
  graph: 'Circles with the label inside; frontier a 2px ink ring, visited a wash, current an ink fill. The layout is computed once and never moves.',
  stack: 'Vertical, top up; push and pop move along one axis only; "top" is a name on a stem.',
  queue: 'Horizontal with front and rear names on stems; a circular queue is an array with a wrap arrow.',
  hash: 'A bucket array with index labels; chains to the right; a collision is the word "collision" beside the bucket.',
  table: 'Hairline rows only; the current cell an ink fill; its dependencies 2px outlines for this step only.',
  grid: 'Square cells with shared faint lines; walls in line ink; a path is a 2px ink line through the centres.',
  timeline: 'Gantt bars abut with square corners and the name inside; the running bar is ink; a 1px "now" line.',
  circuit: 'ANSI distinctive shapes; a wire carrying 1 is 2px ink, 0 is faint; values in mono 10 at the pins.',
  space: 'Distance across, time down, both to scale. A frame is a slanted band (height Tt, slope Tp), hatched where two collide; a step moves the clock line. Guide: docs/ui/space-and-ring.md.',
  ring: 'Stations around one cable; a frame is an arc whose length is its share of the ring; bit ticks show the ring latency.',
  axis: 'A 1px axis, ticks in mono 11, marks 1.5px; intervals as wash with open or closed ends.',
  venn: '1.25px outlines; regions shaded by wash steps with labels, never hues.',
  sequence: 'Participants as text headers over a hairline; lifelines dotted; the message being sent is drawn in ink, arrived ones settle to line ink.',
  note: 'Text set between structures, no box.',
  scope: 'A frame is a named box, radius 4; rows of name and value in mono 13; a changed value is underlined for one step.',
  wire: 'Messages one row each, words on the line; the current one in ink.',
  pipeline: 'Text-first boxes, radius 4, paper fill, no icons; one reason at a time.',
  filemap: 'Files as names in layer bands; imports faint; the live path and its hop numbers in ink.',
  classes: 'Three compartments split by hairlines, radius 4, no fill; UML ends exactly as UML draws them.',
}

/** The state table drawn with real cells (one per grammar state). */
function stateTable(): Lesson {
  const m = motion({ id: 'grammar-states', eyebrow: 'Grammar', title: 'States' })
  const order: FigState[] = ['untouched', 'visited', 'compared', 'current', 'named', 'done', 'ghost', 'warn', 'error', 'group1', 'group2', 'group3']
  const A = m.array('S', order.map((_, i) => i + 1), { index: false })
  // Cells carry their number only; the list under the stage names each one
  // (a name under every cell ran into its neighbours at this cell width).
  order.forEach((s, i) => A.mark(i, s))
  m.step('Every state, one cell each.')
  return m.done()
}

/** Arrowheads in each wire state. */
function arrowSheet(): Lesson {
  const m = motion({ id: 'grammar-arrows', eyebrow: 'Grammar', title: 'Arrows' })
  const L = m.list('L', [1, 2, 3, 4])
  m.point('head', L.at(0), 'current')
  m.point('p', L.at(2), 'named')
  m.step('Pointers start at a dot; heads match their line.')
  return m.done()
}

const RAMP = [
  ['--fig-ink', 'Ink 92%', 'current fill, the emphasised stroke'],
  ['--fig-line', 'Line 70%', 'structure strokes, values'],
  ['--fig-quiet', 'Quiet 45%', 'inactive pointers, lifelines (strokes only)'],
  ['--fig-faint', 'Faint 20%', 'done items, guides (strokes only)'],
  ['--fig-wash', 'Wash 7%', 'visited and in-range fills'],
  ['--fig-accent', 'Accent', 'one element per frame'],
  ['--fig-error', 'Error', 'a real fault, always with a word'],
] as const

function GrammarSheet() {
  const states = useMemo(stateTable, [])
  const arrows = useMemo(arrowSheet, [])
  return (
    <section className="ml-sheet nm" aria-labelledby="ml-sheet-h">
      <h2 id="ml-sheet-h" className="ml-h">The figure grammar</h2>
      <div className="ml-ramp">
        {RAMP.map(([v, name, use]) => (
          <div key={v} className="ml-swatch">
            <span className="ml-chip" style={{ backgroundColor: `var(${v})` }} aria-hidden="true" />
            <span className="ml-swatch-name">{name}</span>
            <span className="ml-swatch-use">{use}</span>
          </div>
        ))}
      </div>
      <h3 className="ml-h3">Strokes</h3>
      <svg className="ml-strokes" viewBox="0 0 300 60" role="img" aria-label="Stroke weights: 1.25px structure, 2px emphasis, 1px guide">
        <line x1="0" x2="300" y1="10" y2="10" style={{ stroke: 'var(--fig-line)', strokeWidth: 'var(--fig-stroke)' }} />
        <line x1="0" x2="300" y1="30" y2="30" style={{ stroke: 'var(--fig-ink)', strokeWidth: 'var(--fig-stroke-strong)' }} />
        <line x1="0" x2="300" y1="50" y2="50" style={{ stroke: 'var(--fig-faint)', strokeWidth: 'var(--fig-stroke-guide)' }} />
      </svg>
      <p className="ml-note">1.25px structure (1.5 on touch) · 2px emphasis · 1px guide. Radius 2 for data cells, 4 for named boxes. No shadows or glows.</p>
      <h3 className="ml-h3">States</h3>
      <MotionStage frames={states.frames} index={0} label="Every grammar state drawn as a cell" />
      <dl className="ml-states">
        {Object.entries(STATE_DRAWING).map(([s, d], i) => (
          <div key={s}>
            <dt>
              <span className="ml-state-n">{i + 1}</span> {s}
            </dt>
            <dd>{d}</dd>
          </div>
        ))}
      </dl>
      <p className="ml-note">
        Per frame at most {STATE_LIMITS.current} current, {STATE_LIMITS.compared} compared, {STATE_LIMITS.named} named and {STATE_LIMITS.fault} error or warn.
      </p>
      <h3 className="ml-h3">Arrows and pointers</h3>
      <MotionStage frames={arrows.frames} index={0} label="A linked list: pointer names on stems, arrowheads in their line's ink" />
      <h3 className="ml-h3">Labels</h3>
      <p className="ml-labels">
        <span className="ml-l-name">Names in Inter 13</span>
        <span className="ml-l-value">values 14</span>
        <span className="ml-l-index">indices 11</span>
        <span className="ml-l-cap">captions and edge labels in Inter 12</span>
      </p>
    </section>
  )
}

function ContactSheet({ lesson }: { lesson: Lesson }) {
  return (
    <ol className="ml-contact" aria-label={`Every step of ${lesson.title}`}>
      {lesson.frames.map((f, i) => (
        <li key={i} className="ml-poster">
          <MotionStage frames={lesson.frames} index={i} label={`Step ${i + 1}: ${f.note.title}`} paused />
          <p className="ml-poster-cap">
            <span>Step {i + 1}</span> {f.note.title}
          </p>
        </li>
      ))}
    </ol>
  )
}

export default function MotionLabInk() {
  const q = new URLSearchParams(location.search)
  const all = useMemo(examples, [])
  const [query, setQuery] = useState('')
  const [pick, setPick] = useState(() => all.find((e) => e.id === q.get('l'))?.id ?? all[0].id)
  const [narrow, setNarrow] = useState(false)
  const [contact, setContact] = useState(false)
  // The list folds on phones (03 §G12) and stays open on wide screens.
  const [wide, setWide] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(min-width: 1100px)').matches)
  const [mode, setMode] = useState(() => document.documentElement.dataset.mode ?? 'dark')
  const chosen = all.find((e) => e.id === pick) ?? all[0]
  const lesson = useMemo(() => chosen.make(), [chosen])
  const maker = LESSONS.find((m) => m.id === chosen.id)
  const problems = lesson.frames.map((f, i) => ({ i, p: stateLimitProblems(f) })).filter((x) => x.p.length)

  const shown = all.filter((e) => !query || `${e.kind} ${e.title} ${e.id}`.toLowerCase().includes(query.toLowerCase()))
  const kinds = [...new Set(shown.map((e) => e.kind))].sort()
  const setTheme = (m: string) => {
    document.documentElement.dataset.mode = m
    setMode(m)
  }

  return (
    <main className="ml" data-ready="yes">
      <header className="ml-top">
        <h1 className="ml-title">Motion lab</h1>
        <div className="ml-toggles" role="group" aria-label="View">
          <button type="button" className="ml-toggle" aria-pressed={mode === 'light'} onClick={() => setTheme('light')}>Light</button>
          <button type="button" className="ml-toggle" aria-pressed={mode === 'dark'} onClick={() => setTheme('dark')}>Dark</button>
          <button type="button" className="ml-toggle" aria-pressed={narrow} onClick={() => setNarrow((x) => !x)}>360 px</button>
          <button type="button" className="ml-toggle" aria-pressed={contact} onClick={() => setContact((x) => !x)}>Contact sheet</button>
        </div>
      </header>
      <div className="ml-grid">
        <details className="ml-fold" open={wide || undefined} onToggle={(e) => setWide((e.currentTarget as HTMLDetailsElement).open)}>
          <summary className="ml-fold-head">
            Figures · <span>{chosen.title}</span>
          </summary>
        <nav className="ml-list" aria-label="Structure kinds and examples">
          <label className="ml-search">
            <span className="sr-only">Search figures</span>
            <input type="search" placeholder="Search by kind or lesson" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          {!kinds.length && <p className="ml-empty">No figure matches “{query}”.</p>}
          {kinds.map((k) => (
            <div key={k} className="ml-group">
              <h2 className="ml-kind">{k}</h2>
              <ul>
                {shown
                  .filter((e) => e.kind === k)
                  .map((e) => (
                    <li key={e.id}>
                      <button type="button" className="ml-item" aria-current={e.id === chosen.id ? 'true' : undefined} onClick={() => {
                          setPick(e.id)
                          if (!matchMedia('(min-width: 1100px)').matches) setWide(false)
                        }}>
                        {e.title}
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </nav>
        </details>
        <div className="ml-canvas">
          <GrammarSheet />
          <div className="ml-stagebox" data-narrow={narrow || undefined}>
            {contact ? <ContactSheet lesson={lesson} /> : maker ? <MotionPlayer key={chosen.id} maker={maker} number={`1.${all.indexOf(chosen) + 1}`} /> : <MotionPlayer key={chosen.id} lesson={lesson} number={`1.${all.indexOf(chosen) + 1}`} />}
          </div>
        </div>
        <aside className="ml-notes" aria-label="Grammar notes">
          <h2 className="ml-h">{chosen.kind}</h2>
          <p>{KIND_NOTES[chosen.kind] ?? 'The common grammar applies.'}</p>
          <h3 className="ml-h3">State limits</h3>
          {problems.length ? (
            <ul className="ml-problems">
              {problems.map(({ i, p }) => (
                <li key={i}>
                  Step {i + 1}: {p.join(', ')}
                </li>
              ))}
            </ul>
          ) : (
            <p>Every step keeps the limits.</p>
          )}
          <p className="ml-note">{lesson.frames.length} steps.</p>
        </aside>
      </div>
    </main>
  )
}
