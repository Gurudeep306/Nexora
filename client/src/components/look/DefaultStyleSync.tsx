import { useEffect } from 'react'
import { useSite } from '@/context/SiteContext'
import { useTheme } from '@/context/ThemeContext'

/**
 * The site's default theme (Admin → Site). The server already writes it into
 * the page for the first paint (src/site-index.js); this keeps it current when
 * the admin changes it while the page is open. It shows only for people with
 * no theme of their own, and is never saved as their choice. Renders nothing.
 */
export function DefaultStyleSync() {
  const { status } = useSite()
  const { applySiteDefault } = useTheme()
  const loaded = status !== null && status !== undefined
  const want = status?.defaultStyle ?? null
  useEffect(() => {
    if (loaded) applySiteDefault(want)
  }, [loaded, want, applySiteDefault])
  return null
}
