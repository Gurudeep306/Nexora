/*
  Nexora Motion, network: the figure a lesson shows (docs/ui/network-figures.md):
  one view in the shell of the compiler figures, or a big scene, whose acts are
  such figures played one after another. Only the act on screen is loaded.
*/
import { Suspense, use, useCallback, useRef, useState, type KeyboardEvent } from 'react'
import { ViewFigure } from '../compiler/CompilerFigure.tsx'
import type { Views } from '../compiler/view.ts'
import { useFiguresPaused } from '../figurePrefs.ts'
import { usePrefersReduced } from '../MotionStage.tsx'
import { isScene, type NetworkFigure as Figure, type NetworkScene, type NetworkSpec } from './view.ts'
import './network.css'

const FILES = import.meta.glob<{ views: Views }>('./views/*.ts')
const loaded = new Map<string, Promise<{ views: Views }>>()
function load(view: string) {
  const file = view.split('/')[0]
  if (!loaded.has(file)) loaded.set(file, FILES[`./views/${file}.ts`]())
  return loaded.get(file)!
}

export function NetworkFigure({ spec }: { spec: NetworkSpec }) {
  return <PanelFigure spec={spec} load={load} />
}

type Load = (view: string) => Promise<{ views: Views }>
/** The same shell for another course (../database/DatabaseFigure.tsx): only where the views come from differs. */
export function PanelFigure({ spec, load }: { spec: NetworkSpec; load: Load }) {
  return isScene(spec) ? <Scene spec={spec} load={load} /> : <One spec={spec} load={load} />
}

function One({ spec, load, play, onEnd }: { spec: Figure; load: Load; play?: boolean; onEnd?: () => void }) {
  const view = use(load(spec.view)).views[spec.view.split('/')[1]]
  return <ViewFigure spec={spec} view={view} play={play} onEnd={onEnd} />
}

const NONE: Figure[] = []

function Scene({ spec, load }: { spec: NetworkScene; load: Load }) {
  const acts = spec.scenes ?? NONE
  const [at, setAt] = useState(0)
  const [seen, setSeen] = useState<number[]>([])
  // The reader chose this act, or the one before it ended: it starts by itself.
  const [play, setPlay] = useState(false)
  const quiet = useFiguresPaused()
  const reduced = usePrefersReduced()
  const bar = useRef<HTMLDivElement>(null)
  const open = useCallback(
    (i: number) => {
      setAt(i)
      setPlay(!quiet && !reduced)
      const tab = bar.current?.children[i] as HTMLElement | undefined
      // Scroll the bar alone, never the page.
      if (tab) bar.current!.scrollTo({ left: tab.offsetLeft - bar.current!.clientWidth / 2 + tab.offsetWidth / 2, behavior: reduced ? 'auto' : 'smooth' })
      return tab
    },
    [quiet, reduced],
  )
  const end = useCallback(() => {
    setSeen((s) => (s.includes(at) ? s : [...s, at]))
    if (at < acts.length - 1) {
      // The next act is on its way while the reader still looks at this one.
      void load(acts[at + 1].view)
      open(at + 1)
    }
  }, [at, acts, open, load])
  const key = (e: KeyboardEvent) => {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: acts.length - 1 }[e.key]
    if (to === undefined || !acts[to]) return
    e.preventDefault()
    open(to)?.focus()
  }
  if (!acts.length) return null
  return (
    <section className="nt-scene" aria-label={spec.title}>
      <div className="nt-acts" role="tablist" aria-label="Parts of this animation" ref={bar} onKeyDown={key}>
        {acts.map((a, i) => (
          <button key={a.title} type="button" role="tab" aria-selected={i === at} tabIndex={i === at ? 0 : -1} className="nt-act" data-seen={seen.includes(i) || undefined} onClick={() => open(i)}>
            <span className="nt-act-n">{i + 1}</span>
            {a.title}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={acts[at].title}>
        <Suspense fallback={<div className="nt-wait" />}>
          <One key={at} spec={acts[at]} load={load} play={play} onEnd={end} />
        </Suspense>
      </div>
      {spec.hint && <p className="nt-hint">{spec.hint}</p>}
    </section>
  )
}
