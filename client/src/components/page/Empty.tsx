/*
  The page's empty state (docs/redesign/02-shell.md §21.1; Primer's blankslate,
  https://primer.style/product/ui-patterns/empty-states/, MIT; D23): no box,
  left-aligned in the content column, a 20px quiet glyph, one line saying what
  lives here, one sentence, one action. Built on the kit's EmptyState
  (components/sc/empty-state.tsx, on shadcn/ui's Empty slots, MIT).

    <Empty kind="first-use" title="No saved lessons yet" description="Save a lesson to find it here." action={…} />
    <Empty kind="no-results" query={q} onClear={reset} matches={[{ label: 'Graphs', href: '/courses/dsa/graphs' }]} />
    <Empty kind="cleared" />                         "You're all caught up."
    <Empty kind="off" />                             a section the admins switched off
*/
import type { ComponentProps } from 'react'
import { EmptyState } from '@/components/sc/empty-state'

export type EmptyProps = Omit<ComponentProps<typeof EmptyState>, 'align' | 'glyphSize'> & {
  /** Inside a panel or a sheet: centred, 24px glyph. */
  inPanel?: boolean
}

export function Empty({ inPanel = false, ...props }: EmptyProps) {
  return <EmptyState align={inPanel ? 'center' : 'start'} glyphSize={inPanel ? 24 : 20} {...props} />
}
