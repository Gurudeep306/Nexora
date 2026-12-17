/*
  The exam console's two looks (docs/redesign/04-practice-gate.md §3.5.3, D43):
  Calm draws each status by shape in ink; Classic uses the real GATE CBT's
  colours and shapes. The owner's answer 33: Classic for full past papers and
  Strict mode, Calm for custom tests. The member can switch on the
  instructions screen; the choice is remembered per kind of sitting.

  Classic colours: the plan's starting values (04 §3.5.3), to be matched by eye
  on the official GATE 2027 mock (https://gate2027.iitm.ac.in/mock_test_links)
  and written here with the date measured. Not measured yet: the owner was
  asked for a screenshot (docs/redesign/OWNER-REVIEW.md, "Waiting for you").
  Each Classic chip's number reaches 4.5:1 on its fill
  (tests/gate-cbt-classic.test.js).
*/
export type CbtLook = 'calm' | 'classic'

export const CLASSIC_MEASURED: string | null = null

/** Fill and number colour per status, Classic look. */
export const CLASSIC = {
  answered: { fill: '#2B7A3A', text: '#FFFFFF' },
  'not-answered': { fill: '#C23A26', text: '#FFFFFF' },
  'marked-for-review': { fill: '#6B3FA0', text: '#FFFFFF' },
  'answered-marked': { fill: '#6B3FA0', text: '#FFFFFF', tick: '#2B7A3A' },
  'not-visited': { fill: '#E6E7EA', text: '#151922' },
} as const

const KEY = (kind: 'paper' | 'test') => `nexora:cbt-look:${kind}`

export function readLook(kind: 'paper' | 'test'): CbtLook {
  try {
    const v = localStorage.getItem(KEY(kind))
    if (v === 'calm' || v === 'classic') return v
  } catch {
    /* blocked storage: the default */
  }
  return kind === 'paper' ? 'classic' : 'calm'
}

export function writeLook(kind: 'paper' | 'test', look: CbtLook): void {
  try {
    localStorage.setItem(KEY(kind), look)
  } catch {
    /* kept for this sitting only */
  }
}
