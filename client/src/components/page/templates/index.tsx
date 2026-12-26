/*
  The seven page templates (docs/redesign/02-shell.md §20). Every page in
  plans 03–06 picks one; the template sets widths, margins and regions, the
  page fills them. Each exports a skeleton with the same layout, so loading
  never shifts the page. Widths and rhythm: research/08 §2.1 and D17.

    Index      lists and catalogues          1120 (narrow 720, column 640)
    Book       a course or subject home      760 main + 280 rail, gap 48
    Reader     a lesson (thin wrapper)       240 · 680 · 220 (≥1440 264 · 680 · 220)
    Stage      full-bleed media              no max; the stage colour in both modes
    Workbench  tools with panes              full window; panes become tabs on phones
    Ledger     tables and records            1440
    Dashboard  home and report pages         1280, 12 columns, gutter 24
*/
import { PageWait } from '@/components/page/Loading'
import { useState, type ReactNode } from 'react'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/sc/resizable'
import { Segmented } from '@/components/sc/segmented'
import { Skeleton } from '@/components/sc/skeleton'
import { useViewport } from '@/components/shell/useViewport'
import { useDefaultLayout } from 'react-resizable-panels'
import { PageHeaderSkeleton } from '../PageHeader'
import { cn } from '@/lib/utils'

/* ── shared skeleton rows ─────────────────────────────────────────────────── */

function Rows({ n = 6, h = 40 }: { n?: number; h?: number }) {
  return (
    <div className="tpl-skel-rows" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <Skeleton key={i} className="tpl-skel-row" style={{ blockSize: h }} />
      ))}
    </div>
  )
}

function Loading({ children, label = 'Loading' }: { children: ReactNode; label?: string }) {
  return (
    <div role="status" aria-label={label} aria-busy="true">
      <PageWait />
      {children}
    </div>
  )
}

/* ── Index ────────────────────────────────────────────────────────────────── */

export function IndexTemplate({ header, toolbar, children, variant = 'default', className }: { header?: ReactNode; toolbar?: ReactNode; children: ReactNode; variant?: 'default' | 'narrow' | 'column' | 'course'; className?: string }) {
  return (
    <div className={cn('tpl tpl-index', className)} data-variant={variant}>
      {header}
      {toolbar && <div className="tpl-toolbar">{toolbar}</div>}
      <div className="tpl-body">{children}</div>
    </div>
  )
}
IndexTemplate.Skeleton = function IndexSkeleton({ variant = 'default' }: { variant?: 'default' | 'narrow' | 'column' | 'course' }) {
  return (
    <Loading>
      <div className="tpl tpl-index" data-variant={variant}>
        <PageHeaderSkeleton />
        <div className="tpl-toolbar"><Skeleton className="tpl-skel-bar" /></div>
        <Rows n={8} />
      </div>
    </Loading>
  )
}

/* ── Book ─────────────────────────────────────────────────────────────────── */

export function BookTemplate({ header, rail, children, className }: { header?: ReactNode; rail?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn('tpl tpl-book', className)}>
      {header}
      <div className="tpl-book-grid">
        <div className="tpl-book-main">{children}</div>
        {rail && <aside className="tpl-book-rail" aria-label="Next and progress">{rail}</aside>}
      </div>
    </div>
  )
}
BookTemplate.Skeleton = function BookSkeleton() {
  return (
    <Loading>
      <div className="tpl tpl-book">
        <PageHeaderSkeleton tabs />
        <div className="tpl-book-grid">
          <div className="tpl-book-main"><Rows n={7} h={56} /></div>
          <div className="tpl-book-rail"><Rows n={3} h={72} /></div>
        </div>
      </div>
    </Loading>
  )
}

/* ── Reader (thin: the reader keeps its own code, styles/reader.css) ──────── */

export function ReaderTemplate({ left, right, children, className }: { left?: ReactNode; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn('tpl tpl-reader', className)}>
      {left && <aside className="tpl-reader-left" aria-label="Lessons">{left}</aside>}
      <article className="tpl-reader-col">{children}</article>
      {right && <aside className="tpl-reader-right" aria-label="On this page">{right}</aside>}
    </div>
  )
}
ReaderTemplate.Skeleton = function ReaderSkeleton() {
  return (
    <Loading>
      <div className="tpl tpl-reader">
        <div className="tpl-reader-left"><Rows n={8} h={28} /></div>
        <div className="tpl-reader-col"><PageHeaderSkeleton /><Rows n={10} h={18} /></div>
        <div className="tpl-reader-right"><Rows n={5} h={20} /></div>
      </div>
    </Loading>
  )
}

/* ── Stage ────────────────────────────────────────────────────────────────── */

export function StageTemplate({ header, stage, controls, className }: { header?: ReactNode; stage: ReactNode; controls?: ReactNode; className?: string }) {
  return (
    <div className={cn('tpl tpl-stage', className)}>
      {header && <div className="tpl-stage-head">{header}</div>}
      <div className="tpl-stage-media">{stage}</div>
      {controls && <div className="tpl-stage-controls">{controls}</div>}
    </div>
  )
}
StageTemplate.Skeleton = function StageSkeleton() {
  return (
    <Loading>
      <div className="tpl tpl-stage">
        <div className="tpl-stage-head"><Skeleton className="tpl-skel-bar" /></div>
        <div className="tpl-stage-media" />
        <div className="tpl-stage-controls"><Skeleton className="tpl-skel-bar" /></div>
      </div>
    </Loading>
  )
}

