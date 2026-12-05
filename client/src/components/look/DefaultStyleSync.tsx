import { useEffect } from 'react'
import { useSite } from '@/context/SiteContext'
import { useTheme, LOOK_KEY } from '@/context/ThemeContext'
import { sanitizeLook } from '@/theme/look'
import { setSiteMaterial } from '@/theme/material'

export function DefaultStyleSync() {
  const { status } = useSite()
  const { look, setLook, setAppearance, followSiteMode } = useTheme()
  const cfg = status?.themeConfig ?? null

  useEffect(() => {
    if (!cfg) return
    let chosen = false
    let chosenMode = false
    try {
      chosen = !!localStorage.getItem(LOOK_KEY)
      chosenMode = !!localStorage.getItem('nexora:appearance')
    } catch {
      chosen = true
      chosenMode = true
    }
    // The site's box material: everyone's default, or everyone's when enforced.
    setSiteMaterial(
      { dark: cfg.matDark, light: cfg.matLight, darkStrength: cfg.matDarkStrength, lightStrength: cfg.matLightStrength },
      !!cfg.enforceForAll,
    )
    if (cfg.enforceForAll || !chosen) {
      const next = sanitizeLook({ ...look, v: 6, ...cfg, style: 'nexora' })
      if (JSON.stringify(next) !== JSON.stringify(look)) setLook(next)
    }
    // Light or dark: the person's own pick (sign-in page, top bar, Appearance) wins unless enforced.
    if (cfg.mode === 'light' || cfg.mode === 'dark') {
      if (cfg.enforceForAll) setAppearance(cfg.mode)
      else if (!chosenMode) followSiteMode(cfg.mode)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(cfg)])

  return null
}
