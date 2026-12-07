/*
  NexoraGuru for Mac and Windows (desktop/ in the repo). The installers are on
  the "desktop" GitHub release, published by .github/workflows/desktop-apps.yml
  after both apps were built, installed and opened on real machines. These
  links never change; each build replaces the files behind them.
*/
const RELEASE = 'https://github.com/Gurudeep306/Nexora/releases/download/desktop'

export const DESKTOP_DOWNLOADS = {
  mac: `${RELEASE}/NexoraGuru.dmg`,
  windows: `${RELEASE}/NexoraGuru-setup.exe`,
} as const

export type DesktopOs = keyof typeof DESKTOP_DOWNLOADS

/** True inside the NexoraGuru app itself (its helper script sets this). */
export function inDesktopApp(): boolean {
  return typeof window !== 'undefined' && (window as unknown as { __NEXORA_APP__?: boolean }).__NEXORA_APP__ === true
}

/** The visitor's computer, when it is one the apps run on. */
export function detectDesktopOs(): DesktopOs | null {
  if (typeof navigator === 'undefined') return null
  const ua = navigator.userAgent
  // iPads report themselves as Macs; a touch screen tells them apart.
  if (/Macintosh|Mac OS X/.test(ua) && !(navigator.maxTouchPoints > 1)) return 'mac'
  if (/Windows NT/.test(ua)) return 'windows'
  return null
}
