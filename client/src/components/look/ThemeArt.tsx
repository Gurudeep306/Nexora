/**
 * The art theme's painting across the top of the page, and a strip of its
 * pattern along the foot (theme/packs.css). Drawn only while the theme's art
 * is on (<html data-art>); pure decoration, so hidden from screen readers.
 * `page`: the landing and sign-in pages, where it is the page's backdrop.
 */
export function ThemeArt({ page = false }: { page?: boolean }) {
  return (
    <div className={page ? 'theme-art theme-art--page' : 'theme-art'} aria-hidden="true">
      <div className="theme-art__paint" />
    </div>
  )
}

export function ThemeArtFoot() {
  return <div className="theme-art-foot" aria-hidden="true" />
}
