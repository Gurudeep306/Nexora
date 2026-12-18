/*
  Grammars from web-tree-sitter, wherever the files come from. `loadGrammars`
  takes the web-tree-sitter module (so this file has no import of it and
  runs in Node and the browser alike) and where each language's .wasm file is.
  A grammar is loaded only for a language the project uses: `need` loads the
  missing ones before a project is read (ProjectMap.read calls it).
*/
import type { Grammars, SyntaxNode } from './read.ts'
import type { MapLanguage } from './types.ts'

/** The parts of web-tree-sitter used here. */
export interface TreeSitter {
  Parser: {
    init(options?: { locateFile?: (name: string, prefix: string) => string }): Promise<void>
    new (): { setLanguage(l: unknown): unknown; parse(src: string): { rootNode: unknown; delete(): void } | null; delete(): void }
  }
  Language: { load(input: string | Uint8Array): Promise<unknown> }
}

export const MAP_LANGUAGES: readonly MapLanguage[] = ['javascript', 'typescript', 'tsx', 'python', 'java', 'cpp']

export async function loadGrammars(
  ts: TreeSitter,
  where: { runtime?: string; grammar(language: MapLanguage): string | Uint8Array | Promise<string | Uint8Array> },
  languages: readonly MapLanguage[] = [],
): Promise<Grammars> {
  await ts.Parser.init(where.runtime ? { locateFile: () => where.runtime! } : undefined)
  const parsers = new Map<MapLanguage, Promise<InstanceType<TreeSitter['Parser']>>>()
  const ready = new Map<MapLanguage, InstanceType<TreeSitter['Parser']>>()
  const load = (lang: MapLanguage) => {
    let p = parsers.get(lang)
    if (!p) {
      p = (async () => {
        const language = await ts.Language.load(await where.grammar(lang))
        const parser = new ts.Parser()
        parser.setLanguage(language)
        ready.set(lang, parser)
        return parser
      })()
      p.catch(() => parsers.delete(lang))
      parsers.set(lang, p)
    }
    return p
  }
  const grammars: Grammars = {
    async need(langs) {
      await Promise.all([...new Set(langs)].map(load))
    },
    withTree(language, source, fn) {
      const p = ready.get(language)
      if (!p) throw new Error(`map: no grammar loaded for ${language}`)
      const tree = p.parse(source)
      if (!tree) throw new Error(`map: the ${language} grammar gave no tree`)
      try {
        return fn(tree.rootNode as SyntaxNode)
      } finally {
        tree.delete()
      }
    },
  }
  await grammars.need!(languages)
  return grammars
}
