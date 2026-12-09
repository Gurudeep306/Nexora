/*
  Adapter: ICU MessageFormat through intl-messageformat (FormatJS,
  BSD-3-Clause, pinned in client/package.json; TECH.md §4). The course calls
  only `compileMessage`; replacing the library touches this file alone
  (TECH.md §1 rule 3).
*/
import { IntlMessageFormat } from 'intl-messageformat'

/** A compiled message: values in, text out. */
export type CompiledMessage = (values?: Record<string, unknown>) => string

/** Compiles one ICU message for a locale. Throws on a syntax error, naming it. */
export function compileMessage(message: string, locale: string): CompiledMessage {
  const fmt = new IntlMessageFormat(message, locale)
  return (values) => {
    const out = fmt.format(values as Record<string, string | number | boolean | Date | null | undefined>)
    return Array.isArray(out) ? out.join('') : String(out)
  }
}
