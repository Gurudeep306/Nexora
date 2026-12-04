import { useEffect, useState } from 'react'
import { Check, Lock, Palette, RotateCcw } from 'lucide-react'
import { Button, useToast } from '@/components/ui'
import { api, ApiError } from '@/lib/api'
import { useSite } from '@/context/SiteContext'
import { useTheme } from '@/context/ThemeContext'
import { cn } from '@/lib/utils'
import { DEFAULT_STYLE, THEMES } from '@/theme/styles'
import { ACCENTS, INKS } from '@/theme/palettes'
import { CODE_FONTS, HEADING_FACES, TEXT_SIZES, UI_FONTS } from '@/theme/fonts'
import { ThemeSpecimen } from '@/components/look/ThemeCard'
import { themeMode } from '@/components/look/themeLook'
import { Panel } from './kit'

type AdminThemeCfg = {
  style: string
  accent: string
  ink: string
  uiFont: string
  headingFont: string
  readFont: string
  codeFont: string
  textSize: string
  corners: string
  tabStyle: string
  drawings: 'theme' | 'off'
  enforceForAll: boolean
}

const DEFAULT_CFG: AdminThemeCfg = {
  style: DEFAULT_STYLE,
  accent: 'theme',
  ink: 'theme',
  uiFont: 'theme',
  headingFont: 'theme',
  readFont: 'theme',
  codeFont: 'jetbrains',
  textSize: 'default',
  corners: 'theme',
  tabStyle: 'theme',
  drawings: 'theme',
  enforceForAll: false,
}

