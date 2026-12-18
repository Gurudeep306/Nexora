/*
  The key the Ink shell remounts a page by (components/shell/InkShell.tsx).
  Normally each path is its own page. A page whose item opens in a side
  sheet with its own address keeps one key for the list and every item, so
  opening and closing the sheet doesn't throw the list away (its scroll, its
  loaded rows, its keyboard cursor and focus). Pure; tested in
  tests/page-key.test.js.
*/
const SHEET_PAGES = ['/submissions']

export function pageKey(pathname: string): string {
  for (const base of SHEET_PAGES) if (pathname === base || pathname.startsWith(`${base}/`)) return base
  return pathname
}
