/*
  ProjectMap (ENGINES.md §8):

    const map = await ProjectMap.read({ files }, grammars)   // static: files, exports, imports, calls, layers
    map.flow(events)                                         // live: engine events placed on files and functions
    map.impact('server/orders.js')                           // what depends on this file, directly and indirectly

  `grammars` is how the tree-sitter grammars are reached: in the browser
  `browserGrammars()` (../grammars.ts), in Node the test helper. The map is
  plain data and the same files always give the same map.
*/
import type { EngineEvent } from '../../../contracts.ts'
import { flow, type Flow } from './flow.ts'
import { readProject, type Grammars } from './read.ts'
import { languageOf, normalise } from './resolve.ts'
import type { Design } from './design.ts'
import { byCode, type Impact, type MapFile, type StaticMap } from './types.ts'

export const MAP_VERSION = '1.0.0'

export class ProjectMap implements StaticMap {
  readonly files: StaticMap['files']
  readonly edges: StaticMap['edges']
  private readonly classes: Design

  private constructor(map: StaticMap) {
    this.files = map.files
    this.edges = map.edges
    this.classes = map.classDesign ?? { classes: [], relations: [] }
  }

  /** The design level (P44): classes, interfaces, fields, methods, and extends / implements / has / uses, each with its line. */
  design(): Design {
    return this.classes
  }

  static async read({ files }: { files: Record<string, string> }, grammars: Grammars | Promise<Grammars>): Promise<ProjectMap> {
    const g = await grammars
    await g.need?.(Object.keys(files).map(languageOf).filter((l): l is NonNullable<typeof l> => !!l))
    return new ProjectMap(readProject(files, g))
  }

  /** A map from an already-read static map (a saved one, or a test's). */
  static from(map: StaticMap): ProjectMap {
    return new ProjectMap(map)
  }

  file(path: string): MapFile | undefined {
    const p = normalise(path)
    return this.files.find((f) => f.path === p)
  }

  /** Files that import this one (direct), then those that reach it only through others, nearest first. */
  impact(path: string): Impact {
    const file = normalise(path) ?? path
    const importers = new Map<string, string[]>()
    for (const e of this.edges) importers.set(e.to, [...(importers.get(e.to) ?? []), e.from])
    const direct = [...new Set(importers.get(file) ?? [])].filter((f) => f !== file).sort()
    const seen = new Set([file, ...direct])
    const indirect: Impact['indirect'] = []
    let frontier: { file: string; via: string }[] = direct.map((f) => ({ file: f, via: f }))
    for (let depth = 2; frontier.length; depth++) {
      const next: { file: string; via: string }[] = []
      for (const { file: f } of frontier)
        for (const up of (importers.get(f) ?? []).slice().sort()) {
          if (seen.has(up)) continue
          seen.add(up)
          next.push({ file: up, via: f })
        }
      // one distance at a time, each in path order (the first file found through is the one named)
      next.sort((a, b) => byCode(a.file, b.file))
      for (const n of next) indirect.push({ ...n, depth })
      frontier = next
    }
    return { file, direct, indirect }
  }

  /** The run's log with the map's own events placed after their causes. */
  flow(events: readonly EngineEvent[]): Flow {
    return flow(this, events)
  }

  /** What a file offers and who uses it, for its card. */
  card(path: string): { file: MapFile; offers: string[]; usedBy: string[] } | null {
    const file = this.file(path)
    if (!file) return null
    return {
      file,
      offers: [...new Set(file.exports.filter((e) => e.kind !== 'type').map((e) => e.name))],
      usedBy: this.impact(file.path).direct,
    }
  }
}
