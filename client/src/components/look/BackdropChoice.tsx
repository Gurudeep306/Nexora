/* Appearance → Background: the React Bits background behind every page and
   inside every box, for dark and for light separately (theme/backdrop.ts). */
import { useState } from 'react'
import { Check, Moon, Sun } from 'lucide-react'
import { BACKDROPS, readBackdrop, saveBackdrop, type BackdropChoice as Choice } from '@/theme/backdrop'
import { cn } from '@/lib/utils'

export function BackdropChoice() {
  const [choice, setChoice] = useState<Choice>(readBackdrop)
  const pick = (mode: 'dark' | 'light', id: string) => {
    const next = { ...choice, [mode]: id }
    setChoice(next)
    saveBackdrop(next)
  }
  return (
    <section aria-labelledby="tc-backdrop-heading" className="mb-8">
      <h2 id="tc-backdrop-heading" className="text-[15px] font-semibold text-text-primary">Background</h2>
      <p className="mt-1 text-[13px] text-text-secondary">Moves softly behind every page and shows inside every box. Choose for each mode on its own.</p>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        {(['dark', 'light'] as const).map((mode) => (
          <div key={mode} className="ui-solid rounded-2xl bg-bg-surface p-4">
            <p className="flex items-center gap-2 text-[13px] font-medium text-text-primary">
              {mode === 'dark' ? <Moon className="size-4" aria-hidden="true" /> : <Sun className="size-4" aria-hidden="true" />}
              {mode === 'dark' ? 'Dark mode' : 'Light mode'}
            </p>
            <div role="radiogroup" aria-label={`Background in ${mode} mode`} className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {BACKDROPS[mode].map((t) => {
                const on = choice[mode] === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => pick(mode, t.id)}
                    className={cn(
                      'rounded-xl px-3 py-2.5 text-left transition-colors',
                      on ? 'bg-accent-brand/12 text-text-primary ring-1 ring-accent-brand' : 'bg-bg-surface-2 text-text-secondary hover:text-text-primary',
                    )}
                  >
                    <span className="flex items-center justify-between text-[13px] font-medium">
                      {t.label}
                      {on && <Check className="size-3.5 text-accent-brand" aria-hidden="true" />}
                    </span>
                    <span className="mt-0.5 block text-[11.5px] leading-snug text-text-muted">{t.hint}</span>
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
