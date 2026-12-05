/* Appearance → Box texture: what moves inside every box, for dark and for
   light separately (theme/boxTexture.ts). */
import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { BOX_TEXTURES, readBoxTexture, saveBoxTexture, type BoxTextureChoice, type BoxTextureId } from '@/theme/boxTexture'
import { cn } from '@/lib/utils'

export function BoxTexture() {
  const [choice, setChoice] = useState<BoxTextureChoice>(readBoxTexture)
  const pick = (mode: 'dark' | 'light', id: BoxTextureId) => {
    const next = { ...choice, [mode]: id }
    setChoice(next)
    saveBoxTexture(next)
  }
  return (
    <section aria-labelledby="tc-texture-heading" className="mb-8">
      <h2 id="tc-texture-heading" className="text-[15px] font-semibold text-text-primary">Box texture</h2>
      <p className="mt-1 text-[13px] text-text-secondary">What moves inside every box. Choose for each mode on its own.</p>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        {(['dark', 'light'] as const).map((mode) => (
          <div key={mode} className="ui-solid rounded-2xl bg-bg-surface p-4">
            <p className="flex items-center gap-2 text-[13px] font-medium text-text-primary">
              {mode === 'dark' ? <Moon className="size-4" aria-hidden="true" /> : <Sun className="size-4" aria-hidden="true" />}
              {mode === 'dark' ? 'Dark mode' : 'Light mode'}
            </p>
            <div role="radiogroup" aria-label={`Box texture in ${mode} mode`} className="mt-3 grid grid-cols-3 gap-2">
              {BOX_TEXTURES.map((t) => {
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
                    <span className="block text-[13px] font-medium">{t.label}</span>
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
