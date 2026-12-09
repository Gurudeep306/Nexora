/*
  The page's catalogs: English always, the pseudo-language for checking
  layouts (VISUALS.md §6.1). More languages are added to
  content/engineering/languages.json and here, one JSON file each.
*/
import en from './en.json'
import pseudo from './pseudo.json'
import { createT, type Translator } from './t.ts'

export const CATALOGS = { en, pseudo } as const

export function translator(lang: string, onMissing?: (id: string) => void): Translator {
  return createT({ lang, catalogs: CATALOGS, onMissing })
}
