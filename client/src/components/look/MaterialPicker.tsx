/* The box material picker: for dark and light on their own, a material and a
   texture strength, each sample drawn live at that strength. Used by
   Appearance → Box material (a person's own) and Admin → Appearance Control
   (the site default). The bar is shadcn/ui's Slider (Base UI). */
import { useMemo, type CSSProperties } from 'react'
import { Check, Moon, Sun } from 'lucide-react'
import { Slider } from '@/components/sc/slider'
import { MATERIALS, MAX_STRENGTH, MIN_STRENGTH, DEFAULT_STRENGTH, type MaterialChoice } from '@/theme/material'
import { materialDecls, materialLayers } from '@/theme/materialLayers'
import { cn } from '@/lib/utils'

/** Every material's sample for one mode at one strength, as inline custom properties. */
function useSwatches(dark: boolean, s: number) {
  return useMemo(() => new Map(MATERIALS.map((m) => [m.id as string, materialDecls(materialLayers(m.id, dark, s)) as CSSProperties])), [dark, s])
}

const pct = (s: number) => `${Math.round((s / MAX_STRENGTH) * 100)}%`
const word = (s: number) => (s <= 0 ? 'Off' : s < 0.9 ? 'Faint' : s < 1.9 ? 'Balanced' : s < 2.5 ? 'Strong' : 'Bold')
/** "Balanced · 50%" */
export const strengthText = (s: number) => `${word(s)} · ${pct(s)}`

export function MaterialPicker({
  value,
  onChange,
  idPrefix,
  disabled,
}: {
  value: MaterialChoice
  onChange: (next: MaterialChoice) => void
  idPrefix: string
  disabled?: boolean
}) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {(['dark', 'light'] as const).map((mode) => (
        <ModeCard key={mode} mode={mode} value={value} onChange={onChange} idPrefix={idPrefix} disabled={disabled} />
      ))}
    </div>
  )
}

function ModeCard({
  mode,
  value,
  onChange,
  idPrefix,
  disabled,
}: {
  mode: 'dark' | 'light'
  value: MaterialChoice
  onChange: (next: MaterialChoice) => void
  idPrefix: string
  disabled?: boolean
}) {
        const sKey = mode === 'dark' ? 'darkStrength' : 'lightStrength'
        const s = value[sKey]
        const labelId = `${idPrefix}-${mode}-strength`
        const swatches = useSwatches(mode === 'dark', s)
        return (
          <div className="ui-solid min-w-0 rounded-2xl bg-bg-surface p-4">
            <p className="flex items-center gap-2 text-[13px] font-medium text-text-primary">
              {mode === 'dark' ? <Moon className="size-4" aria-hidden="true" /> : <Sun className="size-4" aria-hidden="true" />}
              {mode === 'dark' ? 'Dark mode' : 'Light mode'}
            </p>

            <div className="mt-3">
              <div className="flex items-baseline justify-between gap-3">
                <span id={labelId} className="text-[12.5px] font-medium text-text-secondary">
                  Texture strength
                </span>
                <span className="text-[12.5px] tabular-nums text-text-primary">
                  {strengthText(s)}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <Slider
                  aria-labelledby={labelId}
                  min={MIN_STRENGTH}
                  max={MAX_STRENGTH}
                  step={0.1}
                  value={[s]}
                  disabled={disabled}
                  onValueChange={(v) => {
                    const n = Array.isArray(v) ? v[0] : v
                    if (typeof n === 'number') onChange({ ...value, [sKey]: Math.round(n * 10) / 10 })
                  }}
                  className="flex-1"
                />
                <button
                  type="button"
                  disabled={disabled || s === DEFAULT_STRENGTH}
                  onClick={() => onChange({ ...value, [sKey]: DEFAULT_STRENGTH })}
                  className="shrink-0 rounded-md px-2 py-1 text-[12px] text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary disabled:opacity-40"
                >
                  Default
                </button>
              </div>
            </div>

            <div role="radiogroup" aria-label={`Box material in ${mode} mode`} className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {MATERIALS.map((m) => {
                const on = value[mode] === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    title={m.hint}
                    disabled={disabled}
                    onClick={() => onChange({ ...value, [mode]: m.id })}
                    className={cn('min-w-0 rounded-xl p-1.5 text-left transition-colors', on ? 'bg-accent-brand/10 ring-1 ring-accent-brand' : 'hover:bg-bg-surface-2')}
                  >
                    <span
                      className="mat-swatch block h-16 rounded-lg"
                      data-mode-s={mode}
                      data-mat={m.id}
                      aria-hidden="true"
                      style={{
                        ...swatches.get(m.id),
                        boxShadow:
                          mode === 'dark'
                            ? 'inset 0 1px 0 rgb(255 255 255 / 0.1), 0 0 0 1px rgb(255 255 255 / 0.07)'
                            : 'inset 0 1px 0 rgb(255 255 255 / 0.92), 0 0 0 1px rgb(15 23 42 / 0.08)',
                      }}
                    />
                    <span className="mt-1.5 flex items-center justify-between gap-1 px-0.5 text-[12.5px] font-medium text-text-primary">
                      <span className="truncate">{m.label}</span>
                      {on && <Check className="size-3.5 shrink-0 text-accent-brand" aria-hidden="true" />}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )
}
