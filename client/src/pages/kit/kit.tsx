/*
  The /kit gallery's building blocks (docs/redesign/01 §14.5). A section is one
  heading with its demos; a demo is a titled block; a state grid labels each
  cell with the state it shows. Static demos only: no API, fake rows made here.
*/
import { createContext, useContext, useId, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function KitSection({
  title,
  intro,
  source,
  children,
}: {
  title: string
  /** One sentence: the part's job. */
  intro?: ReactNode
  /** Where the code came from and its licence. */
  source?: ReactNode
  children: ReactNode
}) {
  const id = useId()
  return (
    <section className="kit-section" aria-labelledby={id}>
      <header className="kit-section-head">
        <h1 id={id} className="kit-section-title">
          {title}
        </h1>
        {intro && <p className="kit-section-intro">{intro}</p>}
        {source && <p className="kit-section-source">{source}</p>}
      </header>
      {children}
    </section>
  )
}

export function Demo({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  const id = useId()
  return (
    <div className={cn('kit-demo', className)} role="group" aria-labelledby={id}>
      <h2 id={id} className="kit-demo-title">
        {title}
      </h2>
      <div className="kit-demo-body">{children}</div>
    </div>
  )
}

/** A wrapping row of examples. */
export function Row({ children, className, align = 'center' }: { children: ReactNode; className?: string; align?: 'center' | 'start' }) {
  return (
    <div className={cn('kit-row', className)} data-align={align}>
      {children}
    </div>
  )
}

/** A grid of labelled cells: one state (or variant) per cell. */
export function StateGrid({ children, min = 160 }: { children: ReactNode; min?: number }) {
  return (
    <div className="kit-grid" style={{ ['--kit-min' as string]: `${min}px` }}>
      {children}
    </div>
  )
}

export function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="kit-cell">
      <span className="kit-cell-label">{label}</span>
      <div className="kit-cell-body">{children}</div>
    </div>
  )
}

/** A short note under a demo, for what a still picture cannot show (hover, keys). */
export function Note({ children }: { children: ReactNode }) {
  return <p className="kit-note">{children}</p>
}

/** The gallery's chosen mode, for demos that print numbers per mode. */
export const KitModeContext = createContext<'dark' | 'light'>('dark')
export function useKitMode() {
  return useContext(KitModeContext)
}
