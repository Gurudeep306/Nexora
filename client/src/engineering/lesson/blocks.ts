/*
  The block parser for lesson language files (en.md, hi.md, …;
  LESSON-SPEC.md §3, CONTRACTS.md C6). A file is Markdown split by block
  markers: a line `@@ <marker>` starts a block that runs to the next marker or
  the end of the file. The player, the checker and the studio all use this one
  parser.

  Markers look like:
    @@ question                  a step, check question or other lesson.json id
    @@ predict-1.a.why           an option, or an option's reason
    @@ line server.js:4          one line of a code file
    @@ file pages.js             a support file's one-line purpose
    @@ label scene.sendBoth.pay  words shown inside a view
    @@ indepth browsers-differ   a folded "In depth" section
    @@ drill d1 / drill d1.model a drill question and its model answer
    @@ source rfc9110-9.2.1      a source's citation text
    @@ deeper model              "Go deeper": the formal model (UNIVERSITY.md §2)
    @@ deeper p1 / p1.model      a Go deeper problem, its model answer (p1.a: a choice)
    @@ test cache-fresh          a lab test's one-line description (lab/en.md)
*/
import type { LessonBlocks } from '../contracts.ts'

/** The kinds of marker. 'id' is any lesson.json id (steps, check questions, options). */
export type MarkerKind = 'id' | 'line' | 'file' | 'label' | 'indepth' | 'drill' | 'source' | 'deeper' | 'test'

export interface Marker {
  /** the whole marker text after '@@ ', as the block's key */
  key: string
  kind: MarkerKind
  /** for 'line': the file and line number; for the rest, the name after the kind word */
  name: string
  file?: string
  line?: number
  /** the 1-based line of the marker in the language file */
  at: number
}

export interface ParseProblem {
  /** the 1-based line in the language file */
  at: number
  message: string
}

export interface ParsedBlocks extends LessonBlocks {
  markers: Marker[]
  problems: ParseProblem[]
}

const MARKER = /^@@[ \t]+(.+?)[ \t]*$/
const ID = /^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)*$/
const LINE = /^line[ \t]+([^\s:]+):([1-9][0-9]*)$/
const NAMED = /^(file|label|indepth|drill|source|deeper|test)[ \t]+(\S+)$/

/** Reads one marker's text. Returns null when it is not a valid marker. */
export function parseMarker(text: string, at: number): Marker | null {
  const line = LINE.exec(text)
  if (line) return { key: `line ${line[1]}:${Number(line[2])}`, kind: 'line', name: `${line[1]}:${Number(line[2])}`, file: line[1], line: Number(line[2]), at }
  const named = NAMED.exec(text)
  if (named) {
    const kind = named[1] as MarkerKind
    const name = named[2]
    // file names keep their dots and slashes; the others are ids
    if (kind !== 'file' && kind !== 'label' && !ID.test(name)) return null
    if (kind === 'label' && !/^[A-Za-z0-9][\w.-]*$/.test(name)) return null
    return { key: `${kind} ${name}`, kind, name, at }
  }
  if (ID.test(text)) return { key: text, kind: 'id', name: text, at }
  return null
}

/** Splits a language file into its blocks, with every problem it finds (text before the first marker, bad or repeated markers, empty blocks). */
export function parseBlocksDetailed(source: string): ParsedBlocks {
  const blocks: Record<string, string> = {}
  const markers: Marker[] = []
  const problems: ParseProblem[] = []
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  let current: Marker | null = null
  let skipping = false // inside the body of an invalid marker (already reported)
  let body: string[] = []

  const close = () => {
    if (!current) return
    const text = body.join('\n').trim()
    if (!text) problems.push({ at: current.at, message: `block "${current.key}" is empty` })
    blocks[current.key] = text
  }

  lines.forEach((raw, i) => {
    const at = i + 1
    const m = MARKER.exec(raw)
    if (m) {
      close()
      const marker = parseMarker(m[1], at)
      body = []
      if (!marker) {
        problems.push({ at, message: `"@@ ${m[1]}" is not a valid block marker` })
        current = null
        skipping = true
        return
      }
      skipping = false
      if (marker.key in blocks || markers.some((x) => x.key === marker.key)) {
        problems.push({ at, message: `block "${marker.key}" appears twice` })
      }
      markers.push(marker)
      current = marker
      return
    }
    if (!current) {
      if (raw.trim() && !skipping) problems.push({ at, message: 'text before the first block marker' })
      return
    }
    body.push(raw)
  })
  close()
  return { blocks, markers, problems }
}

/** The contract's shape (C6): `{ blocks }` keyed by marker. Throws on the first problem. */
export function parseBlocks(source: string): LessonBlocks {
  const parsed = parseBlocksDetailed(source)
  if (parsed.problems.length) {
    const p = parsed.problems[0]
    throw new SyntaxError(`line ${p.at}: ${p.message}`)
  }
  return { blocks: parsed.blocks }
}
