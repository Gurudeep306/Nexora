/*
  The rules of an atlas page that need no compiler. Used by verify.mjs and by
  tests/languages-atlas.test.js.
*/
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const PATH_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../client/src/learn/content/languages/path')

/** The shared path's stops (their order is the path's own business). */
export function pathStops() {
  const src = fs.readdirSync(PATH_DIR).map((f) => fs.readFileSync(path.join(PATH_DIR, f), 'utf8')).join('\n')
  return [...src.matchAll(/id: '(pl-[a-z-]+)'/g)].map((m) => m[1])
}

/** What a page's program and its results come down to: a new run is needed when this changes. */
export const stampOf = (s) => createHash('sha256').update(JSON.stringify([s.code, s.files ?? [], s.in ?? '', s.out ?? '', s.err ?? ''])).digest('hex').slice(0, 16)

/** Does `real` say what the page says? "…" matches anything within a line. */
export function matches(page, real) {
  if (!page.includes('…')) return page === real
  const re = page.split('…').map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[^\\n]*?')
  return new RegExp(`^${re}$`).test(real)
}

export const LIMITS = {
  /** A line of code: longer ones scroll sideways on a laptop too. */
  width: 64,
  lines: 22,
  /** `pl-projects` is a whole small program. */
  projectLines: 36,
  note: 150,
  line: 90,
}

/** What is wrong with a page, as sentences. */
export function problems(id, data, known) {
  const out = []
  const say = (stop, what) => out.push(`${id}${stop ? ` ${stop}` : ''}: ${what}`)
  if (!data.line || data.line.length > LIMITS.line) say('', `its line has to be there and at most ${LIMITS.line} characters`)
  for (const k of ['why', 'use', 'not']) {
    const t = data.about?.[k]
    if (!t || t.length > LIMITS.note || !t.endsWith('.')) say('', `about.${k} has to be there, end with a full stop and have at most ${LIMITS.note} characters (it has ${t?.length ?? 0})`)
  }
  if (!data.docs?.length || data.docs.some((d) => !d.label || !/^https:\/\//.test(d.href))) say('', 'name at least one official source in `docs`')
  const stops = Object.keys(data.stops)
  for (const s of stops) if (!known.includes(s)) say(s, 'is not a stop of the path')
  if (data.ready) for (const k of known) if (!stops.includes(k)) say(k, 'is missing: a published page has every stop, as a program or as `none`')
  for (const [name, s] of Object.entries(data.stops)) {
    const text = 'none' in s ? s.none : s.note
    if (!text || text.length > LIMITS.note) say(name, `its line has ${text?.length ?? 0} characters, at most ${LIMITS.note}`)
    if (text && !/[.?!)`]$/.test(text)) say(name, 'its line ends without a full stop')
    if ('none' in s) continue
    const max = name === 'pl-projects' ? LIMITS.projectLines : LIMITS.lines
    const code = [{ name: '', code: s.code }, ...(s.files ?? [])]
    const lines = code.flatMap((f) => f.code.split('\n'))
    if (lines.length > max) say(name, `${lines.length} lines of code, at most ${max}`)
    for (const l of lines) {
      if ([...l].length > LIMITS.width) say(name, `a line of ${[...l].length} characters, at most ${LIMITS.width}: ${l}`)
      if (/\s$/.test(l)) say(name, `spaces at the end of a line: ${l}`)
    }
    if (code.some((f) => /^\n|\n$/.test(f.code))) say(name, 'an empty line at the start or end of the code')
    if (!s.out && !s.err) say(name, 'prints nothing')
  }
  return out
}
