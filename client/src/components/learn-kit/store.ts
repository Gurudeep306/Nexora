/*
  What the learning parts remember on this device (docs/redesign/03-learn.md
  §A4, §A14, §E15): chapter folds per subject, finished guides, the
  time-left strip's choice and the member's reading pace.
*/
import { nextTimeLeftMode, paceFrom, TIME_LEFT_MODES, type ReadingSession, type TimeLeftMode } from './logic'

const MODE_KEY = 'nx.reader.timeleft'
const PACE_KEY = 'nx.reader.pace'

export function readTimeLeftMode(): TimeLeftMode {
  try {
    const v = localStorage.getItem(MODE_KEY)
    return (TIME_LEFT_MODES as readonly string[]).includes(v ?? '') ? (v as TimeLeftMode) : 'time'
  } catch {
    return 'time'
  }
}

function readSessions(): ReadingSession[] {
  try {
    const v = JSON.parse(localStorage.getItem(PACE_KEY) ?? '[]') as unknown
    return Array.isArray(v) ? v.filter((s): s is ReadingSession => typeof s?.words === 'number' && typeof s?.ms === 'number') : []
  } catch {
    return []
  }
}

/** The member's reading pace on this device (words a minute). */
export function readingPace(): number {
  return paceFrom(readSessions())
}

/** Record one lesson session (words read, active time) for the pace; keeps the last 10. */
export function recordSession(s: ReadingSession) {
  try {
    localStorage.setItem(PACE_KEY, JSON.stringify([...readSessions(), s].slice(-10)))
  } catch {
    /* storage blocked: the default pace is used */
  }
}

/** Move to the next mode (the strip's tap, and the reader's `t` key). */
export function cycleTimeLeft(hasPlace: boolean): TimeLeftMode {
  const next = nextTimeLeftMode(readTimeLeftMode(), hasPlace)
  try {
    localStorage.setItem(MODE_KEY, next)
  } catch {
    /* storage blocked */
  }
  window.dispatchEvent(new Event('nx-timeleft'))
  return next
}


const key = (subject: string) => `nx.fold.${subject}`

export function readFolds(subject: string): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(key(subject)) ?? '{}') as Record<string, boolean>
  } catch {
    return {}
  }
}

/** Open or fold every chapter of a subject at once (the tab's "Expand all / Collapse all"). */
export function setAllFolds(subject: string, ids: string[], open: boolean) {
  try {
    localStorage.setItem(key(subject), JSON.stringify(Object.fromEntries(ids.map((id) => [id, open]))))
  } catch {
    /* storage blocked: the folds still work for this visit */
  }
}


const doneKey = (id: string) => `nx.coach.${id}`

export function coachDone(id: string): boolean {
  try {
    return localStorage.getItem(doneKey(id)) === '1'
  } catch {
    return false
  }
}

export function restartCoach(id: string) {
  try {
    localStorage.removeItem(doneKey(id))
  } catch {
    /* storage blocked */
  }
  window.dispatchEvent(new CustomEvent('nx-coach', { detail: id }))
}


export function writeFold(subject: string, id: string, open: boolean) {
  try {
    localStorage.setItem(key(subject), JSON.stringify({ ...readFolds(subject), [id]: open }))
  } catch {
    /* storage blocked: the fold still works for this visit */
  }
}

export function finishCoach(id: string) {
  try {
    localStorage.setItem(doneKey(id), '1')
  } catch {
    /* storage blocked */
  }
}
