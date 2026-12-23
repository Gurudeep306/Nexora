import { createContext, useContext } from 'react'
import type { Outcome, Pick } from './testRules'

/** Set around the questions of a timed test (TimedTest.tsx); null around every other question. */
export interface TestState {
  phase: 'open' | 'running' | 'done'
  answers: Record<string, Pick>
  outcomes: Record<string, Outcome>
  record: (id: string, pick: Pick) => void
}
export const TestContext = createContext<TestState | null>(null)
export const useTest = () => useContext(TestContext)
