import { Check, Moon, RotateCcw, Sun } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui'
import { useTheme } from '@/context/ThemeContext'
import { DEFAULT_LOOK } from '@/theme/look'
import { MakeItYours } from '@/components/look/MakeItYours'
import { ToneChoice } from '@/components/look/ToneChoice'
import { MaterialChoice } from '@/components/look/MaterialChoice'
import { cn } from '@/lib/utils'
import '@/components/look/theme-centre.css'

/**
 * Appearance: one unified Nexora design system with two definitive modes
 * (Light and Dark), plus clean typography, accent, and corner controls.
 */
export default function ThemeCentrePage() {
  const { look, setLook, preferredMode, setAppearance, resetLook } = useTheme()

  const reset = () => {
    const before = look
    resetLook()
    toast('Appearance reset to Nexora defaults', { action: { label: 'Undo', onClick: () => setLook(before) } })
  }
  const isDefault = JSON.stringify(look) === JSON.stringify(DEFAULT_LOOK)

  return (
    <div className="tc-page pb-10">
      <header data-ui="page-header" className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <p data-ui="eyebrow" className="ed-label">Appearance</p>
          <h1 data-ui="page-title" className="ed-title mt-2">Light and dark</h1>
          <p className="ed-lead mt-2 max-w-2xl">
            Pick light or dark, then a theme and a box material for each mode.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" size="md" onClick={reset} disabled={isDefault}>
            <RotateCcw aria-hidden="true" />
            Reset
          </Button>
        </div>
      </header>

      <section aria-labelledby="tc-mode-heading" className="mb-8">
        <h2 id="tc-mode-heading" className="sr-only">Interface mode</h2>
        <div role="radiogroup" aria-label="Interface mode" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Light Mode Visual Thumbnail */}
          <button
            type="button"
            role="radio"
            aria-checked={preferredMode === 'light'}
            onClick={() => setAppearance('light')}
            className={cn(
              'group flex flex-col gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer',
              preferredMode === 'light'
                ? 'border-[var(--color-accent-brand)] bg-[var(--color-bg-surface)] shadow-[0_0_0_1px_var(--color-accent-brand)]'
                : 'border-[var(--color-border)] bg-[var(--color-bg-surface)] hover:border-[var(--color-border-strong)]',
            )}
          >
            <div className="w-full overflow-hidden rounded-xl border border-black/10 bg-[#f7f7f8] p-3 text-[#0f1117]">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex gap-1"><span className="size-2 rounded-full bg-black/15" /><span className="size-2 rounded-full bg-black/15" /><span className="size-2 rounded-full bg-black/15" /></div>
                <span className="rounded-md bg-[#3b5bdb] px-2 py-0.5 text-[10px] font-medium text-white">Nexora Light</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2 rounded-lg border border-black/10 bg-white p-2.5 shadow-xs">
                  <div className="h-2 w-20 rounded bg-black/70" />
                  <div className="mt-1.5 h-1.5 w-28 rounded bg-black/20" />
                </div>
                <div className="rounded-lg border border-black/10 bg-white p-2.5 shadow-xs">
                  <div className="h-2 w-10 rounded bg-[#3b5bdb]/80" />
                  <div className="mt-1.5 h-1.5 w-12 rounded bg-black/15" />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <Sun className="size-4 text-[var(--color-accent-brand)]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[var(--color-text-primary)]">Light Mode</p>
                  <p className="text-xs text-[var(--color-text-secondary)]">Cool blue-white page, white cards with soft depth</p>
                </div>
              </div>
              {preferredMode === 'light' && <Check className="size-4 text-[var(--color-accent-brand)]" aria-hidden="true" />}
            </div>
          </button>

          {/* Dark Mode Visual Thumbnail */}
          <button
            type="button"
            role="radio"
            aria-checked={preferredMode === 'dark'}
            onClick={() => setAppearance('dark')}
            className={cn(
              'group flex flex-col gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer',
              preferredMode === 'dark'
                ? 'border-[var(--color-accent-brand)] bg-[var(--color-bg-surface)] shadow-[0_0_0_1px_var(--color-accent-brand)]'
                : 'border-[var(--color-border)] bg-[var(--color-bg-surface)] hover:border-[var(--color-border-strong)]',
            )}
          >
            <div className="w-full overflow-hidden rounded-xl border border-white/10 bg-[#0b0c0f] p-3 text-[#f5f7fa]">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex gap-1"><span className="size-2 rounded-full bg-white/20" /><span className="size-2 rounded-full bg-white/20" /><span className="size-2 rounded-full bg-white/20" /></div>
                <span className="rounded-md bg-[#748ffc] px-2 py-0.5 text-[10px] font-medium text-[#0b0c0f]">Nexora Dark</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2 rounded-lg border border-white/10 bg-[#13151b] p-2.5">
                  <div className="h-2 w-20 rounded bg-white/80" />
                  <div className="mt-1.5 h-1.5 w-28 rounded bg-white/25" />
                </div>
                <div className="rounded-lg border border-white/10 bg-[#13151b] p-2.5">
                  <div className="h-2 w-10 rounded bg-[#748ffc]/90" />
                  <div className="mt-1.5 h-1.5 w-12 rounded bg-white/20" />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <Moon className="size-4 text-[var(--color-accent-brand)]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[var(--color-text-primary)]">Dark Mode</p>
                  <p className="text-xs text-[var(--color-text-secondary)]">Deep blue-slate page, solid lit cards</p>
                </div>
              </div>
              {preferredMode === 'dark' && <Check className="size-4 text-[var(--color-accent-brand)]" aria-hidden="true" />}
            </div>
          </button>
        </div>
      </section>

      <ToneChoice />

      <MaterialChoice />

      <MakeItYours />
    </div>
  )
}
