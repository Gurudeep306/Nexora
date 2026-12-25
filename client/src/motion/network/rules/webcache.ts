/*
  A web cache, request by request. Pure rules, no drawing. A stored copy is
  fresh for `fresh` seconds; after that the cache asks the server whether it has
  changed (a conditional GET). Compared with a plain recount in
  tests/network-app.test.js.
  Exports: serve.
*/
export interface Want {
  at: number
  file: string
}
export type Outcome = 'miss' | 'hit' | 'unchanged' | 'changed'
export interface Served extends Want {
  outcome: Outcome
  /** The body crossed the link to the server. */
  body: boolean
  /** A message crossed the link to the server. */
  asked: boolean
}
/** `edits`: when a file was changed on the server. */
export function serve(wants: Want[], fresh: number, edits: Want[] = []): Served[] {
  const copy = new Map<string, { taken: number; checked: number }>()
  return wants.map((w) => {
    const c = copy.get(w.file)
    if (c && w.at < c.checked + fresh) return { ...w, outcome: 'hit', body: false, asked: false }
    const changed = c && edits.some((e) => e.file === w.file && e.at > c.taken && e.at <= w.at)
    const outcome: Outcome = !c ? 'miss' : changed ? 'changed' : 'unchanged'
    copy.set(w.file, { taken: outcome === 'unchanged' ? c!.taken : w.at, checked: w.at })
    return { ...w, outcome, body: outcome !== 'unchanged', asked: true }
  })
}
