/* Appearance → Box material: the surface of every box, chosen separately
   for dark and light (theme/material.ts), each shown as a live sample. */
import { useState } from 'react'
import { Check, Moon, Sun } from 'lucide-react'
import { MATERIALS, readMaterial, saveMaterial, type MaterialChoice as Choice } from '@/theme/material'
import { cn } from '@/lib/utils'

export function MaterialChoice() {
  const [choice, setChoice] = useState<Choice>(readMaterial)
  const pick = (mode: 'dark' | 'light', id: string) => {
    const next = { ...choice, [mode]: id }
    setChoice(next)
    saveMaterial(next)
  }
  return (
    <section aria-labelledby="tc-material-heading" className="mb-8">
      <h2 id="tc-material-heading" className="text-[15px] font-semibold text-text-primary">Box material</h2>
      <p className="mt-1 text-[13px] text-text-secondary">The surface of every box. Choose for dark and light on their own.</p>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {(['dark', 'light'] as const).map((mode) => (
          <div key={mode} className="ui-solid rounded-2xl bg-bg-surface p-4">
            <p className="flex items-center gap-2 text-[13px] font-medium text-text-primary">
              {mode === 'dark' ? <Moon className="size-4" aria-hidden="true" /> : <Sun className="size-4" aria-hidden="true" />}
              {mode === 'dark' ? 'Dark mode' : 'Light mode'}
            </p>
            <div role="radiogroup" aria-label={`Box material in ${mode} mode`} className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {MATERIALS.map((m) => {
                const on = choice[mode] === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    title={m.hint}
                    onClick={() => pick(mode, m.id)}
                    className={cn('rounded-xl p-1.5 text-left transition-colors', on ? 'bg-accent-brand/10 ring-1 ring-accent-brand' : 'hover:bg-bg-surface-2')}
                  >
                    <span
                      className="mat-swatch block h-16 rounded-lg"
                      data-mode-s={mode}
                      data-mat={m.id}
                      aria-hidden="true"
                      style={{
                        boxShadow:
                          mode === 'dark'
                            ? 'inset 0 1px 0 rgb(255 255 255 / 0.1), 0 0 0 1px rgb(255 255 255 / 0.07)'
                            : 'inset 0 1px 0 rgb(255 255 255 / 0.92), 0 0 0 1px rgb(15 23 42 / 0.08)',
                      }}
                    />
                    <span className="mt-1.5 flex items-center justify-between px-0.5 text-[12.5px] font-medium text-text-primary">
                      {m.label}
                      {on && <Check className="size-3.5 text-accent-brand" aria-hidden="true" />}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
