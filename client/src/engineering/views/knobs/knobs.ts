/*
  What-if knobs (FEATURES.md B3): each lesson exposes the few conditions that
  matter. A knob is a key of the run record's `knobs` (CONTRACTS.md C2) with
  the values a learner may choose; turning one plays the same record again,
  same seed, same actions (story.ts `withKnobs`), so the only change on screen
  is the knob's.

  Pure: the panel (KnobsPanel.tsx) draws these, a lesson declares its own in
  its scenes (LESSON-SPEC.md), and STORY_KNOBS are the Browser model's.
*/
import type { RunRecord } from '../../contracts.ts'
import type { Translator } from '../../i18n/t.ts'

export type KnobValue = string | number | boolean

export interface KnobDef {
  /** the key in the record's knobs */
  id: string
  /** message id of its name */
  label: string
  /** its name already in the lesson's own words (a lesson's knob, from its `label` block); used instead of `label` */
  name?: string
  /** the values a learner may choose, in order; the first is the default */
  values: readonly KnobValue[]
  /** how a number is shown */
  unit?: 'ms'
}

/** The Browser model's knobs (ENGINES.md §3): the network's round trip and the SameSite default. */
export const STORY_KNOBS: readonly KnobDef[] = [
  { id: 'latencyMs', label: 'eng.ui.knobs.latency', values: [20, 100, 300, 1000], unit: 'ms' },
  { id: 'laxByDefault', label: 'eng.ui.knobs.lax', values: [true, false] },
]

/** A knob's current value in a record (its default when the record does not set it). */
export function knobValue(def: KnobDef, knobs: RunRecord['knobs']): KnobValue {
  const v = knobs[def.id]
  return v !== undefined && def.values.includes(v) ? v : def.values[0]
}

/** A knob's name in words: the lesson's own, else its message. */
export const knobName = (t: Translator, def: KnobDef): string => def.name ?? t(def.label)

/** A value in words: "300 ms", "On", "Off", or the value itself. */
export function valueText(t: Translator, def: KnobDef, v: KnobValue): string {
  if (typeof v === 'boolean') return v ? t('eng.ui.knobs.on') : t('eng.ui.knobs.off')
  if (typeof v === 'number' && def.unit === 'ms') return t('eng.ui.time.at', { ms: v })
  return String(v)
}

/** The knobs that differ between two records, as "name: value" in words (for "Ran again with …"). */
export function changedText(t: Translator, defs: readonly KnobDef[], before: RunRecord['knobs'], after: RunRecord['knobs']): string {
  const parts: string[] = []
  for (const d of defs) {
    const a = knobValue(d, before)
    const b = knobValue(d, after)
    if (a !== b) parts.push(`${knobName(t, d)}: ${valueText(t, d, b)}`)
  }
  return parts.join('; ')
}

/** Only values a knob allows; anything else falls back to its default (a lesson's record is checked, not trusted). */
export function cleanKnobs(defs: readonly KnobDef[], knobs: RunRecord['knobs']): RunRecord['knobs'] {
  const out: RunRecord['knobs'] = { ...knobs }
  for (const d of defs) out[d.id] = knobValue(d, knobs)
  return out
}
