/*
  The names pages gave themselves (useCrumbs), kept on this device by address,
  so a page visited before is listed by its real title ("Defining and calling
  functions") and not by its address ("Pl functions"). Used by the sidebar's
  Continue card and Shortcuts. A lesson of the languages course goes by its
  stop, the name its home uses.
*/
import type { Crumb } from './nav'

const KEY = 'nexora:page-names'
const MAX = 60

let names: Record<string, string> | null = null
function read(): Record<string, string> {
  if (names) return names
  try {
    const got: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    names = got && typeof got === 'object' && !Array.isArray(got) ? (got as Record<string, string>) : {}
  } catch {
    names = {}
  }
  return names
}

/** The name a page is listed by, from the crumbs it set. */
export function listName(path: string, list: readonly Crumb[]): string | undefined {
  return (path.startsWith('/learn/languages/pl-') ? list[0] : list[list.length - 1])?.label
}

export function rememberName(path: string, list: readonly Crumb[]): void {
  const name = listName(path, list)
  const all = read()
  if (!name || all[path] === name) return
  const { [path]: _old, ...rest } = all
  names = Object.fromEntries([[path, name], ...Object.entries(rest)].slice(0, MAX))
  try {
    localStorage.setItem(KEY, JSON.stringify(names))
  } catch {
    /* full or blocked: the address still gives a readable name */
  }
}

export const nameOf = (path: string): string | undefined => {
  const name = read()[path]
  return typeof name === 'string' ? name : undefined
}

export function forgetNames(): void {
  names = {}
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* nothing stored */
  }
}
