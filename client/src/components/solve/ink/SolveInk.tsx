/*
  Solve under Nexora Ink: the "Workspace" template (docs/redesign/04-practice-gate.md
  §2.3.1). One 48px strip (back, title, source, language, Run, Submit, layout,
  ⋯), then exactly three panes on react-resizable-panels 4 (MIT): Statement |
  Editor over Console. Sizes are remembered per device and per breakpoint
  (`ink:solve:layout:<viewport>`). The statement folds to a 32px strip, the
  console to its verdict strip, and a pane header's double-click (or its ⋯)
  zooms that pane to fill the workspace.

  Phones get one view at a time (Problem · Code · Tests) and a bottom bar with
  Run and Submit, within thumb reach (§2.3.9).

  The page (pages/SolvePage.tsx) keeps every piece of logic: this frame only
  places what it is given, so the old look and Ink share the same data and
  actions.
*/
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useDefaultLayout, usePanelRef } from 'react-resizable-panels'
import { Icon } from '@/components/icon/Icon'
import { SolveTimer } from './SolveTimer'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, LayoutPanelLeft, Maximize2, Minimize2, MoreHorizontal, Play, X } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/sc/resizable'
import { Segmented } from '@/components/sc/segmented'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/sc/dropdown-menu'
import { useViewport } from '@/components/shell/useViewport'
import { BackButton } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { VerdictWords } from './verdictWords'
import './solve-ink.css'

export type InkTab = 'tests' | 'output' | 'dryrun' | 'how'
export type InkPane = 'statement' | 'editor' | 'console'
type Preset = 'classic' | 'mirrored' | 'zen'

export interface InkMenuItem {
  label: string
  onSelect: () => void
  disabled?: boolean
  /** Starts a new group with this label. */
  group?: string
}

export interface SolveInkProps {
  /** The problem, for remembered per-problem state (console tab). */
  problemKey: string
  title: string
  /** "CF 1915C", "Learn", "Workshop". */
  source?: string
  /** A link or line after the title (Learn: "from Arrays · Prefix sums"). */
  meta?: ReactNode
  /** The contest bar, when solving inside a contest. */
  contestBar?: ReactNode
  language: ReactNode
  running: boolean
  submitting: boolean
  onRun: () => void
  onSubmit: () => void
  /** The strip's ⋯ menu. */
  menu: InkMenuItem[]
  statement: ReactNode
  editor: ReactNode
  /** The pinned verdict strip; null hides it. */
  verdict: VerdictWords | null
  /** Quiet text actions after a verdict ("Explain it back"). */
  verdictActions?: ReactNode
  onCloseVerdict: () => void
  tab: InkTab
  onTab: (t: InkTab) => void
  tabs: Record<InkTab, ReactNode>
  testCount?: number
  /** Sheets and dialogs that belong to the page (build mode, explain-back, …). */
  dialogs?: ReactNode
}

const TAB_LABEL: Record<InkTab, string> = { tests: 'Tests', output: 'Output', dryrun: 'Dry run', how: 'How it runs' }
const TAB_ORDER: InkTab[] = ['tests', 'output', 'dryrun', 'how']
const PRESETS: { id: Preset; label: string }[] = [
  { id: 'classic', label: 'Statement left' },
  { id: 'mirrored', label: 'Statement right' },
  { id: 'zen', label: 'Zen: statement and editor' },
]
const PRESET_KEY = 'ink:solve:preset'

function readPreset(): Preset {
  try {
    const v = localStorage.getItem(PRESET_KEY)
    return v === 'mirrored' || v === 'zen' ? v : 'classic'
  } catch {
    return 'classic'
  }
}

const storage = typeof localStorage !== 'undefined' ? localStorage : undefined

