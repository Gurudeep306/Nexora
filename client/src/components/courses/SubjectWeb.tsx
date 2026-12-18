/*
  A subject's own web, full size (PLAN §3.2a): the same chapter graph the Courses
  map shows small inside the subject's box, now with every chapter as a solid
  box (number, title, lessons done) on its real prerequisite links. Finished
  chapters are lit in the subject's tone, one under way half lit, the rest
  fainter; never locked. Positions come from the build (no layout here); the
  drawing scales to the width. On a phone the same web is drawn as steps
  from top to bottom (chapters that can be read side by side share a row),
  so nothing scrolls sideways or hides off screen.
*/
import { useMemo, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { progressOf, useNotesProgress } from '@/gate/notes/progress'
import { useCourseProgress, useCourseTree, type TreeChapter, type TreeSubject } from './tree'
import './courses.css'

const pct = (n: number) => `${Math.round(n * 100)}%`

function written(href: string): [string, string] | null {
  const m = /^\/courses\/(?!dsa\/)([^/]+)\/(?!skill(?:\/|$))([^/?#]+)/.exec(href)
  return m ? [m[1], m[2]] : null
}

export function SubjectWeb({ subjectId }: { subjectId: string }) {
  const tree = useCourseTree()
  const progress = useCourseProgress(tree.data ?? null)
  const notes = useNotesProgress()
  const s: TreeSubject | undefined = tree.data?.subjects.find((x) => x.id === subjectId)
  const box = tree.data?.box.chapter ?? { w: 204, h: 82 }

  const layout = useMemo(() => {
    if (!s) return null
    const xs = s.chapters.map((c) => c.at[0])
    const ys = s.chapters.map((c) => c.at[1])
    const pad = 16
    const minX = Math.min(...xs) - box.w / 2 - pad
    const minY = Math.min(...ys) - box.h / 2 - pad
    const w = Math.max(...xs) + box.w / 2 + pad - minX
    const h = Math.max(...ys) + box.h / 2 + pad - minY
    return { minX, minY, w, h }
  }, [s, box.w, box.h])

  if (!s || !layout || s.chapters.length < 2) return null
  const p = progress[s.id]?.chapters ?? {}
  const pos = new Map(s.chapters.map((c) => [c.id, c.at]))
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

  // A plain function (not a component), so the boxes keep their identity across renders.
  const chapter = (c: TreeChapter, i: number, style?: CSSProperties) => {
    const cp = p[c.id] ?? 0
    const done = lessonsDone(c)
    const state = cp >= 1 ? 'done' : cp > 0 ? 'going' : 'new'
    return (
      <Link key={c.id} to={openAt(c)} className="sw-chapter ui-solid" data-state={state} style={style} title={c.title}>
        <span className="sr-only">Chapter </span>
        <span className="sw-n">{i + 1}</span>
        <span className="sr-only">: </span>
        <span className="sw-title">{c.title}</span>
        <span className="sr-only">, </span>
        <span className="sw-meta">{c.written && c.lessons.length ? `${done} of ${c.lessons.length} lessons` : `${c.lessons.length} topics`}</span>
        <span className="sr-only">{state === 'done' ? ', finished' : state === 'going' ? `, ${pct(cp)} done` : ', not started'}</span>
        <span className="sw-bar" aria-hidden="true">
          <span style={{ width: pct(cp) }} />
        </span>
      </Link>
    )
  }
  // Phone: rows by the web's columns (what can be read once the row above is done).
  const index = new Map(s.chapters.map((c, i) => [c.id, i]))
  const rows: TreeChapter[][] = []
  for (const x of [...new Set(s.chapters.map((c) => Math.round(c.at[0])))].sort((a, b) => a - b))
    rows.push(s.chapters.filter((c) => Math.round(c.at[0]) === x).sort((a, b) => a.at[1] - b.at[1]))

  return (
    <section className="sw" aria-label={`${s.name}: chapters and what each needs first`} style={{ ['--cm-tone' as string]: tone }}>
      <ol className="sw-steps">
        {rows.map((row, r) => (
          <li key={r} className="sw-step" data-cols={Math.min(row.length, 2)}>
            {row.map((c) => (
              chapter(c, index.get(c.id)!)
            ))}
          </li>
        ))}
      </ol>
      <div className="sw-scroll">
        <div className="sw-plane" style={{ aspectRatio: `${layout.w} / ${layout.h}`, minWidth: `${Math.min(layout.w, Math.max(720, Math.round((132 * layout.w) / box.w)))}px`, maxWidth: `${layout.w}px`, ['--sw-box' as string]: box.w / layout.w }}>
          <svg className="sw-links" viewBox={`${layout.minX} ${layout.minY} ${layout.w} ${layout.h}`} preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <marker id={`sw-dart-${s.id}`} viewBox="0 0 12 12" refX="10" refY="6" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                <path d="M1 1.5 L11 6 L1 10.5 L4 6 Z" fill="context-stroke" />
              </marker>
            </defs>
            {s.links.map(([a, b]) => {
              const A = pos.get(a)
              const B = pos.get(b)
              if (!A || !B) return null
              const x1 = A[0] + box.w / 2
              const x2 = B[0] - box.w / 2 - 6
              const mx = (x1 + x2) / 2
              const lit = (p[a] ?? 0) >= 1
              return (
                <path
                  key={`${a}>${b}`}
                  d={`M${x1} ${A[1]} C${mx} ${A[1]} ${mx} ${B[1]} ${x2} ${B[1]}`}
                  className={lit ? 'sw-link is-lit' : 'sw-link'}
                  markerEnd={`url(#sw-dart-${s.id})`}
                />
              )
            })}
          </svg>
          {s.chapters.map((c, i) => (
            chapter(c, i, {
              left: `${((c.at[0] - box.w / 2 - layout.minX) / layout.w) * 100}%`,
              top: `${((c.at[1] - box.h / 2 - layout.minY) / layout.h) * 100}%`,
              width: `${(box.w / layout.w) * 100}%`,
              height: `${(box.h / layout.h) * 100}%`,
            })
          ))}
        </div>
      </div>
    </section>
  )
}
