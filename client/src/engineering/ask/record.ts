/*
  Answers from the record first (FEATURES.md Part D, RISKS.md R9): a question
  about why something happened, or what just happened, is answered from the
  engines' own record, the same links the Why panel shows, without any AI.
  Anything else goes to Guru on the server.

  Pure: no React, no engines.
*/
import type { EngineEvent } from '../contracts.ts'
import type { Translator } from '../i18n/t.ts'
import { eventLine } from '../views/run.ts'
import { lineText, whyChain, type Rules, type WhyLink } from '../views/why/chain.ts'

export type Intent = 'why' | 'what' | 'other'

/* "Why", in English, Hinglish and Hindi. */
const WHY = /\b(why|how come|kyu|kyun|kyon|kyo|kyunki|kaise hua)\b|क्यों|क्यूँ|क्यूं|कैसे हुआ/i
/* "What happened here": a question about this step or this event, not about an idea in general. */
const WHAT = /\b(what|kya|which)\b[^?]*\b(happen(ed|ing|s)?|hua|ho raha|just|this|that|here|now|abhi|yeh|ye|step|event|mean[st]?)\b|क्या\s+(हुआ|हो रहा)|यह क्या|ये क्या/i
/* A question about an idea in general ("what is idempotency?") is Guru's, not the record's. */
const GENERAL = /\b(what is an?|what are|what's an?|kya hota hai|kya hai)\b(?![^?]*\b(this|that|here|yeh|ye)\b)/i

/** What kind of question it is, from the words alone. */
export function intentOf(question: string): Intent {
  const q = question.trim()
  if (WHY.test(q)) return 'why'
  if (GENERAL.test(q)) return 'other'
  if (WHAT.test(q)) return 'what'
  return 'other'
}

export interface RecordAnswer {
  /** The event asked about, in words. */
  asked: string
  /** The answer, one line per link (newest first for "why"). */
  lines: string[]
}

function linkLine(t: Translator, events: readonly EngineEvent[], files: Readonly<Record<string, string>>, link: WhyLink): string {
  switch (link.kind) {
    case 'event':
      return eventLine(t, events[link.seq])
    case 'line': {
      const code = lineText(files, link.ref)
      const where = t('eng.ui.why.line', { file: link.ref.file, line: link.ref.line })
      return code ? `${where}: ${code}` : where
    }
    case 'rule':
      return link.source ? `${t(`eng.rule.${link.rule}`)} (${t('eng.ui.why.source', { title: link.source.title })})` : t(`eng.rule.${link.rule}`)
    case 'action':
      return t('eng.ui.why.action', { n: link.action })
  }
}

/**
 * The record's answer to a "why" or "what happened" question about event
 * `seq`, or null when the record can't answer it (another kind of question,
 * or nothing selected).
 */
export function answerFromRecord(t: Translator, question: string, events: readonly EngineEvent[], seq: number | undefined, files: Readonly<Record<string, string>>, rules: Rules = {}): RecordAnswer | null {
  const intent = intentOf(question)
  if (intent === 'other' || seq === undefined) return null
  const e = events[seq]
  if (!e || e.seq !== seq) return null
  const asked = eventLine(t, e)
  if (intent === 'what') {
    const lines = [asked]
    if (e.at) lines.push(linkLine(t, events, files, { kind: 'line', ref: e.at, seq }))
    return { asked, lines }
  }
  const chain = whyChain(events, seq, rules)
  return { asked, lines: chain.map((l) => linkLine(t, events, files, l)) }
}
