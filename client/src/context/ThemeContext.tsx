import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { DEFAULT_LOOK, LOOK_V7_KEY, lookAttributes, lookAttributesV7, sanitizeLook, sanitizeLookV7, type Look, type LookV7 } from '@/theme/look'
import { applyInkIcons } from '@/theme/inkIcons'
import { PALETTE_BY_ID, DEFAULT_PALETTE, resolveMode, type Palette, type ThemeMode } from '@/theme/palettes'
import { oklchToHex } from '@/theme/color'
import { loadCodeFont, loadUiFont } from '@/theme/fontLoaders'
import { STYLE_BY_ID } from '@/theme/styles'
import { INK } from '@/theme/ink'
import { useInk } from '@/lib/ink'

export type Appearance = 'light' | 'dark' | 'system'
export type { Look }

const APPEARANCE_KEY = 'nexora:appearance'
/** The admin's default light or dark (Admin → Appearance Control), cached for first paint. */
export const SITE_APPEARANCE_KEY = 'nexora:appearance-site'
export const LOOK_KEY = 'nexora:look'
const RECENT_KEY = 'nexora:recent-themes'
const MAX_RECENT = 6

interface ThemeValue {
  /** The user's preference. */
  appearance: Appearance
  setAppearance: (a: Appearance) => void
  /** Use the site's default mode without saving it as this person's choice. */
  followSiteMode: (m: ThemeMode) => void
  /** Light ↔ dark. */
  cycle: () => void
  /** The mode actually rendered (a single-mode theme overrides the preference). */
  mode: ThemeMode
  /** Alias of `mode`, kept for older call sites. */
  resolved: ThemeMode
  /** True when the current theme offers only one mode. */
  modeLocked: boolean
  /** The mode the user wants (preference resolved against the OS). */
  preferredMode: ThemeMode
  look: Look
  /** The look actually on the page. */
  shown: Look
  palette: Palette
  /** Change part of the look; the result is validated. */
  setLook: (patch: Partial<Look>) => void
  /** Replace the whole look at once (an account's saved look). */
  applyLook: (l: Partial<Look>) => void
  resetLook: () => void
  /** Most recently applied themes, newest first. */
  recentThemes: string[]
  /** Nexora Ink's Appearance (Look v7: text size, reading font, reduce motion, underlined links). */
  inkLook: LookV7
  setInkLook: (patch: Partial<Omit<LookV7, 'v'>>) => void
}

const ThemeContext = createContext<ThemeValue | null>(null)

function readAppearance(): Appearance {
  try {
    const v = localStorage.getItem(APPEARANCE_KEY)
    if (v === 'light' || v === 'dark' || v === 'system') return v
    const site = localStorage.getItem(SITE_APPEARANCE_KEY)
    if (site === 'light' || site === 'dark') return site
  } catch {
    /* private mode */
  }
  // Owner's choice (2026-12): two modes, dark by default.
  return 'dark'
}

function readLook(): Look {
  try {
    const raw = localStorage.getItem(LOOK_KEY)
    return raw ? sanitizeLook(JSON.parse(raw)) : DEFAULT_LOOK
  } catch {
    return DEFAULT_LOOK
  }
}

/** Look v7: its own key, else migrated from the v6 look (theme/look.ts). */
function readInkLook(): LookV7 {
  try {
    const own = localStorage.getItem(LOOK_V7_KEY)
    return sanitizeLookV7(JSON.parse(own ?? localStorage.getItem(LOOK_KEY) ?? 'null'))
  } catch {
    return sanitizeLookV7(null)
  }
}

function readRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((id): id is string => typeof id === 'string' && PALETTE_BY_ID.has(id)).slice(0, MAX_RECENT) : []
  } catch {
    return []
  }
}

