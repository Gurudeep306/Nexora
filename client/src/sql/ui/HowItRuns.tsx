/* The reader's own query, one clause after another, drawn by the same code as the figures of the lessons (motion/sql/lens.ts). */
import { useMemo } from 'react'
import { ViewFigure } from '@/motion/compiler/CompilerFigure'
import { lens } from '@/motion/sql/lens'
import '@/motion/sql/sql.css'
import type { Trace } from '../lens/trace.ts'

export default function HowItRuns({ trace }: { trace: Trace }) {
  const view = useMemo(() => ({ make: () => lens(trace, { rows: 12 }) }), [trace])
  return <ViewFigure spec={{ title: 'How this query runs', hint: 'The coloured part of the query is the step on the stage. Grey parts have run.' }} view={view} play />
}
