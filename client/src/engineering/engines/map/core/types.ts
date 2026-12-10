/*
  The Project map's shapes (ENGINES.md §8). Everything here is plain data:
  the static map is read once from the files, and the live flow and impact
  are worked out from it. Lines are 1-based, as an editor shows them.
*/

/** The layers a project's files are grouped into, top (what people see) to bottom (where data lives). */
/** Code-point order: the same on every device (never the locale's). */
import type { Design } from './design.ts'

export const byCode = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

export const LAYERS = ['pages', 'routes', 'services', 'data', 'shared'] as const
export type Layer = (typeof LAYERS)[number]

/** The languages read with a grammar; any other file is listed with nothing read from it. */
export type MapLanguage = 'javascript' | 'typescript' | 'tsx' | 'python' | 'java' | 'cpp'

/** Where a call goes, when the map can tell. */
export interface Target {
  file: string
  /** the function's name in that file ('default' only when the default export has no name) */
  fn: string
}

export interface MapImport {
  /** exactly as written: './orders.js', 'express', '.orders' */
  from: string
  /** the project file it names, or null for a package or a file not in the project */
  file: string | null
  /** what it brings in: imported name → local name. '*' is the whole module, 'default' the default export */
  names: { imported: string; local: string }[]
  kind: 'import' | 'require' | 'dynamic' | 'reexport'
  line: number
}

export interface MapExport {
  /** the name others import it by ('default' for the default export) */
  name: string
  /** the local function or value it stands for, when there is one */
  local?: string
  kind: 'function' | 'class' | 'value' | 'type' | 'reexport'
  line: number
}

export interface MapFunction {
  /** 'create', or 'Cart.add' for a method */
  name: string
  line: number
  endLine: number
  exported: boolean
}

export interface MapCall {
  /** the function the call is written in, or '(top)' for the file's top level */
  from: string
  /** the callee as written: 'create', 'orders.create', 'db.save' */
  callee: string
  line: number
  /** the project function it reaches, when the map can tell */
  to: Target | null
}

export interface MapFile {
  path: string
  language: MapLanguage | null
  layer: Layer
  imports: MapImport[]
  exports: MapExport[]
  functions: MapFunction[]
  calls: MapCall[]
  /** a file the grammar could not read in full (it still appears, with what was read) */
  partial?: boolean
}

/** A file-to-file line: `from` imports `to`. */
export interface MapEdge {
  from: string
  to: string
  /** names brought in, for the card ('*' for the whole module) */
  names: string[]
}

/** The static map: what `ProjectMap.read` returns. */
export interface StaticMap {
  files: MapFile[]
  edges: MapEdge[]
  /** classes, interfaces and how they relate (P44, core/design.ts); absent in a map saved before it */
  classDesign?: Design
}

export interface Impact {
  file: string
  /** files that import it */
  direct: string[]
  /** files that reach it only through others, nearest first, each with the file it goes through */
  indirect: { file: string; via: string; depth: number }[]
}

/** One crossing of the live flow, for the phone list and the hop numbers. */
export interface Hop {
  n: number
  from: Target | null
  to: Target
  args: { name: string; value: unknown }[]
  result: unknown
  /** 'code': the static map has this call; 'running': only the run showed it (a framework, a variable) */
  found: 'code' | 'running'
  /** seq of the map.call event in the flow's log */
  seq: number
  /** seq of the call's start (its call.enter) in the flow's log */
  enter: number
}