function systemMode(): ThemeMode {
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [appearance, setAppearanceState] = useState<Appearance>(readAppearance)
  const [system, setSystem] = useState<ThemeMode>(systemMode)
  const [look, setLookState] = useState<Look>(readLook)
  const ink = useInk()
  const [inkLook, setInkLookState] = useState<LookV7>(readInkLook)
  // Under Nexora Ink the v7 attributes are on <html>; without it they are removed.
  // Ink's icons and manifest follow the switch (theme/inkIcons.ts).
  useEffect(() => applyInkIcons(ink), [ink])
  useEffect(() => {
    const root = document.documentElement
    for (const [k, v] of Object.entries(lookAttributesV7(inkLook))) {
      if (ink && v !== undefined) root.setAttribute(k, v)
      else root.removeAttribute(k)
    }
  }, [ink, inkLook])
  const setInkLook = useCallback((patch: Partial<Omit<LookV7, 'v'>>) => {
    setInkLookState((prev) => {
      const next = sanitizeLookV7({ ...prev, ...patch, v: 7 })
      try {
        localStorage.setItem(LOOK_V7_KEY, JSON.stringify(next))
      } catch {
        /* still applies for this visit */
      }
      return next
    })
  }, [])
  const [recentThemes, setRecent] = useState<string[]>(readRecent)
  const shown = look

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: light)')
    if (!mq) return
    const onChange = (e: MediaQueryListEvent) => setSystem(e.matches ? 'light' : 'dark')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const palette = PALETTE_BY_ID.get(shown.theme) ?? PALETTE_BY_ID.get(DEFAULT_PALETTE)!
  const preferredMode: ThemeMode = appearance === 'system' ? system : appearance
  const mode = resolveMode(palette, preferredMode)
  const modeLocked = !(palette.dark && palette.light)

  // A mode change never animates under Nexora Ink: transitions are off for one frame (01 §7).
  const lastMode = useRef(mode)
  useEffect(() => {
    if (lastMode.current === mode) return
    lastMode.current = mode
    if (!ink) return
    const root = document.documentElement
    root.setAttribute('data-theme-switching', '')
    let b = 0
    const a = requestAnimationFrame(() => {
      b = requestAnimationFrame(() => root.removeAttribute('data-theme-switching'))
    })
    return () => {
      cancelAnimationFrame(a)
      cancelAnimationFrame(b)
      root.removeAttribute('data-theme-switching')
    }
  }, [mode, ink])

  useEffect(() => {
    const root = document.documentElement
    for (const [k, v] of Object.entries(lookAttributes(shown, mode))) {
      if (v === undefined) root.removeAttribute(k)
      else root.setAttribute(k, v)
    }
    root.classList.toggle('dark', mode === 'dark')
    const bg = ink ? INK[mode].bg : palette[mode]?.bg[0] && oklchToHex(palette[mode]!.bg[0])
    if (bg) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg)
  }, [shown, mode, palette, ink])

  useEffect(() => {
    void loadUiFont(shown.font)
  }, [shown.font])
  useEffect(() => {
    void loadCodeFont(shown.codeFont)
  }, [shown.codeFont])
  // A theme can set its headings and its long reading in faces of its own.
  useEffect(() => {
    const st = STYLE_BY_ID.get(shown.style)
    if (st?.displayFont) void loadUiFont(st.displayFont)
    if (st?.readFont) void loadUiFont(st.readFont)
  }, [shown.style])
  // Personal heading and reading faces.
  useEffect(() => {
    if (shown.headingFont !== 'theme') void loadUiFont(shown.headingFont)
    if (shown.readFont !== 'theme') void loadUiFont(shown.readFont)
  }, [shown.headingFont, shown.readFont])
  // Solutions are a small corner of the app — fetch their face only once a
  // solution actually mounts (gate/solution/GateSolution.tsx), not on every page.

  const setAppearance = useCallback((a: Appearance) => {
    setAppearanceState(a)
    try {
      if (a === 'system') localStorage.removeItem(APPEARANCE_KEY)
      else localStorage.setItem(APPEARANCE_KEY, a)
    } catch {
      /* ignore */
    }
  }, [])

  /** Follow the site's default mode without saving it as this person's own choice. */
  const followSiteMode = useCallback((m: ThemeMode) => {
    try {
      localStorage.setItem(SITE_APPEARANCE_KEY, m)
    } catch {
      /* ignore */
    }
    setAppearanceState(m)
  }, [])

  // Two modes only: light and dark.
  const cycle = useCallback(() => {
    setAppearance(mode === 'dark' ? 'light' : 'dark')
  }, [mode, setAppearance])

  const setLook = useCallback((patch: Partial<Look>) => {
    setLookState((prev) => {
      const next = sanitizeLook({ ...prev, ...patch })
      try {
        localStorage.setItem(LOOK_KEY, JSON.stringify(next))
      } catch {
        /* the in-memory look still applies for this session */
      }
      return next
    })
    if (patch.theme) {
      const id = patch.theme
      setRecent((prev) => {
        const next = [id, ...prev.filter((x) => x !== id)].slice(0, MAX_RECENT)
        try {
          localStorage.setItem(RECENT_KEY, JSON.stringify(next))
        } catch {
          /* ignore */
        }
        return next
      })
    }
  }, [])

  const resetLook = useCallback(() => setLook(DEFAULT_LOOK), [setLook])

  const value = useMemo<ThemeValue>(
    () => ({
      appearance,
      setAppearance,
      followSiteMode,
      cycle,
      mode,
      resolved: mode,
      modeLocked,
      preferredMode,
      look,
      shown,
      palette,
      setLook,
      applyLook: setLook,
      resetLook,
      recentThemes,
      inkLook,
      setInkLook,
    }),
    [appearance, setAppearance, followSiteMode, cycle, mode, modeLocked, preferredMode, look, shown, palette, setLook, resetLook, recentThemes, inkLook, setInkLook],
  )
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>')
  return ctx
}
