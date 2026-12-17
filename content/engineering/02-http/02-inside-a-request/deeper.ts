/*
  Run checks of lesson 02-02's Go deeper problems (LESSON-SPEC.md §3): each
  gets the learner's answer and says whether it holds. The message is read by
  the same HTTP/1.1 reader the Browser model's site uses (h1.ts, RFC 9112),
  so what passes here is what the shop's server would accept.
*/
import { parseRequest } from '../../../../client/src/engineering/engines/browser/core/h1.ts'

const field = (fields: [string, string][], name: string) => fields.filter(([n]) => n.toLowerCase() === name).map(([, v]) => v)

/** p3: a valid HTTP/1.1 request that posts the form text=hi to /comments on blog.example. */
export function commentRequest(answer: unknown): boolean {
  if (typeof answer !== 'string') return false
  const r = parseRequest(answer)
  if (!r.ok || r.request.extra) return false
  const { method, target, headers, body } = r.request
  if (method !== 'POST' || target !== '/comments') return false
  if (field(headers, 'host')[0]?.toLowerCase() !== 'blog.example') return false
  if (field(headers, 'content-type')[0]?.split(';')[0].trim().toLowerCase() !== 'application/x-www-form-urlencoded') return false
  const form = new URLSearchParams(new TextDecoder().decode(body))
  return [...form.keys()].length === 1 && form.get('text') === 'hi'
}
