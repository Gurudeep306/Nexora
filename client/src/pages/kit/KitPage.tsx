/*
  /kit — the Nexora Ink staff gallery (docs/redesign/01 §14.5).

  One page where staff and agents see every token and every kit part in every
  state, in both modes, at phone width. It always renders in Ink: while it is
  open it sets <html data-ui="ink"> (and the chosen mode, reduced motion) and
  puts the old values back when it closes, so it works before the switch is on.

  The state lives in the address, so a link reproduces a view:
    /kit?section=button&mode=light&w=360&rm=1&grid=1
  scripts/redesign/kit-shots.cjs reads the section list from the page
  ([data-kit-link]) and pictures the frame ([data-kit-frame]).
*/
import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSite } from '@/context/SiteContext'
import { Button } from '@/components/sc/button'
import { Segmented } from '@/components/sc/segmented'
import { Switch } from '@/components/sc/switch'
import { Skeleton } from '@/components/sc/skeleton'
import { NativeSelect, NativeSelectOption, NativeSelectOptGroup } from '@/components/sc/native-select'
import { EmptyState } from '@/components/sc/empty-state'
import { KIT_GROUPS, KIT_SECTIONS, findSection } from './registry'
import { KitModeContext } from './kit'
import './kit.css'

type Mode = 'dark' | 'light'
type Width = 'full' | '768' | '360'

function useHtmlAttrs(attrs: Record<string, string | null>) {
  // Set before paint so the first picture is already right; restore on leave.
  useLayoutEffect(() => {
    const html = document.documentElement
    const before: Record<string, string | null> = {}
    for (const [k, v] of Object.entries(attrs)) {
      before[k] = html.getAttribute(k)
      if (v == null) html.removeAttribute(k)
      else html.setAttribute(k, v)
    }
    return () => {
      for (const [k, v] of Object.entries(before)) {
        if (v == null) html.removeAttribute(k)
        else html.setAttribute(k, v)
      }
    }
  }, [JSON.stringify(attrs)]) // eslint-disable-line react-hooks/exhaustive-deps
}

export default function KitPage() {
  const { status, loading, isStaff } = useSite()
  useHtmlAttrs({ 'data-ui': 'ink' })
  if (loading && !status) {
    return (
      <div className="kit-loading" aria-busy="true" aria-label="Loading the gallery">
        <div className="kit-loading-list">
          {Array.from({ length: 12 }, (_, i) => (
            <Skeleton key={i} className="kit-loading-line" />
          ))}
        </div>
      </div>
    )
  }
  if (!isStaff) {
    return (
      <main className="kit-denied">
        <EmptyState kind="denied" as="h1" action={<Button render={<a href="/" />} nativeButton={false}>Go home</Button>} />
      </main>
    )
  }
  return <KitGallery />
}

function KitGallery() {
  const [params, setParams] = useSearchParams()
  const sectionId = params.get('section') ?? KIT_SECTIONS[0].id
  const section = findSection(sectionId) ?? KIT_SECTIONS[0]
  const mode: Mode = params.get('mode') === 'light' ? 'light' : params.get('mode') === 'dark' ? 'dark' : initialMode()
  const width: Width = params.get('w') === '360' ? '360' : params.get('w') === '768' ? '768' : 'full'
  const reduced = params.get('rm') === '1'
  const grid = params.get('grid') === '1'
  const [copied, setCopied] = useState(false)

  useHtmlAttrs({ 'data-ui': 'ink', 'data-mode': mode, 'data-reduce-motion': reduced ? 'on' : null })

  const set = (k: string, v: string | null) => {
    const next = new URLSearchParams(params)
    if (v == null) next.delete(k)
    else next.set(k, v)
    setParams(next, { replace: k !== 'section' })
  }

  useEffect(() => {
    document.title = `${section.title} · Kit · NexoraGuru`
  }, [section.title])

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(t)
  }, [copied])

  const Section = section.Component
  const frameStyle = useMemo(() => (width === 'full' ? undefined : { inlineSize: `${width}px` }), [width])

  return (
    <div className="kit-page">
      <nav className="kit-nav" aria-label="Kit sections">
        <p className="kit-brand">Nexora Ink kit</p>
        {KIT_GROUPS.map((g) => (
          <div key={g} className="kit-nav-group">
            <p className="kit-nav-heading">{g}</p>
            <ul>
              {KIT_SECTIONS.filter((s) => s.group === g).map((s) => (
                <li key={s.id}>
                  <a
                    href={`?${new URLSearchParams({ ...Object.fromEntries(params), section: s.id })}`}
                    data-kit-link={s.id}
                    aria-current={s.id === section.id ? 'page' : undefined}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey) return
                      e.preventDefault()
                      set('section', s.id)
                      window.scrollTo(0, 0)
                    }}
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="kit-main">
        <header className="kit-header">
        <div className="kit-toolbar" role="toolbar" aria-label="Gallery controls">
          <div className="kit-picker">
            <NativeSelect aria-label="Section" value={section.id} onChange={(e) => set('section', e.target.value)}>
              {KIT_GROUPS.map((g) => (
                <NativeSelectOptGroup key={g} label={g}>
                  {KIT_SECTIONS.filter((s) => s.group === g).map((s) => (
                    <NativeSelectOption key={s.id} value={s.id}>
                      {s.title}
                    </NativeSelectOption>
                  ))}
                </NativeSelectOptGroup>
              ))}
            </NativeSelect>
          </div>
          <Segmented
            label="Mode"
            size="sm"
            value={mode}
            onValueChange={(v) => set('mode', v)}
            options={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
          />
          <Segmented
            label="Width"
            size="sm"
            value={width}
            onValueChange={(v) => set('w', v === 'full' ? null : v)}
            options={[
              { value: 'full', label: 'Full' },
              { value: '768', label: '768' },
              { value: '360', label: '360' },
            ]}
          />
          <label className="kit-toggle">
            <Switch checked={reduced} onCheckedChange={(v) => set('rm', v ? '1' : null)} />
            Reduced motion
          </label>
          <label className="kit-toggle">
            <Switch checked={grid} onCheckedChange={(v) => set('grid', v ? '1' : null)} />
            Grid
          </label>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              void navigator.clipboard?.writeText(window.location.href).then(() => setCopied(true))
            }}
          >
            {copied ? 'Copied' : 'Copy link'}
          </Button>
          <span className="sr-only" aria-live="polite">
            {copied ? 'Link copied' : ''}
          </span>
        </div>
        </header>
        <main className="kit-stage">
          <div className="kit-frame" data-kit-frame={section.id} data-grid={grid || undefined} style={frameStyle}>
            <KitModeContext.Provider value={mode}>
              <Section />
            </KitModeContext.Provider>
          </div>
        </main>
      </div>
    </div>
  )
}

function initialMode(): Mode {
  return document.documentElement.getAttribute('data-mode') === 'light' ? 'light' : 'dark'
}
