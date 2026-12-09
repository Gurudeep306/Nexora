/*
  The registry of event kinds (CONTRACTS.md C2). Every kind an engine emits is
  registered here once: the engine that emits it, the shape of its `data`, and
  the message id of its step-list line (`eng.event.<kind>`, which must exist in
  i18n/en.json). The event log refuses a kind that is not registered, and a
  test fails if any engine emits one.

  Each engine's phase adds its own kinds here (P03 jsrun, P04 sandbox, P05
  browser, …). No engine exists yet, so the list starts empty.
*/
import type { EngineName } from '../contracts.ts'

/** The type of one field of an event's data. A trailing '?' marks it optional. */
export type FieldType = 'string' | 'number' | 'integer' | 'boolean' | 'bytes' | 'object' | 'array' | 'unknown'
export type FieldSpec = FieldType | `${FieldType}?`

export interface KindSpec {
  engine: EngineName
  /** the fields of `data` and their types; no other field is allowed */
  data: Record<string, FieldSpec>
}

/** Every registered kind. Keys are the kind ('http.request'); the message id is `eng.event.<kind>`. */
export const KINDS: Record<string, KindSpec> = {}

/** The message id of a kind's step-list line. */
export const messageIdOf = (kind: string): string => `eng.event.${kind}`

/** A registry the event log checks against: the real one, or a test's own. */
export type KindRegistry = Readonly<Record<string, KindSpec>>

/** Problems with an event's kind or data, as plain sentences for tests and logs (empty when it is valid). */
export function checkEventData(registry: KindRegistry, kind: string, data: Record<string, unknown>): string[] {
  const spec = registry[kind]
  if (!spec) return [`kind "${kind}" is not registered in engines/kinds.ts`]
  const problems: string[] = []
  for (const [field, typeSpec] of Object.entries(spec.data)) {
    const optional = typeSpec.endsWith('?')
    const type = (optional ? typeSpec.slice(0, -1) : typeSpec) as FieldType
    const value = data[field]
    if (value === undefined) {
      // not-shown: problems are for tests and engine logs
      if (!optional) problems.push(`${kind}: data.${field} is missing`)
      continue
    }
    // not-shown: problems are for tests and engine logs
    if (!matches(type, value)) problems.push(`${kind}: data.${field} should be ${type}`)
  }
  for (const field of Object.keys(data)) {
    // not-shown: problems are for tests and engine logs
    if (!(field in spec.data)) problems.push(`${kind}: data.${field} is not in the registered shape`)
  }
  return problems
}

function matches(type: FieldType, v: unknown): boolean {
  switch (type) {
    case 'string':
      return typeof v === 'string'
    case 'number':
      return typeof v === 'number' && Number.isFinite(v)
    case 'integer':
      return Number.isSafeInteger(v)
    case 'boolean':
      return typeof v === 'boolean'
    case 'bytes':
      return v instanceof Uint8Array
    case 'array':
      return Array.isArray(v)
    case 'object':
      return typeof v === 'object' && v !== null && !Array.isArray(v) && !(v instanceof Uint8Array)
    case 'unknown':
      return true
  }
}
