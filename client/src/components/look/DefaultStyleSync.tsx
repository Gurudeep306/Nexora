import { useEffect } from 'react'
import { useSite } from '@/context/SiteContext'
import { useTheme, LOOK_KEY } from '@/context/ThemeContext'
import { sanitizeLook } from '@/theme/look'

/**
 * Syncs the Admin-configured theme (Admin → Site → Theme Control) to visitors
 * who haven't chosen a look of their own, or to everyone when enforceForAll is on.
 */
export function DefaultStyleSync() {
  const { status } = useSite()
  const { look, setLook } = useTheme()
  const cfg = status?.themeConfig ?? null
  const wantStyle = cfg?.style ?? status?.defaultStyle ?? null

  useEffect(() => {
    if (!wantStyle && !cfg) return
    let chosen = false
    try {
      chosen = !!localStorage.getItem(LOOK_KEY)
    } catch {
      chosen = true
    }
    if (cfg?.enforceForAll || !chosen) {
      const next = sanitizeLook({
        ...look,
        v: 6,
        ...(cfg ?? {}),
        style: wantStyle ?? look.style,
      })
      if (JSON.stringify(next) !== JSON.stringify(look)) {
        setLook(next)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantStyle, JSON.stringify(cfg)])

  return null
}