export function SolveInk(p: SolveInkProps) {
  const viewport = useViewport()
  const phone = viewport === 'phone'
  const [preset, setPresetState] = useState<Preset>(readPreset)
  const setPreset = (v: Preset) => {
    setPresetState(v)
    try {
      localStorage.setItem(PRESET_KEY, v)
    } catch {
      /* private mode: this visit only */
    }
  }
  const [zoom, setZoom] = useState<InkPane | null>(null)
  const toggleZoom = useCallback((pane: InkPane) => setZoom((z) => (z === pane ? null : pane)), [])

  // Esc leaves a zoomed pane (when no menu or sheet has it).
  useEffect(() => {
    if (!zoom) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) setZoom(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [zoom])

  const strip = <Strip {...p} phone={phone} preset={preset} onPreset={setPreset} />

  return (
    <div className="sv" data-viewport={viewport}>
      <h1 className="sr-only">{p.title}</h1>
      {p.contestBar}
      {strip}
      {p.dialogs}
      {phone ? (
        <PhoneViews {...p} />
      ) : (
        <DesktopPanes {...p} viewport={viewport} preset={preset} zoom={zoom} onZoom={toggleZoom} />
      )}
    </div>
  )
}

/* ───── the strip ───── */

function Strip(p: SolveInkProps & { phone: boolean; preset: Preset; onPreset: (v: Preset) => void }) {
  return (
    <div className="sv-strip" role="toolbar" aria-label="Problem and code">
      {!p.phone && <BackButton />}
      <div className="sv-strip-title">
        <span className="sv-title" aria-hidden="true">
          {p.title}
        </span>
        {p.source && <span className="sv-source">{p.source}</span>}
        {p.meta && <span className="sv-meta">{p.meta}</span>}
      </div>
      <div className="sv-strip-actions">
        {!p.phone && <SolveTimer id={location.pathname} />}
        <span className="sv-lang">{p.language}</span>
        {!p.phone && (
          <>
            <Button variant="secondary" size="sm" onClick={p.onRun} disabled={p.running || p.submitting} aria-label="Run on the selected test (Ctrl+Enter)">
              <Icon icon={Play} size={16} aria-hidden="true" /> {p.running ? 'Running…' : 'Run'}
            </Button>
            <Button variant="primary" size="sm" onClick={p.onSubmit} disabled={p.running || p.submitting} aria-label="Submit to the judge (Ctrl+Shift+Enter)">
              {p.submitting ? 'Judging…' : 'Submit'}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Layout" />}>
                <Icon icon={LayoutPanelLeft} size={16} aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="sv-menu">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Layout</DropdownMenuLabel>
                  <DropdownMenuRadioGroup value={p.preset} onValueChange={(v) => p.onPreset(v as Preset)}>
                    {PRESETS.map((x) => (
                      <DropdownMenuRadioItem key={x.id} value={x.id}>
                        {x.label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
        <MoreMenu items={p.menu} label="More: sets, contests and keys" />
      </div>
    </div>
  )
}

function MoreMenu({ items, label }: { items: InkMenuItem[]; label: string }) {
  if (!items.length) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={label} />}>
        <Icon icon={MoreHorizontal} size={16} aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="sv-menu">
        {items.map((it, i) => (
          <MenuRow key={`${it.label}-${i}`} item={it} first={i === 0} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function MenuRow({ item, first }: { item: InkMenuItem; first: boolean }) {
  return (
    <>
      {item.group && !first && <DropdownMenuSeparator />}
      {item.group && (
        <DropdownMenuGroup>
          <DropdownMenuLabel>{item.group}</DropdownMenuLabel>
        </DropdownMenuGroup>
      )}
      <DropdownMenuItem onClick={item.onSelect} disabled={item.disabled}>
        {item.label}
      </DropdownMenuItem>
    </>
  )
}

/* ───── desktop and tablet: three panes ───── */

function DesktopPanes(p: SolveInkProps & { viewport: string; preset: Preset; zoom: InkPane | null; onZoom: (pane: InkPane) => void }) {
  const outer = useDefaultLayout({ id: `ink:solve:layout:${p.viewport}:${p.preset}`, panelIds: ['statement', 'work'], storage })
  const inner = useDefaultLayout({ id: `ink:solve:layout:${p.viewport}:work`, panelIds: ['editor', 'console'], storage })
  const statementRef = usePanelRef()
  const consoleRef = usePanelRef()
  const [statementFolded, setStatementFolded] = useState(false)
  const [consoleFolded, setConsoleFolded] = useState(p.preset === 'zen')

  // A new verdict opens a folded console: it must be seen at once.
  const lastVerdict = useRef(p.verdict)
  useEffect(() => {
    if (p.verdict && p.verdict !== lastVerdict.current && consoleRef.current?.isCollapsed()) consoleRef.current.expand()
    lastVerdict.current = p.verdict
  }, [p.verdict, consoleRef])
  // Zen folds the console; the other presets open it again.
  useEffect(() => {
    if (p.preset === 'zen') consoleRef.current?.collapse()
    else if (consoleRef.current?.isCollapsed()) consoleRef.current.expand()
  }, [p.preset, consoleRef])

  if (p.zoom) {
    const body = p.zoom === 'statement' ? <StatementPane {...p} zoomed /> : p.zoom === 'editor' ? <EditorPane {...p} zoomed /> : <ConsolePane {...p} zoomed folded={false} onFold={() => undefined} />
    return <div className="sv-panes sv-zoomed">{body}</div>
  }

  const statement = (
    <ResizablePanel
      id="statement"
      panelRef={statementRef}
      defaultSize="40"
      minSize="22"
      collapsible
      collapsedSize={32}
      onResize={(s) => setStatementFolded(s.inPixels <= 40)}
    >
      {statementFolded ? (
        <button type="button" className="sv-fold" onClick={() => statementRef.current?.expand()} aria-label={`Show the problem statement: ${p.title}`}>
          <Icon icon={p.preset === 'mirrored' ? ChevronLeft : ChevronRight} size={16} aria-hidden="true" />
          <span className="sv-fold-text">{p.title}</span>
        </button>
      ) : (
        <StatementPane {...p} onFold={() => statementRef.current?.collapse()} />
      )}
    </ResizablePanel>
  )
  const work = (
    <ResizablePanel id="work" defaultSize="60" minSize="35">
      <ResizablePanelGroup orientation="vertical" defaultLayout={inner.defaultLayout} onLayoutChanged={inner.onLayoutChanged} className="sv-group">
        <ResizablePanel id="editor" defaultSize="62" minSize="20">
          <EditorPane {...p} />
        </ResizablePanel>
        <ResizableHandle aria-label="Resize editor and console" className="sv-sep" />
        <ResizablePanel
          id="console"
          panelRef={consoleRef}
          defaultSize="38"
          minSize="18"
          collapsible
          collapsedSize={36}
          onResize={(s) => setConsoleFolded(s.inPixels <= 44)}
        >
          <ConsolePane
            {...p}
            folded={consoleFolded}
            onFold={() => (consoleFolded ? consoleRef.current?.expand() : consoleRef.current?.collapse())}
          />
        </ResizablePanel>
      </ResizablePanelGroup>
    </ResizablePanel>
  )
  return (
    <ResizablePanelGroup
      key={p.preset}
      orientation="horizontal"
      defaultLayout={outer.defaultLayout}
      onLayoutChanged={outer.onLayoutChanged}
      className="sv-panes sv-group"
    >
      {p.preset === 'mirrored' ? work : statement}
      <ResizableHandle aria-label="Resize statement and editor" className="sv-sep" />
      {p.preset === 'mirrored' ? statement : work}
    </ResizablePanelGroup>
  )
}

function PaneHead({ label, onZoom, zoomed, children, extra }: { label: string; onZoom?: () => void; zoomed?: boolean; children?: ReactNode; extra?: ReactNode }) {
  return (
    <div className="sv-head" onDoubleClick={(e) => (e.target as HTMLElement).closest('button, a, [role="tab"]') ? undefined : onZoom?.()}>
      {children ?? <span className="sv-head-label">{label}</span>}
      <span className="sv-head-end">
        {extra}
        {onZoom && (
          <Button variant="ghost" size="icon-xs" onClick={onZoom} aria-label={zoomed ? `Restore the ${label.toLowerCase()}` : `Zoom the ${label.toLowerCase()}`} title={zoomed ? 'Restore (Esc)' : 'Zoom (double-click the header)'}>
            <Icon icon={zoomed ? Minimize2 : Maximize2} size={16} aria-hidden="true" />
          </Button>
        )}
      </span>
    </div>
  )
}

function StatementPane(p: SolveInkProps & { onZoom: (pane: InkPane) => void; zoomed?: boolean; onFold?: () => void }) {
  return (
    <section className="sv-pane" aria-label="Problem statement">
      <PaneHead
        label="Statement"
        zoomed={p.zoomed}
        onZoom={() => p.onZoom('statement')}
        extra={
          p.onFold && (
            <Button variant="ghost" size="icon-xs" onClick={p.onFold} aria-label="Fold the statement" title="Fold">
              <Icon icon={ChevronLeft} size={16} aria-hidden="true" />
            </Button>
          )
        }
      />
      <div className="sv-body sv-statement">{p.statement}</div>
    </section>
  )
}

function EditorPane(p: SolveInkProps & { onZoom: (pane: InkPane) => void; zoomed?: boolean }) {
  return (
    <section className="sv-pane sv-editor" aria-label="Code editor">
      {p.zoomed && <PaneHead label="Editor" zoomed onZoom={() => p.onZoom('editor')} />}
      <div className="sv-body sv-editor-body" onDoubleClick={undefined}>
        {p.editor}
      </div>
      {!p.zoomed && (
        <Button variant="ghost" size="icon-xs" className="sv-editor-zoom" onClick={() => p.onZoom('editor')} aria-label="Zoom the editor" title="Zoom the editor">
          <Icon icon={Maximize2} size={16} aria-hidden="true" />
        </Button>
      )}
    </section>
  )
}

function ConsolePane(p: SolveInkProps & { onZoom: (pane: InkPane) => void; zoomed?: boolean; folded: boolean; onFold: () => void }) {
  return (
    <section className="sv-pane sv-console" aria-label="Console" data-folded={p.folded || undefined}>
      {p.verdict && <VerdictStrip verdict={p.verdict} actions={p.verdictActions} onClose={p.onCloseVerdict} onOpen={p.folded ? p.onFold : undefined} />}
      {(!p.folded || !p.verdict) && (
        <PaneHead
          label="Console"
          zoomed={p.zoomed}
          onZoom={p.folded ? undefined : () => p.onZoom('console')}
          extra={
            !p.zoomed && (
              <Button variant="ghost" size="icon-xs" onClick={p.onFold} aria-label={p.folded ? 'Open the console' : 'Fold the console'} aria-expanded={!p.folded}>
                <Icon icon={p.folded ? ChevronUp : ChevronDown} size={16} aria-hidden="true" />
              </Button>
            )
          }
        >
          <ConsoleTabs tab={p.tab} onTab={(t) => (p.folded ? (p.onFold(), p.onTab(t)) : p.onTab(t))} testCount={p.testCount} />
        </PaneHead>
      )}
      {!p.folded && (
        <div className="sv-body sv-console-body" role="tabpanel" id={`sv-panel-${p.tab}`} aria-labelledby={`sv-tab-${p.tab}`}>
          {p.tabs[p.tab]}
        </div>
      )}
    </section>
  )
}

function ConsoleTabs({ tab, onTab, testCount }: { tab: InkTab; onTab: (t: InkTab) => void; testCount?: number }) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})
  const move = (dir: 1 | -1) => {
    const i = (TAB_ORDER.indexOf(tab) + dir + TAB_ORDER.length) % TAB_ORDER.length
    onTab(TAB_ORDER[i])
    refs.current[TAB_ORDER[i]]?.focus()
  }
  return (
    <div className="sv-tabs" role="tablist" aria-label="Console">
      {TAB_ORDER.map((t) => (
        <button
          key={t}
          ref={(el) => {
            refs.current[t] = el
          }}
          type="button"
          role="tab"
          id={`sv-tab-${t}`}
          aria-selected={tab === t}
          aria-controls={`sv-panel-${t}`}
          tabIndex={tab === t ? 0 : -1}
          className="sv-tab"
          onClick={() => onTab(t)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault()
              move(1)
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault()
              move(-1)
            }
          }}
        >
          {TAB_LABEL[t]}
          {t === 'tests' && testCount ? <span className="sv-tab-n">{testCount}</span> : null}
        </button>
      ))}
    </div>
  )
}

/* ───── the verdict strip (04 §1.6) ───── */

export function VerdictStrip({ verdict, actions, onClose, onOpen }: { verdict: VerdictWords; actions?: ReactNode; onClose: () => void; onOpen?: () => void }) {
  return (
    <div className="sv-verdict" data-tone={verdict.tone} role="status" aria-live="polite" aria-atomic="true">
      <span className="sv-verdict-dot" aria-hidden="true" />
      <span className="sv-verdict-title">{verdict.title}</span>
      {verdict.facts.map((f) => (
        <span key={f} className="sv-verdict-fact">
          {f}
        </span>
      ))}
      <span className="sv-verdict-end">
        {actions}
        {onOpen && (
          <button type="button" className="sv-link" onClick={onOpen}>
            Details
          </button>
        )}
        <Button variant="ghost" size="icon-xs" onClick={onClose} aria-label="Close the verdict">
          <Icon icon={X} size={16} aria-hidden="true" />
        </Button>
      </span>
    </div>
  )
}

/* ───── phone: one view at a time ───── */

type PhoneView = 'problem' | 'code' | 'tests'

function PhoneViews(p: SolveInkProps) {
  const [view, setView] = useState<PhoneView>('problem')
  // After Run or Submit the verdict shows over any view; "See tests" goes there.
  return (
    <div className="sv-phone">
      <div className="sv-phone-switch">
        <Segmented
          label="View"
          value={view}
          onValueChange={(v) => setView(v as PhoneView)}
          options={[
            { value: 'problem', label: 'Problem' },
            { value: 'code', label: 'Code' },
            { value: 'tests', label: 'Tests' },
          ]}
        />
      </div>
      <section className="sv-phone-view" hidden={view !== 'problem'} aria-label="Problem statement">
        {p.statement}
      </section>
      <section className="sv-phone-view sv-phone-code" hidden={view !== 'code'} aria-label="Code editor">
        {p.editor}
      </section>
      <section className="sv-phone-view" hidden={view !== 'tests'} aria-label="Console">
        <ConsoleTabs tab={p.tab} onTab={p.onTab} testCount={p.testCount} />
        <div className="sv-console-body" role="tabpanel" id={`sv-panel-${p.tab}`} aria-labelledby={`sv-tab-${p.tab}`}>
          {p.tabs[p.tab]}
        </div>
      </section>
      <div className="sv-phone-bar">
        {p.verdict && (
          <VerdictStrip
            verdict={p.verdict}
            onClose={p.onCloseVerdict}
            onOpen={view !== 'tests' ? () => setView('tests') : undefined}
          />
        )}
        <div className={cn('sv-phone-actions')}>
          <Button variant="secondary" onClick={p.onRun} disabled={p.running || p.submitting}>
            {p.running ? 'Running…' : 'Run'}
          </Button>
          <Button variant="primary" onClick={p.onSubmit} disabled={p.running || p.submitting}>
            {p.submitting ? 'Judging…' : 'Submit'}
          </Button>
        </div>
      </div>
    </div>
  )
}
