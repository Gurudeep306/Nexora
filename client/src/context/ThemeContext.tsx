import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { DEFAULT_LOOK, hiveLook, isHivePath, lookAttributes, sanitizeLook, type Look } from '@/theme/look'
import { PALETTE_BY_ID, DEFAULT_PALETTE, resolveMode, type Palette, type ThemeMode } from '@/theme/palettes'
import { oklchToHex } from '@/theme/color'
import { loadCodeFont, loadUiFont } from '@/theme/fontLoaders'
import { STYLE_BY_ID } from '@/theme/styles'

export type Appearance = 'light' | 'dark' | 'system'
export type { Look }

const APPEARANCE_KEY = 'nexora:appearance'
export const LOOK_KEY = 'nexora:look'
/** The site's default theme as last seen (Admin → Site); never a visitor's own choice. */
export const SITE_STYLE_KEY = 'nexora:site-style'
const RECENT_KEY = 'nexora:recent-themes'
const MAX_RECENT = 6

interface ThemeValue {
  /** The user's preference. */
  appearance: Appearance
  setAppearance: (a: Appearance) => void
  /** Light → dark → system. */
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
  /** The look actually on the page: `look`, except inside Hive (see hiveLook). */
  shown: Look
  /** Hive's route calls this while mounted, so Hive keeps its pre-journal look. */
  setHiveScope: (on: boolean) => void
  palette: Palette
  /** Change part of the look; the result is validated. */
  setLook: (patch: Partial<Look>) => void
  /** Replace the whole look at once (an account's saved look). */
  applyLook: (l: Partial<Look>) => void
  resetLook: () => void
  /**
   * The site's default theme arrived or changed (Admin → Site). It shows for
   * people with no theme of their own, and is never saved as their choice,
   * so a later change of the default reaches them too.
   */
  applySiteDefault: (style: string | null) => void
  /** Most recently applied themes, newest first. */
  recentThemes: string[]
}

const ThemeContext = createContext<ThemeValue | null>(null)

function readAppearance(): Appearance {
  try {
    const v = localStorage.getItem(APPEARANCE_KEY)
    if (v === 'light' || v === 'dark' || v === 'system') return v
  } catch {
    /* private mode */
  }
  return 'system'
}

const STYLE_ID = /^[a-z-]{2,40}$/

/** The site's default theme: the server writes it into the page; else the last one seen. */
function readSiteStyle(): string | null {
  const meta = document.querySelector('meta[name="nx-default-style"]')?.getAttribute('content') ?? ''
  if (STYLE_ID.test(meta)) return meta
  try {
    const kept = localStorage.getItem(SITE_STYLE_KEY) ?? ''
    return STYLE_ID.test(kept) ? kept : null
  } catch {
    return null
  }
}

/** The look for someone with no theme of their own: the site default, else the built-in one. */
function siteLook(style: string | null): Look {
  return style ? sanitizeLook({ v: 6, style }) : DEFAULT_LOOK
}

/** True once this device has a theme of its own (chosen, or an account's saved look). */
function hasOwnLook(): boolean {
  try {
    return !!localStorage.getItem(LOOK_KEY)
  } catch {
    return true // storage blocked: leave the look alone
  }
}

function readLook(): Look {
  try {
    const raw = localStorage.getItem(LOOK_KEY)
    return raw ? sanitizeLook(JSON.parse(raw)) : siteLook(readSiteStyle())
  } catch {
    return siteLook(readSiteStyle())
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
  const [recentThemes, setRecent] = useState<string[]>(readRecent)
  const [hiveScope, setHiveScope] = useState(() => isHivePath(window.location.pathname))
  const shown = useMemo(() => (hiveScope ? hiveLook(look) : look), [hiveScope, look])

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

  useEffect(() => {
    const root = document.documentElement
    for (const [k, v] of Object.entries(lookAttributes(shown, mode))) {
      if (v === undefined) root.removeAttribute(k)
      else root.setAttribute(k, v)
    }
    root.classList.toggle('dark', mode === 'dark')
    const bg = palette[mode]?.bg[0]
    if (bg) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', oklchToHex(bg))
  }, [shown, mode, palette])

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

  const cycle = useCallback(() => {
    setAppearance(appearance === 'light' ? 'dark' : appearance === 'dark' ? 'system' : 'light')
  }, [appearance, setAppearance])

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

  // Back to the site's default theme, and no longer a choice of their own.
  const resetLook = useCallback(() => {
    try {
      localStorage.removeItem(LOOK_KEY)
    } catch {
      /* ignore */
    }
    setLookState(siteLook(readSiteStyle()))
  }, [])

  const applySiteDefault = useCallback((style: string | null) => {
    const id = style && STYLE_ID.test(style) ? style : null
    try {
      if (id) localStorage.setItem(SITE_STYLE_KEY, id)
      else localStorage.removeItem(SITE_STYLE_KEY)
    } catch {
      /* the page's own copy still applies */
    }
    if (hasOwnLook()) return
    const next = siteLook(id)
    setLookState((prev) => (prev.style === next.style ? prev : next))
  }, [])

  const value = useMemo<ThemeValue>(
    () => ({
      appearance,
      setAppearance,
      cycle,
      mode,
      resolved: mode,
      modeLocked,
      preferredMode,
      look,
      shown,
      setHiveScope,
      palette,
      setLook,
      applyLook: setLook,
      resetLook,
      applySiteDefault,
      recentThemes,
    }),
    [appearance, setAppearance, cycle, mode, modeLocked, preferredMode, look, shown, palette, setLook, resetLook, applySiteDefault, recentThemes],
  )
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>')
  return ctx
}