/** Admin → Site: full control over the 8-theme pack, typography, tabs, and site-wide enforcement. */
export function DefaultStylePanel() {
  const toast = useToast()
  const { status, refresh } = useSite()
  const { look, preferredMode, setLook } = useTheme()
  const [busy, setBusy] = useState(false)
  const [cfg, setCfg] = useState<AdminThemeCfg>(() => ({
    ...DEFAULT_CFG,
    ...(status?.themeConfig ?? {}),
    style: status?.themeConfig?.style ?? status?.defaultStyle ?? DEFAULT_STYLE,
  }))

  useEffect(() => {
    if (!status?.themeConfig && !status?.defaultStyle) return
    setCfg({
      ...DEFAULT_CFG,
      ...(status?.themeConfig ?? {}),
      style: status?.themeConfig?.style ?? status?.defaultStyle ?? DEFAULT_STYLE,
    })
  }, [status?.themeConfig, status?.defaultStyle])

  const save = async (next: AdminThemeCfg = cfg) => {
    setBusy(true)
    try {
      await api.put('/api/admin/site/theme-config', next)
      setLook({
        style: next.style,
        accent: next.accent,
        ink: next.ink,
        uiFont: next.uiFont,
        headingFont: next.headingFont,
        readFont: next.readFont,
        codeFont: next.codeFont,
        textSize: next.textSize,
        corners: next.corners,
        tabStyle: next.tabStyle,
        drawings: next.drawings,
      })
      toast.success('Site theme saved', next.enforceForAll ? 'Enforced across the entire website.' : 'Applied as the default for new visitors.')
      void refresh()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Could not save theme settings')
    } finally {
      setBusy(false)
    }
  }

  const reset = () => {
    setCfg(DEFAULT_CFG)
    void save(DEFAULT_CFG)
  }

  const selClass = 'h-9 w-full rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-bg-surface)] px-2.5 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-brand)]'

  return (
    <Panel
      title="Theme Control Center"
      description="Control the 8-theme pack, typography, tab styles, corners, and material textures across the entire website."
      icon="palette"
    >
      <div className="space-y-5">
        <div role="radiogroup" aria-label="Default theme" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {THEMES.map((s) => {
            const on = cfg.style === s.id
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={on}
                disabled={busy}
                onClick={() => setCfg((c) => ({ ...c, style: s.id }))}
                className={cn(
                  'flex flex-col gap-2 rounded-[calc(var(--radius-card)+2px)] p-1.5 text-left transition-colors',
                  on ? 'shadow-[inset_0_0_0_1.5px_var(--color-accent-brand)] bg-[var(--color-bg-surface-2)]' : 'hover:bg-[var(--color-bg-surface-2)]',
                )}
              >
                <ThemeSpecimen theme={s} look={look} mode={themeMode(s, preferredMode)} compact className="w-full rounded-[calc(var(--radius-card)-4px)] shadow-[0_0_0_1px_var(--color-border)]" />
                <span className="flex items-center justify-between px-1 text-[12.5px] font-medium text-[var(--color-text-primary)]">
                  {s.name}
                  {on && <Check className="size-3.5 text-[var(--color-accent-brand)]" aria-hidden="true" />}
                </span>
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1 text-xs">
            <span className="block font-medium text-[var(--color-text-secondary)]">Accent</span>
            <select className={selClass} value={cfg.accent} onChange={(e) => setCfg((c) => ({ ...c, accent: e.target.value }))}>
              <option value="theme">Theme&apos;s own</option>
              {ACCENTS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="block font-medium text-[var(--color-text-secondary)]">Text Ink</span>
            <select className={selClass} value={cfg.ink} onChange={(e) => setCfg((c) => ({ ...c, ink: e.target.value }))}>
              <option value="theme">Theme&apos;s own</option>
              {INKS.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="block font-medium text-[var(--color-text-secondary)]">UI Font</span>
            <select className={selClass} value={cfg.uiFont} onChange={(e) => setCfg((c) => ({ ...c, uiFont: e.target.value }))}>
              <option value="theme">Theme&apos;s own</option>
              {UI_FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="block font-medium text-[var(--color-text-secondary)]">Heading Font</span>
            <select className={selClass} value={cfg.headingFont} onChange={(e) => setCfg((c) => ({ ...c, headingFont: e.target.value }))}>
              <option value="theme">Theme&apos;s own</option>
              {HEADING_FACES.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="block font-medium text-[var(--color-text-secondary)]">Code Font</span>
            <select className={selClass} value={cfg.codeFont} onChange={(e) => setCfg((c) => ({ ...c, codeFont: e.target.value }))}>
              {CODE_FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="block font-medium text-[var(--color-text-secondary)]">Tab Style</span>
            <select className={selClass} value={cfg.tabStyle} onChange={(e) => setCfg((c) => ({ ...c, tabStyle: e.target.value }))}>
              <option value="theme">Theme&apos;s own</option>
              <option value="underline">Underline</option>
              <option value="pill">Pill</option>
              <option value="segmented">Segmented</option>
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="block font-medium text-[var(--color-text-secondary)]">Corners</span>
            <select className={selClass} value={cfg.corners} onChange={(e) => setCfg((c) => ({ ...c, corners: e.target.value }))}>
              <option value="theme">Theme&apos;s own</option>
              <option value="sharp">Sharp</option>
              <option value="soft">Soft</option>
              <option value="round">Round</option>
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="block font-medium text-[var(--color-text-secondary)]">Text Size</span>
            <select className={selClass} value={cfg.textSize} onChange={(e) => setCfg((c) => ({ ...c, textSize: e.target.value }))}>
              {TEXT_SIZES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-bg-surface-2)] px-3.5 py-2.5">
          <label className="flex items-center gap-2 text-xs font-medium text-[var(--color-text-primary)] cursor-pointer">
            <input
              type="checkbox"
              checked={cfg.drawings !== 'off'}
              onChange={(e) => setCfg((c) => ({ ...c, drawings: e.target.checked ? 'theme' : 'off' }))}
              className="accent-[var(--color-accent-brand)]"
            />
            <Palette className="size-3.5 text-[var(--color-accent-brand)]" aria-hidden="true" />
            Enable tactile mesh &amp; grain textures
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-[var(--color-text-primary)] cursor-pointer">
            <input
              type="checkbox"
              checked={cfg.enforceForAll}
              onChange={(e) => setCfg((c) => ({ ...c, enforceForAll: e.target.checked }))}
              className="accent-[var(--color-accent-brand)]"
            />
            <Lock className="size-3.5 text-[var(--color-accent-brand)]" aria-hidden="true" />
            Enforce across all users &amp; pages
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={reset} disabled={busy}>
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset to Aurora Silk
          </Button>
          <Button variant="primary" size="sm" onClick={() => void save()} disabled={busy}>
            {busy ? 'Saving…' : 'Save & Apply Site Theme'}
          </Button>
        </div>
      </div>
    </Panel>
  )
}
