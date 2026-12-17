/*
  Run checks of lesson 02-03's Go deeper problems (LESSON-SPEC.md §3): each
  gets the learner's answer and says whether it holds. The patch is applied
  with the shop's own mergePatch (code/merge-patch.js, RFC 7396), the same
  function the shop's PATCH handler uses.
*/
import { mergePatch, readPatch } from './code/merge-patch.js'

// not-shown: the stored address and the one the learner's patch must produce (JSON data, the same in every language)
const before = { name: 'Asha Rao', line: '14 Lake Road', landmark: 'Opposite the bus stand', city: 'Pune', pin: '411001', contact: { phone: '+91 20 2555 0101', email: 'asha@example.com' } }
// not-shown: see above
const after = { name: 'Asha Rao', line: '14 Lake Road', city: 'Pune', pin: '411038', contact: { phone: '+91 20 2555 0199', email: 'asha@example.com' } }

/** JSON with object keys in order, so two equal objects give equal text. */
const sorted = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(sorted).join(',')}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${sorted((v as Record<string, unknown>)[k])}`).join(',')}}` : JSON.stringify(v)

/** p3: a JSON merge patch that turns `before` into `after`, applied once and then again. */
export function addressPatch(answer: unknown): boolean {
  if (typeof answer !== 'string') return false
  const patch = readPatch(answer)
  if (!patch) return false
  const once = mergePatch(before, patch)
  const twice = mergePatch(once, patch)
  return sorted(once) === sorted(after) && sorted(twice) === sorted(after)
}
