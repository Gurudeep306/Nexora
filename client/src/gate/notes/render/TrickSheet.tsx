/*
  Every trick of a subject on one page (:::tricks), collected from its lessons at
  build time. A row shows only the name: say the move and when it fails, then open
  the row and look. The marks remember, on this device, which ones to repeat.
*/
import { useState } from 'react'
import { ChevronDown } from '@/components/icon/lucide'
import { Link } from 'react-router-dom'
import { lessonHref } from '../api'
import type { DirectiveNode, TrickEntry } from '../types'
import { Nodes, useNotesContext } from './NotesContent'
import { MarkButtons, Sheet, type Mark } from './Sheet'

const find = (t: TrickEntry, q: string) => q.toLowerCase().split(/\s+/).every((w) => `${t.name} ${t.title}`.toLowerCase().includes(w))
const keyOf = (t: TrickEntry) => `${t.subject ? `${t.subject}/` : ''}${t.lesson}#${t.id}`
const NONE: never[] = []

export function TrickSheet({ node }: { node: DirectiveNode }) {
  const subject = useNotesContext()?.subject.id ?? ''
  return (
    <Sheet id={node.id} block="tricks" subject={subject} chapters={node.tricks ?? NONE} keyOf={keyOf} find={find} placeholder="A word of the trick or its lesson…" none="No trick or lesson has these words in its name.">
      {(t, mark, onMark) => <Row key={keyOf(t)} t={t} subject={subject} mark={mark} onMark={onMark} />}
    </Sheet>
  )
}

function Row({ t, subject, mark, onMark }: { t: TrickEntry; subject: string; mark?: Mark; onMark: (as: Mark) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <article className="fs-row">
      <h4 className="fs-name">
        <button type="button" className="fs-open" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span>{t.name}</span>
          {mark && <span className="fs-mark">{mark === 'known' ? 'Known' : 'Repeat'}</span>}
          <ChevronDown size={16} aria-hidden />
        </button>
      </h4>
      {open && (
        <div className="fs-trick is-trick">
          <Nodes nodes={t.c} />
          <div className="fs-actions">
            <Link className="fs-link" to={`${lessonHref(subject, { id: t.lesson, subject: t.subject })}#${t.id}`}>
              {t.title}
            </Link>
            <MarkButtons mark={mark} onMark={onMark} />
          </div>
        </div>
      )}
    </article>
  )
}
