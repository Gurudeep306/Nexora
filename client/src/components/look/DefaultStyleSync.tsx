import { useEffect } from 'react'
import { useSite } from '@/context/SiteContext'
import { useTheme, LOOK_KEY } from '@/context/ThemeContext'
import { sanitizeLook } from '@/theme/look'

export function DefaultStyleSync() {
  const { status } = useSite()
  const { look, setLook, setPreferredMode } = useTheme()
  const cfg = status?.themeConfig ?? null

  useEffect(() => {
    if (!cfg) return
    let chosen = false
    try {
      chosen = !!localStorage.getItem(LOOK_KEY)
    } catch {
      chosen = true
    }
    if (cfg.enforceForAll || !chosen) {
      const next = sanitizeLook({ ...look, v: 6, ...cfg, style: 'nexora' })
      if (JSON.stringify(next) !== JSON.stringify(look)) setLook(next)
      if (cfg.mode === 'light' || cfg.mode === 'dark') setPreferredMode(cfg.mode)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(cfg)])

  return null
}
