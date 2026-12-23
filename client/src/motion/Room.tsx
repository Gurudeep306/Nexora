/*
  Room for a drawing that grows as it plays (a list of strings, a table that
  gains rows). Figures play by themselves when they come on screen
  (inView.ts), so a drawing must never push the page under it: the tallest
  step is laid out unseen in the same place and holds the height.
*/
import type { ReactNode } from 'react'

export function Room({ most, children }: { /** The tallest step's drawing. */ most: ReactNode; children: ReactNode }) {
  return (
    <div className="nm-room">
      {children}
      <div className="nm-room-most" aria-hidden="true" inert>
        {most}
      </div>
    </div>
  )
}