/* ── Workbench ────────────────────────────────────────────────────────────── */

export interface WorkbenchPane {
  id: string
  label: string
  content: ReactNode
  /** Starting size in percent. */
  size?: number
  minSize?: number
}

/**
 * Resizable panes on wider screens (react-resizable-panels 4, MIT, sizes
 * remembered per device and per breakpoint); on phones the panes become tabs
 * (Statement · Code · Result).
 */
export function WorkbenchTemplate({ id, toolbar, panes, className }: { id: string; toolbar?: ReactNode; panes: WorkbenchPane[]; className?: string }) {
  const viewport = useViewport()
  const phone = viewport === 'phone'
  const [tab, setTab] = useState(panes[0]?.id ?? '')
  const layout = useDefaultLayout({ id: `nexora:wb:${id}:${viewport}`, panelIds: panes.map((p) => p.id), storage: typeof localStorage !== 'undefined' ? localStorage : undefined })
  return (
    <div className={cn('tpl tpl-workbench', className)}>
      {toolbar && <div className="tpl-wb-toolbar">{toolbar}</div>}
      {phone ? (
        <div className="tpl-wb-tabs">
          <Segmented label="Panes" value={tab} onValueChange={setTab} options={panes.map((p) => ({ value: p.id, label: p.label }))} />
          {panes.map((p) => (
            <section key={p.id} className="tpl-wb-pane" hidden={p.id !== tab} aria-label={p.label}>
              {p.content}
            </section>
          ))}
        </div>
      ) : (
        <ResizablePanelGroup className="tpl-wb-group" orientation="horizontal" defaultLayout={layout.defaultLayout} onLayoutChanged={layout.onLayoutChanged}>
          {panes.map((p, i) => (
            <WorkbenchPanel key={p.id} pane={p} first={i === 0} />
          ))}
        </ResizablePanelGroup>
      )}
    </div>
  )
}

function WorkbenchPanel({ pane, first }: { pane: WorkbenchPane; first: boolean }) {
  return (
    <>
      {!first && <ResizableHandle />}
      <ResizablePanel id={pane.id} defaultSize={pane.size} minSize={pane.minSize ?? 15}>
        <section className="tpl-wb-pane" aria-label={pane.label}>
          {pane.content}
        </section>
      </ResizablePanel>
    </>
  )
}
WorkbenchTemplate.Skeleton = function WorkbenchSkeleton() {
  return (
    <Loading>
      <div className="tpl tpl-workbench">
        <div className="tpl-wb-toolbar"><Skeleton className="tpl-skel-bar" /></div>
        <div className="tpl-wb-skel">
          <div className="tpl-wb-pane"><Rows n={8} h={18} /></div>
          <div className="tpl-wb-pane"><Rows n={12} h={18} /></div>
        </div>
      </div>
    </Loading>
  )
}

/* ── Ledger ───────────────────────────────────────────────────────────────── */

export function LedgerTemplate({ header, toolbar, pager, children, className }: { header?: ReactNode; toolbar?: ReactNode; pager?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn('tpl tpl-ledger', className)}>
      {header}
      {toolbar && <div className="tpl-toolbar">{toolbar}</div>}
      <div className="tpl-ledger-table" data-scroll="panel">
        {children}
      </div>
      {pager && <div className="tpl-ledger-pager">{pager}</div>}
    </div>
  )
}
LedgerTemplate.Skeleton = function LedgerSkeleton() {
  return (
    <Loading>
      <div className="tpl tpl-ledger">
        <PageHeaderSkeleton />
        <div className="tpl-toolbar"><Skeleton className="tpl-skel-bar" /></div>
        <Rows n={10} />
      </div>
    </Loading>
  )
}

/* ── Dashboard / Planner ──────────────────────────────────────────────────── */

export function DashboardTemplate({ header, children, className }: { header?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn('tpl tpl-dashboard', className)}>
      {header}
      <div className="tpl-dash-grid">{children}</div>
    </div>
  )
}

/** A dashboard section: a heading and its content, spanning 4, 6, 8 or 12 of the 12 columns. */
export function DashboardSection({ title, span = 12, children, className }: { title?: ReactNode; span?: 3 | 4 | 6 | 8 | 9 | 12; children: ReactNode; className?: string }) {
  return (
    <section className={cn('tpl-dash-section', className)} data-span={span}>
      {title && <h2 className="tpl-dash-title">{title}</h2>}
      {children}
    </section>
  )
}
DashboardTemplate.Skeleton = function DashboardSkeleton() {
  return (
    <Loading>
      <div className="tpl tpl-dashboard">
        <PageHeaderSkeleton />
        <div className="tpl-dash-grid">
          <div className="tpl-dash-section" data-span={8}><Rows n={4} h={56} /></div>
          <div className="tpl-dash-section" data-span={4}><Rows n={3} h={56} /></div>
          <div className="tpl-dash-section" data-span={12}><Rows n={3} /></div>
        </div>
      </div>
    </Loading>
  )
}
