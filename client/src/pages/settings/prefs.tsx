/*
  A row that saves one /api/settings key at once (docs/redesign/06 E0: it is
  optimistic and says "Saved"; a failed save puts the value back and says
  so), and `flag` for keys stored as "true" / "false".
*/
import type { ReactNode } from 'react'
import { Segmented } from '@/components/sc/segmented'
import { Row, useSettings } from './kit'

type Run = (fn: () => Promise<boolean>) => Promise<boolean>

/** A setting that is on unless stored "false" (`on`), or off unless stored "true". */
export function flag(settings: Record<string, string>, key: string, on = false): boolean {
  return on ? settings[key] !== 'false' : settings[key] === 'true'
}

export function ChoiceRow<T extends string>({ id, k, label, description, options, fallback, run }: { id?: string; k: string; label: string; description?: ReactNode; options: { value: T; label: string }[]; fallback: T; run: Run }) {
  const { settings, save } = useSettings()
  if (!settings) return null
  const value = (options.some((o) => o.value === settings[k]) ? settings[k] : fallback) as T
  return (
    <Row id={id} label={label} description={description}>
      <Segmented<T> label={label} value={value} options={options} onValueChange={(v) => void run(() => save({ [k]: v }))} />
    </Row>
  )
}
