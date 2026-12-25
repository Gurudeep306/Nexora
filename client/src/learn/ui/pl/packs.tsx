import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { loadPack, packLangs } from '../../content/languages/registry'
import { isNotHere, type LangPack, type NotHere } from '../../content/languages/pack'
import { Inline } from '../../md'
import { useAuth } from '@/context/AuthContext'
import { sendAnswer, type AnswerKind, type Saved } from '../../answers'
import { plInfo, usePlLang, type PlLang } from '../../content/languages/langs'

/*
  The languages course's lesson format: everything a topic says in the
  reader's language (content/languages/pack.ts), for the blocks below it. The
  pack on screen stays until the next one has arrived, so changing language
  never blanks the page.
*/

const cache = new Map<string, LangPack>()

/** One topic in one language, kept once loaded. */
export function getPack(topic: string, lang: PlLang): Promise<LangPack> {
  const key = `${topic}/${lang}`
  const hit = cache.get(key)
  if (hit) return Promise.resolve(hit)
  return loadPack(topic, lang).then((p) => {
    cache.set(key, p)
    return p
  })
}

export interface TopicPack {
  topic: string
  /** The languages the topic is written in. */
  langs: PlLang[]
  /** What is on screen now, null until the first pack arrives. */
  pack: LangPack | null
  failed: boolean
  retry: () => void
  /** The page the blocks stand on; missing in the question bank. */
  page?: string
  /** Set in Keep it, which brings single blocks back: told of every answer, and what became of it. */
  onKept?: Kept
}
export type Kept = (ok: boolean, saved: Promise<Saved | null>) => void
const Ctx = createContext<TopicPack | null>(null)

/** Around a topic's blocks; does nothing for a topic without packs. */
export function PackProvider({ topic, page, onKept, children }: { topic: string; page?: string; onKept?: Kept; children: ReactNode }) {
  const langs = packLangs(topic)
  const chosen = usePlLang()
  const lang = langs.includes(chosen) ? chosen : langs[0]
  const [pack, setPack] = useState<LangPack | null>(() => cache.get(`${topic}/${lang}`) ?? null)
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  useEffect(() => {
    if (!lang) return
    let live = true
    getPack(topic, lang).then(
      (p) => {
        if (!live) return
        setPack(p)
        setFailed(false)
      },
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [topic, lang, tries])
  if (!langs.length) return <>{children}</>
  return <Ctx.Provider value={{ topic, langs, pack, failed, retry: () => setTries((n) => n + 1), page, onKept }}>{children}</Ctx.Provider>
}

/** The pack on screen, or null outside the new format. */
export const useTopicPack = () => useContext(Ctx)

/** Saves how something on this page went, for a signed-in reader of a topic with packs. `page` is only for a question outside its page. */
export function useAnswered(): (kind: AnswerKind, item: string, ok: boolean, more?: { pick?: string; page?: string }) => void {
  const t = useContext(Ctx)
  const { user } = useAuth()
  return (kind, item, ok, more) => {
    const page = t?.page ?? more?.page
    if (!t?.pack || !page || !user) return
    const saved = sendAnswer({ lang: t.pack.lang, topic: t.topic, page, kind, item, ok, pick: ok ? undefined : more?.pick, keep: t.onKept ? true : undefined })
    t.onKept?.(ok, saved)
  }
}

/**
 * One entry of the pack for a block: draws `children` with it, its title
 * over a quiet space while it loads, or what to do instead where this language has nothing to show.
 */
export function FromPack<T>({ pick, title, height = 160, children }: { pick: (p: LangPack) => T | NotHere | undefined; title: string; height?: number; children: (entry: T, pack: LangPack, topic: string) => ReactNode }) {
  const t = useTopicPack()
  if (!t) return null
  if (!t.pack)
    return t.failed ? (
      <Beat title={title} kind="wait">
        <p className="plb-quiet" role="alert">
          This part did not load.{' '}
          <button type="button" className="plb-link" onClick={t.retry}>
            Try again
          </button>
        </p>
      </Beat>
    ) : (
      <Beat title={title} kind="wait">
        <div className="plb-wait" role="status" style={{ blockSize: height }} aria-busy="true" aria-label={`Loading: ${title}`} />
      </Beat>
    )
  const entry = pick(t.pack)
  if (entry === undefined) return <p className="text-state-error">Missing in {plInfo(t.pack.lang).label}: {title}</p>
  if (isNotHere(entry)) return <NotInThisLanguage title={title} lang={t.pack.lang} text={entry.instead} />
  return <>{children(entry as T, t.pack, t.topic)}</>
}

function NotInThisLanguage({ title, lang, text }: { title: string; lang: PlLang; text: string }) {
  return (
    <Beat title={title} kind="none">
      <p className="plb-say">
        <span className="plb-strong">Not in {plInfo(lang).label}.</span> <Inline text={text} />
      </p>
    </Beat>
  )
}

/** The frame every part of a lesson page shares: its heading, one optional line, then the thing to do. */
export function Beat({ title, say, kind, aside, children }: { title: string; say?: ReactNode; kind: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="plb" data-beat={kind}>
      <div className="plb-head">
        <h2 className="plb-h">{title}</h2>
        {aside}
      </div>
      {say && <p className="plb-say">{say}</p>}
      {children}
    </section>
  )
}
