import { useEffect, useState } from 'react'
import { Check, Lock, Moon, RotateCcw, Sun } from 'lucide-react'
import { Button, useToast } from '@/components/ui'
import { api, ApiError } from '@/lib/api'
import { useSite } from '@/context/SiteContext'
import { useTheme } from '@/context/ThemeContext'
import { cn } from '@/lib/utils'
import { ACCENTS, INKS } from '@/theme/palettes'
import { CODE_FONTS, HEADING_FACES, TEXT_SIZES, UI_FONTS } from '@/theme/fonts'
import { Panel } from './kit'
import { MaterialPicker } from '@/components/look/MaterialPicker'
import { DEFAULT_STRENGTH, type MaterialChoice } from '@/theme/material'

type AdminThemeCfg = {
  style: string
  mode: 'light' | 'dark'
  accent: string
  ink: string
  uiFont: string
  headingFont: string
  readFont: string
  codeFont: string
  textSize: string
  corners: string
  tabStyle: string
  enforceForAll: boolean
  matDark: string
  matLight: string
  matDarkStrength: number
  matLightStrength: number
}

const DEFAULT_CFG: AdminThemeCfg = {
  style: 'nexora',
  mode: 'dark',
  accent: 'theme',
  ink: 'theme',
  uiFont: 'theme',
  headingFont: 'theme',
  readFont: 'theme',
  codeFont: 'jetbrains',
  textSize: 'default',
  corners: 'theme',
  tabStyle: 'theme',
  enforceForAll: false,
  matDark: 'frost',
  matLight: 'frost',
  matDarkStrength: DEFAULT_STRENGTH,
  matLightStrength: DEFAULT_STRENGTH,
}

