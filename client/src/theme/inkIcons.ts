/*
  Nexora Ink's icons and manifest (docs/redesign/06 A3), from
  client/public/ink/ (scripts/brand/render-ink-icons.mjs). Under Ink the
  page's icon, apple-touch-icon and manifest links point there; without it
  they go back to the old ones. client/index.html does the same at first
  paint; this keeps them right when the switch changes during a visit. At
  the flip the files move to the site root and this goes away.
*/
export const INK_ICON_LINKS: [selector: string, inkHref: string][] = [
  ['link[rel="icon"][type="image/svg+xml"]', '/ink/icon.svg'],
  ['link[rel="icon"]:not([type])', '/ink/favicon.ico'],
  ['link[rel="apple-touch-icon"]', '/ink/apple-touch-icon.png'],
  ['link[rel="manifest"]', '/ink/manifest.webmanifest'],
]

export function applyInkIcons(ink: boolean) {
  for (const [sel, inkHref] of INK_ICON_LINKS) {
    const link = document.querySelector<HTMLLinkElement>(sel)
    if (!link) continue
    if (!link.dataset.oldHref) link.dataset.oldHref = link.getAttribute('href') ?? ''
    const href = ink ? inkHref : link.dataset.oldHref
    if (link.getAttribute('href') !== href) link.setAttribute('href', href)
    // Ink's favicon.ico holds one 32×32 image.
    if (link.hasAttribute('sizes')) {
      if (link.dataset.oldSizes === undefined) link.dataset.oldSizes = link.getAttribute('sizes') ?? ''
      link.setAttribute('sizes', ink ? '32x32' : link.dataset.oldSizes)
    }
  }
}
