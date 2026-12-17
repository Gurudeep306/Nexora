/*
  Rows that save one /api/settings key at once (docs/redesign/06 E0: switches
  are optimistic and say "Saved"; a failed save puts the value back and says
  so). Booleans are stored as "true" / "false", as the editor and the Solve
  page have always read them.
*/
import type { ReactNode } from 'react'
import { Segmented } from '@/components/sc/segmented'
import { SwitchField } from '@/components/sc/switch'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { Row, useSettings } from './kit'

type Run = (fn: () => Promise<boolean>) => Promise<boolean>

/** A setting that is on unless stored "false" (`on`), or off unless stored "true". */
export function flag(settings: Record<string, string>, key: string, on = false): boolean {
  return on ? settings[key] !== 'false' : settings[key] === 'true'
}

export function SwitchRow({ id, k, label, description, on = false, run }: { id?: string; k: string; label: string; description?: string; on?: boolean; run: Run }) {
  const { settings, save } = useSettings()
  if (!settings) return null
  return (
    <div id={id} className="st-row st-row-block">
      <SwitchField label={label} description={description} checked={flag(settings, k, on)} onCheckedChange={(v) => void run(() => save({ [k]: String(v) }))} />
    </div>
  )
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

export function SelectRow({ id, k, label, description, options, fallback, run }: { id?: string; k: string; label: string; description?: ReactNode; options: { value: string; label: string }[]; fallback: string; run: Run }) {
  const { settings, save } = useSettings()
  if (!settings) return null
  const sid = `st-${id ?? k}`
  const value = settings[k] || fallback
  return (
    <Row id={id} label={label} htmlFor={sid} description={description}>
      <NativeSelect id={sid} value={value} onChange={(e) => void run(() => save({ [k]: e.target.value }))}>
        {options.map((o) => (
          <NativeSelectOption key={o.value} value={o.value}>
            {o.label}
          </NativeSelectOption>
        ))}
        {!options.some((o) => o.value === value) && <NativeSelectOption value={value}>{value}</NativeSelectOption>}
      </NativeSelect>
    </Row>
  )
}