export function DefaultStylePanel() {
  const toast = useToast()
  const { status, refresh } = useSite()
  const { setLook, setAppearance } = useTheme()
  const [busy, setBusy] = useState(false)
  const [cfg, setCfg] = useState<AdminThemeCfg>(() => ({
    ...DEFAULT_CFG,
    ...(status?.themeConfig ?? {}),
  }))

  useEffect(() => {
    if (!status?.themeConfig) return
    setCfg({ ...DEFAULT_CFG, ...status.themeConfig })
  }, [status?.themeConfig])

  const save = async (next: AdminThemeCfg = cfg) => {
    setBusy(true)
    try {
      await api.put('/api/admin/site/theme-config', next)
      setLook({
        style: 'nexora',
        accent: next.accent,
        ink: next.ink,
        uiFont: next.uiFont,
        headingFont: next.headingFont,
        readFont: next.readFont,
        codeFont: next.codeFont,
        textSize: next.textSize,
        corners: next.corners,
        tabStyle: next.tabStyle,
      })
      setAppearance(next.mode)
      toast.success('Site appearance saved', next.enforceForAll ? 'Enforced across every page.' : 'Set as default for new visitors.')
      void refresh()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : 'Could not save appearance')
    } finally {
      setBusy(false)
    }
  }

  const sel = 'h-9 w-full rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-bg-surface)] px-2.5 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-brand)]'

  return (
    <Panel title="Appearance Control" description="Manage the unified Light & Dark UI, typography, tabs, and corners across the entire site." icon="palette">
      <div className="space-y-5">
        <div role="radiogroup" aria-label="Default interface mode" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(['light', 'dark'] as const).map((m) => {
            const on = cfg.mode === m
            return (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={on}
                disabled={busy}
                onClick={() => setCfg((c) => ({ ...c, mode: m }))}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer',
                  on
                    ? 'border-[var(--color-accent-brand)] bg-[var(--color-bg-surface-2)] shadow-[0_0_0_1px_var(--color-accent-brand)]'
                    : 'border-[var(--color-border)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-surface-2)]',
                )}
              >
                <div className="flex items-center gap-3">
                  <span className={cn('grid size-9 place-items-center rounded-lg border', m === 'light' ? 'border-black/10 bg-[#f7f7f8] text-[#0f1117]' : 'border-white/10 bg-[#0b0c0f] text-[#f5f7fa]')}>
                    {m === 'light' ? <Sun className="size-4" /> : <Moon className="size-4" />}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--color-text-primary)]">{m === 'light' ? 'Nexora Light' : 'Nexora Dark'}</p>
                    <p className="text-xs text-[var(--color-text-secondary)]">{m === 'light' ? 'Pearl canvas & white cards' : 'Obsidian surfaces & hairlines'}</p>
                  </div>
                </div>
                {on && <Check className="size-4 text-[var(--color-accent-brand)]" aria-hidden="true" />}
              </button>
            )
          })}
        </div>

        <div>
          <p className="text-sm font-semibold text-[var(--color-text-primary)]">Box material</p>
          <p className="mb-3 mt-0.5 text-xs text-[var(--color-text-secondary)]">
            The surface every box wears and how strong its texture shows, for dark and light. Everyone gets this until they choose their own in Appearance (or always, when enforced).
          </p>
          <MaterialPicker
            idPrefix="admin-mat"
            disabled={busy}
            value={{ dark: cfg.matDark, light: cfg.matLight, darkStrength: cfg.matDarkStrength, lightStrength: cfg.matLightStrength }}
            onChange={(m: MaterialChoice) => setCfg((c) => ({ ...c, matDark: m.dark, matLight: m.light, matDarkStrength: m.darkStrength, matLightStrength: m.lightStrength }))}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1 text-xs">
            <span className="block font-medium text-[var(--color-text-secondary)]">Accent</span>
            <select className={sel} value={cfg.accent} onChange={(e) => setCfg((c) => ({ ...c, accent: e.target.value }))}>
              <option value="theme">Default Indigo</option>
              {ACCENTS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="block font-medium text-[var(--color-text-secondary)]">Text Ink</span>
            <select className={sel} value={cfg.ink} onChange={(e) => setCfg((c) => ({ ...c, ink: e.target.value }))}>
              <option value="theme">Default</option>
              {INKS.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="block font-medium text-[var(--color-text-secondary)]">UI Font</span>
            <select className={sel} value={cfg.uiFont} onChange={(e) => setCfg((c) => ({ ...c, uiFont: e.target.value }))}>
              <option value="theme">Geist (Default)</option>
              {UI_FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="block font-medium text-[var(--color-text-secondary)]">Heading Font</span>
            <select className={sel} value={cfg.headingFont} onChange={(e) => setCfg((c) => ({ ...c, headingFont: e.target.value }))}>
              <option value="theme">Inter Tight (Default)</option>
              {HEADING_FACES.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="block font-medium text-[var(--color-text-secondary)]">Code Font</span>
            <select className={sel} value={cfg.codeFont} onChange={(e) => setCfg((c) => ({ ...c, codeFont: e.target.value }))}>
              {CODE_FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="block font-medium text-[var(--color-text-secondary)]">Tab Style</span>
            <select className={sel} value={cfg.tabStyle} onChange={(e) => setCfg((c) => ({ ...c, tabStyle: e.target.value }))}>
              <option value="theme">Default</option>
              <option value="underline">Underline</option>
              <option value="pill">Pill</option>
              <option value="segmented">Segmented</option>
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="block font-medium text-[var(--color-text-secondary)]">Corners</span>
            <select className={sel} value={cfg.corners} onChange={(e) => setCfg((c) => ({ ...c, corners: e.target.value }))}>
              <option value="theme">Default</option>
              <option value="sharp">Sharp</option>
              <option value="soft">Soft</option>
              <option value="round">Round</option>
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="block font-medium text-[var(--color-text-secondary)]">Text Size</span>
            <select className={sel} value={cfg.textSize} onChange={(e) => setCfg((c) => ({ ...c, textSize: e.target.value }))}>
              {TEXT_SIZES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface-2)] px-3.5 py-2.5">
          <label className="flex items-center gap-2 text-xs font-medium text-[var(--color-text-primary)] cursor-pointer">
            <input type="checkbox" checked={cfg.enforceForAll} onChange={(e) => setCfg((c) => ({ ...c, enforceForAll: e.target.checked }))} className="accent-[var(--color-accent-brand)]" />
            <Lock className="size-3.5 text-[var(--color-accent-brand)]" aria-hidden="true" />
            Enforce site-wide for all users
          </label>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => { setCfg(DEFAULT_CFG); void save(DEFAULT_CFG) }} disabled={busy}>
              <RotateCcw className="size-3.5" aria-hidden="true" /> Reset
            </Button>
            <Button variant="primary" size="sm" onClick={() => void save()} disabled={busy}>
              {busy ? 'Saving…' : 'Save & Apply'}
            </Button>
          </div>
        </div>
      </div>
    </Panel>
  )
}
