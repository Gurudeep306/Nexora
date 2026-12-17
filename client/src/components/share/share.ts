import { encodeQr, qrArt } from '@/components/profile/qr'

/*
  Sharing on a phone opens the phone's own share sheet in one tap (05 §11,
  web.dev Web Share); our sheet is for computers and when that is missing or
  fails. Returns true when the phone's sheet took it.
*/
export async function shareFirst(data: { title: string; text?: string; url: string }): Promise<boolean> {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return false
  // Only on touch screens: on a computer our sheet has more ways to share.
  if (!window.matchMedia?.('(pointer: coarse)').matches) return false
  if (navigator.canShare && !navigator.canShare(data)) return false
  try {
    await navigator.share(data)
    return true
  } catch (e) {
    // Closing the sheet is a choice, not a failure: don't open ours on top.
    return (e as DOMException)?.name === 'AbortError'
  }
}

/** The link as a plain black-on-white QR (quiet zone 4, level M), for screens and for print. */
export function plainQr(url: string): { svg: string; size: number } {
  const art = qrArt(encodeQr(url, 'M'), { quiet: 4, ink: '#000000', paper: '#FFFFFF', eye: '#000000' })
  return { size: art.size, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${art.size} ${art.size}" shape-rendering="crispEdges"><rect width="${art.size}" height="${art.size}" fill="#FFFFFF"/>${art.svg}</svg>` }
}
