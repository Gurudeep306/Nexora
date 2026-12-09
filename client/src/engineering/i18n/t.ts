/*
  t(id, values): every word a learner reads that is not lesson text
  (LESSON-SPEC.md §5). Messages are ICU MessageFormat in
  i18n/<lang>.json; a message missing in the learner's language falls back to
  English, and a message missing in English shows its id (so it is noticed)
  and is reported.

  The catalogs are passed in rather than imported, so the same code runs in
  the page (i18n/index.ts loads them) and in Node tests.
*/
import { compileMessage, type CompiledMessage } from '../adapters/messageformat.ts'

export type Catalog = Readonly<Record<string, string>>

export interface TranslatorOptions {
  /** the learner's language: 'en', 'hi', … or 'pseudo' */
  lang: string
  /** catalogs by language; 'en' is required (the fallback) */
  catalogs: Readonly<Record<string, Catalog>>
  /** told once about each id with no English message */
  onMissing?: (id: string) => void
}

export interface Translator {
  (id: string, values?: Record<string, unknown>): string
  lang: string
  /** whether the learner's own language has this id (false means English is shown) */
  has(id: string): boolean
}

/** The locale passed to Intl for a language code (the pseudo-language formats numbers as English). */
const localeOf = (lang: string): string => (lang === 'pseudo' ? 'en' : lang)

export function createT({ lang, catalogs, onMissing }: TranslatorOptions): Translator {
  const en = catalogs.en
  if (!en) throw new Error('createT: the English catalog is required (it is the fallback)')
  const own = catalogs[lang] ?? {}
  const compiled = new Map<string, CompiledMessage>()
  const reported = new Set<string>()

  const lookup = (id: string): { text: string; locale: string } | null => {
    if (own[id] !== undefined) return { text: own[id], locale: localeOf(lang) }
    if (en[id] !== undefined) return { text: en[id], locale: 'en' }
    return null
  }

  const t = ((id: string, values?: Record<string, unknown>): string => {
    const found = lookup(id)
    if (!found) {
      if (!reported.has(id)) {
        reported.add(id)
        onMissing?.(id)
      }
      return id
    }
    const key = `${found.locale}\u0000${id}`
    let fn = compiled.get(key)
    if (!fn) {
      fn = compileMessage(found.text, found.locale)
      compiled.set(key, fn)
    }
    return fn(values)
  }) as Translator
  t.lang = lang
  t.has = (id: string) => own[id] !== undefined
  return t
}
