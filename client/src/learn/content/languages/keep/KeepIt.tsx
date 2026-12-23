/*
  Keep it, on the course home (docs/languages/PLAN.md §10; research and the
  published pieces used: docs/redesign/polish/research/languages-keep.md). At most five
  things this reader missed, or has not seen for a while, one at a time and
  exactly as the lesson asks them. No streak, no pile that grows, never in the
  way: "Not today" folds it until tomorrow, and nothing due draws nothing.
*/
import { useState, type ReactNode } from 'react'
import { Button } from '@/components/sc/button'
import { useAuth } from '@/context/AuthContext'
import { indiaToday } from '@/gate/examSchedule'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { plInfo, type PlLang } from '../langs'
import { findPlTopic } from '../registry'
import { headline, minutesFor, type KeptItem } from './keep'
import './keep.css'

const OFF_KEY = 'nexora:pl:keep-off'
const offToday = () => {
  try {
    return localStorage.getItem(OFF_KEY) === indiaToday()
  } catch {
    return false
  }
}

export default function KeepIt({ lang }: { lang: PlLang }) {
  const { user } = useAuth()
  // Another language is another list: start over with it.
  return user ? <Keep key={lang} lang={lang} /> : null
}

function Keep({ lang }: { lang: PlLang }) {
  const [off, setOff] = useState(offToday)
  const { data } = useApi(() => api.get<{ items: KeptItem[] }>('/api/learn/keep', { query: { lang } }), [lang], { skip: off })
  const [run, setRun] = useState<{ view: ReactNode } | null>(null)
  const [state, setState] = useState<'idle' | 'loading' | 'failed'>('idle')
  const items = data?.items ?? []

  if (off) return null
  if (run) return run.view
  if (!items.length) return null

  const start = () => {
    setState('loading')
    // The lessons' blocks are large: they come when they are asked for, not with the home.
    import('./KeepSession')
      .then(async ({ prepare, Session }) => {
        const ready = await prepare(items, lang)
        setRun({ view: ready.length ? <Session items={ready} /> : null })
      })
      .catch(() => setState('failed'))
  }
  const later = () => {
    try {
      localStorage.setItem(OFF_KEY, indiaToday())
    } catch {
      /* it stays away for this visit */
    }
    setOff(true)
  }
  const stops = [...new Set(items.map((i) => findPlTopic(i.topic)?.title).filter((t): t is string => !!t))]
  const minutes = minutesFor(items)
  return (
    <section className="pm-card ki" aria-labelledby="ki-h">
      <div className="ki-text">
        <p className="ki-kicker">Keep it</p>
        <h2 id="ki-h" className="ki-title">
          {headline(items)}
        </h2>
        <p className="ki-line">
          From {new Intl.ListFormat('en').format(stops)}, in {plInfo(lang).label}. About {minutes} minute{minutes === 1 ? '' : 's'}.
        </p>
        {state === 'failed' && (
          <p className="ki-line" role="alert">
            They did not load. Check your connection and try again.
          </p>
        )}
      </div>
      <div className="ki-acts">
        <Button variant="ghost" size="sm" onClick={later}>
          Not today
        </Button>
        <Button variant="secondary" onClick={start} disabled={state === 'loading'}>
          {state === 'loading' ? 'Opening…' : state === 'failed' ? 'Try again' : 'Bring them back'}
        </Button>
      </div>
    </section>
  )
}
