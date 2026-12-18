/*
  The Ink Solve run history (04-practice-gate.md §2.3.5): one entry per Run or
  Submit, kept for the session in sessionStorage (last 30 per problem). The
  page calls the hook; the Output tab (InkOutput.tsx) draws the entries.
*/
import { useEffect, useRef, useState } from 'react'
import type { JudgeResponse, RunResult } from '@/components/solve/types'
import { judgeWords, runWords, type VerdictWords } from './verdictWords'

export interface RunEntry {
  id: number
  kind: 'run' | 'submit'
  at: number
  words: VerdictWords
  stdout: string
  stderr: string
  /** Judge cases, for a submit. */
  cases?: { label: string; passed: boolean; verdict: string; timeMs: number }[]
}

const CAP = 30
const MAX_TEXT = 200_000

const keyOf = (problemKey: string) => `ink:solve:runs:${problemKey}`

function load(problemKey: string): RunEntry[] {
  try {
    const raw = sessionStorage.getItem(keyOf(problemKey))
    const list = raw ? (JSON.parse(raw) as RunEntry[]) : []
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function save(problemKey: string, list: RunEntry[]) {
  try {
    sessionStorage.setItem(keyOf(problemKey), JSON.stringify(list.slice(0, CAP)))
  } catch {
    /* full or private: the history lives in this tab only */
  }
}

const clip = (s: string | undefined | null) => {
  const t = s ?? ''
  return t.length > MAX_TEXT ? `${t.slice(0, MAX_TEXT)}\n… (cut: the rest is longer than this page keeps)` : t
}

/** Keeps the history in step with the page's latest run and judge results. */
export function useRunHistory(problemKey: string, run: { result: RunResult | null; expected?: string; label?: string }, judge: JudgeResponse | null): RunEntry[] {
  const [list, setList] = useState<RunEntry[]>(() => load(problemKey))
  const seenRun = useRef<RunResult | null>(null)
  const seenJudge = useRef<JudgeResponse | null>(null)

  // A different problem: its own history.
  const [key, setKey] = useState(problemKey)
  if (key !== problemKey) {
    setKey(problemKey)
    setList(load(problemKey))
  }

  useEffect(() => {
    const r = run.result
    if (!r || r === seenRun.current) return
    seenRun.current = r
    const entry: RunEntry = { id: Date.now(), kind: 'run', at: Date.now(), words: runWords(r, run.expected, run.label), stdout: clip(r.output), stderr: clip(r.error ? `${r.error}${r.stderr ? `\n${r.stderr}` : ''}` : r.stderr) }
    setList((prev) => {
      const next = [entry, ...prev].slice(0, CAP)
      save(problemKey, next)
      return next
    })
  }, [run.result, run.expected, run.label, problemKey])

  useEffect(() => {
    const j = judge
    if (!j || j === seenJudge.current) return
    seenJudge.current = j
    const failed = j.results.find((c) => !c.passed)
    const entry: RunEntry = {
      id: Date.now() + 1,
      kind: 'submit',
      at: Date.now(),
      words: judgeWords(j),
      stdout: clip(failed?.actual ?? ''),
      stderr: clip(j.compileError || failed?.stderr || ''),
      cases: j.results.map((c) => ({ label: c.label, passed: c.passed, verdict: c.verdict, timeMs: c.timeMs })),
    }
    setList((prev) => {
      const next = [entry, ...prev].slice(0, CAP)
      save(problemKey, next)
      return next
    })
  }, [judge, problemKey])

  return list
}

