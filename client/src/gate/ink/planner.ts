/*
  The Ink planner's pure parts (docs/redesign/04 §3.10). The engine
  (gate/insights/planner.ts generatePlan) lays tasks on days; these place
  them after the member's own changes (a block done, or moved to another
  day, saved as `blocks` on GET/PUT /api/gate/me/plan), find what was missed
  ("Carried over", never a red pile), cut the plan into weeks and write the
  .ics file. No React, no network: tests/gate-ink-planner.test.js.
*/
import type { PlanDay, PlanTask } from '../insights/planner.ts'
import { planBlockId } from './home.ts'

export type SavedBlocks = Record<string, { done?: boolean; movedTo?: string }>

export interface Block {
  /** The server id, YYYY-MM-DD:<kind.subject.topic> (planBlockId), from the engine's own day. */
  id: string
  /** The day the engine put it on. */
  planned: string
  /** The day it is on now (moved, or planned). */
  date: string
  task: PlanTask
  done: boolean
}

/** Every block of the plan, placed on its day after the member's moves; date → blocks. */
export function placeBlocks(days: PlanDay[], saved: SavedBlocks | undefined): Map<string, Block[]> {
  const out = new Map<string, Block[]>()
  for (const d of days) {
    for (const task of d.tasks) {
      const id = planBlockId(d.date, task)
      const s = saved?.[id]
      const block: Block = { id, planned: d.date, date: s?.movedTo ?? d.date, task, done: !!s?.done }
      const list = out.get(block.date)
      if (list) list.push(block)
      else out.set(block.date, [block])
    }
  }
  return out
}

/** Blocks on days before `today` that are not done: they roll into today, oldest first. */
export function carriedOver(byDay: Map<string, Block[]>, today: string): Block[] {
  const out: Block[] = []
  for (const [date, blocks] of byDay) if (date < today) for (const b of blocks) if (!b.done) out.push(b)
  return out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
}

/** The `blocks` to save after one change (done, or a move; moving back home clears it). */
export function withBlock(saved: SavedBlocks | undefined, b: Block, patch: { done?: boolean; movedTo?: string }): SavedBlocks {
  const next: SavedBlocks = { ...(saved ?? {}) }
  const cur = { ...(next[b.id] ?? {}) }
  if (patch.done !== undefined) {
    if (patch.done) cur.done = true
    else delete cur.done
  }
  if (patch.movedTo !== undefined) {
    if (patch.movedTo === b.planned) delete cur.movedTo
    else cur.movedTo = patch.movedTo
  }
  if (Object.keys(cur).length) next[b.id] = cur
  else delete next[b.id]
  return next
}

const pad = (n: number) => String(n).padStart(2, '0')
/** YYYY-MM-DD of a date in UTC arithmetic (the plan's days are calendar days, not instants). */
function iso(d: Date): string {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}
function utc(dateIso: string): Date {
  return new Date(`${dateIso}T00:00:00Z`)
}
export function shiftDay(dateIso: string, n: number): string {
  const d = utc(dateIso)
  d.setUTCDate(d.getUTCDate() + n)
  return iso(d)
}

/** The Monday of the week holding `dateIso`. */
export function weekStart(dateIso: string): string {
  const d = utc(dateIso)
  return shiftDay(dateIso, -((d.getUTCDay() + 6) % 7))
}

/** The seven days of the week that starts on `monday`. */
export function weekDates(monday: string): string[] {
  return Array.from({ length: 7 }, (_, i) => shiftDay(monday, i))
}

/** A valid ?week= value (any day; normalised to its Monday), else null. */
export function parseWeek(v: string | null): string | null {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(utc(v).getTime()) || iso(utc(v)) !== v) return null
  return weekStart(v)
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** "Mon 15 Dec" (Indian order: day before month). */
export function dayLabel(dateIso: string, withYear = false): string {
  const d = utc(dateIso)
  return `${DAY_NAMES[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}${withYear ? ` ${d.getUTCFullYear()}` : ''}`
}

/** A block's one line: "OS · Deadlock", "Revise COA", "Full mock". */
export function blockTitle(t: PlanTask): string {
  if (t.kind === 'mock') return 'Full mock test'
  const where = t.topicName ? `${t.subjectName ?? t.subject ?? ''} · ${t.topicName}` : (t.subjectName ?? t.subject ?? 'Mixed')
  return t.kind === 'revise' ? `Revise ${where}` : where
}

const icsText = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')

/**
 * The plan as a calendar file (RFC 5545): one all-day event per block not
 * done, from `from` on. Lines are CRLF; ids are stable, so importing again
 * updates rather than duplicates.
 */
export function toIcs(byDay: Map<string, Block[]>, from: string, stamp: string): string {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NexoraGuru//GATE planner//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:GATE plan']
  const dates = [...byDay.keys()].filter((d) => d >= from).sort()
  for (const date of dates) {
    for (const b of byDay.get(date)!) {
      if (b.done) continue
      const t = b.task
      const detail = [`${t.hours} h`, t.questions ? `${t.questions} past questions` : ''].filter(Boolean).join(' · ')
      lines.push(
        'BEGIN:VEVENT',
        `UID:${b.id.replace(/[^A-Za-z0-9.-]/g, '-')}@nexoraguru.in`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${date.replace(/-/g, '')}`,
        `DTEND;VALUE=DATE:${shiftDay(date, 1).replace(/-/g, '')}`,
        `SUMMARY:${icsText(`GATE: ${blockTitle(t)}`)}`,
        `DESCRIPTION:${icsText(detail)}`,
        'END:VEVENT',
      )
    }
  }
  lines.push('END:VCALENDAR')
  return lines.join('\r\n') + '\r\n'
}
