/* Appearance → Theme: two looks for each mode, chosen separately (theme/tone.ts). */
import { useState } from 'react'
import { Check, Moon, Sun } from 'lucide-react'
import { readTone, saveTone, toneOptions, type ToneChoice as Choice } from '@/theme/tone'
import { cn } from '@/lib/utils'

const ok = (v: string) => `oklch(${v})`

export function ToneChoice() {
  const [choice, setChoice] = useState<Choice>(readTone)
  const pick = (mode: 'dark' | 'light', id: string) => {
    const next = { ...choice, [mode]: id }
    setChoice(next)
    saveTone(next)
  }
  return (
    <section aria-labelledby="tc-tone-heading" className="mb-8">
      <h2 id="tc-tone-heading" className="text-[15px] font-semibold text-text-primary">Theme</h2>
      <p className="mt-1 text-[13px] text-text-secondary">Two looks for each mode. Choose for dark and light on their own.</p>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        {(['dark', 'light'] as const).map((mode) => (
          <div key={mode} className="ui-solid rounded-2xl bg-bg-surface p-4">
            <p className="flex items-center gap-2 text-[13px] font-medium text-text-primary">
              {mode === 'dark' ? <Moon className="size-4" aria-hidden="true" /> : <Sun className="size-4" aria-hidden="true" />}
              {mode === 'dark' ? 'Dark mode' : 'Light mode'}
            </p>
            <div role="radiogroup" aria-label={`Theme for ${mode} mode`} className="mt-3 grid grid-cols-2 gap-3">
              {toneOptions(mode).map((t) => {
                const on = choice[mode] === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => pick(mode, t.id)}
                    className={cn('rounded-xl p-2 text-left transition-colors', on ? 'bg-accent-brand/10 ring-1 ring-accent-brand' : 'bg-bg-surface-2 hover:bg-bg-surface-3')}
                  >
                    {/* The tone's own page and card colours. */}
                    <span className="block rounded-lg p-2.5" style={{ background: ok(t.bg[0]) }} aria-hidden="true">
                      <span className="block rounded-md p-2" style={{ background: ok(t.bg[1]), boxShadow: '0 1px 2px rgb(0 0 0 / 0.12)' }}>
                        <span className="block h-1.5 w-12 rounded" style={{ background: ok(t.fg[0]) }} />
                        <span className="mt-1.5 block h-1 w-16 rounded" style={{ background: ok(t.fg[2]) }} />
                      </span>
                    </span>
                    <span className="mt-2 flex items-center justify-between px-1">
                      <span className="text-[13px] font-medium text-text-primary">{t.label}</span>
                      {on && <Check className="size-3.5 text-accent-brand" aria-hidden="true" />}
                    </span>
                    <span className="block px-1 pb-0.5 text-[11.5px] text-text-muted">{t.hint}</span>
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
