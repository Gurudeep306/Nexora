/*
  The Project map read here in the browser (web-tree-sitter, fetched only
  now): from a set of files and, optionally, a run's events (the live path),
  or from a public GitHub project through the server (engines/map/repo.ts,
  R24's limits).
*/
import { useEffect, useId, useState, type FormEvent } from '../../adapters/react.ts'
import { translator } from '../../i18n/index.ts'
import type { EngineEvent } from '../../contracts.ts'
import { ProjectMap } from '../../engines/map/core/map.ts'
import { browserGrammars } from '../../engines/map/grammars.ts'
import { fetchRepo, RepoError } from '../../engines/map/repo.ts'
import type { Hop } from '../../engines/map/core/types.ts'
import { ProjectMapView, type ProjectMapViewProps } from './ProjectMapView.tsx'

type Read = { map: ProjectMap; hops: Hop[] }

export function LoadedMap({ files, events, ...view }: Omit<ProjectMapViewProps, 'map' | 'hops'> & { files: Record<string, string>; events?: readonly EngineEvent[] }) {
  const t = translator(view.lang)
  const [read, setRead] = useState<Read | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    ProjectMap.read({ files }, browserGrammars()).then(
      (map) => live && setRead({ map, hops: events ? map.flow(events).hops : [] }),
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [files, events])
  if (failed) return <p className="pm-quiet" role="alert">{t('eng.ui.map.read-failed')}</p>
  if (!read) return <p className="pm-quiet" role="status">{t('eng.ui.map.reading')}</p>
  return <ProjectMapView {...view} map={read.map} hops={read.hops} />
}

export function RepoMap({ lang, label, layout }: { lang: string; label: string; layout?: 'wide' | 'phone' }) {
  const t = translator(lang)
  const id = useId()
  const [url, setUrl] = useState('')
  const [state, setState] = useState<{ kind: 'idle' } | { kind: 'loading' } | { kind: 'error'; problem: string } | { kind: 'done'; files: Record<string, string>; skipped: number }>({ kind: 'idle' })
  const open = async (e: FormEvent) => {
    e.preventDefault()
    setState({ kind: 'loading' })
    try {
      const out = await fetchRepo(url.trim())
      setState({ kind: 'done', ...out })
    } catch (err) {
      setState({ kind: 'error', problem: err instanceof RepoError ? err.problem : 'unreachable' })
    }
  }
  return (
    <div className="pm">
      <form className="pm-repo" onSubmit={open} aria-label={`${t('eng.ui.map.repo.title')} · ${label}`}>
        <label htmlFor={id}>{t('eng.ui.map.repo.label')}</label>
        <div className="pm-repo-row">
          <input id={id} type="url" inputMode="url" required placeholder={t('eng.ui.map.repo.placeholder')} value={url} onChange={(e) => setUrl(e.target.value)} autoComplete="off" spellCheck={false} />
          <button type="submit" className="ev-btn" data-primary="true" disabled={state.kind === 'loading'}>
            {t('eng.ui.map.repo.open')}
          </button>
        </div>
        {state.kind === 'loading' && <p className="pm-quiet" role="status">{t('eng.ui.map.repo.loading')}</p>}
        {state.kind === 'error' && <p className="pm-error" role="alert">{t(`eng.ui.map.repo.${state.problem}`)}</p>}
        {state.kind === 'done' && <p className="pm-quiet" role="status">{t('eng.ui.map.repo.read', { n: Object.keys(state.files).length, skipped: state.skipped })}</p>}
      </form>
      {state.kind === 'done' && <LoadedMap files={state.files} lang={lang} label={label} layout={layout} />}
    </div>
  )
}
