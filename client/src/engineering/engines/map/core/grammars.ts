/*
  Grammars from web-tree-sitter, wherever the files come from. `loadGrammars`
  takes the web-tree-sitter module (so this file has no import of it and
  runs in Node and the browser alike) and where each language's .wasm file is.
  Each grammar is loaded once, the first time a file in it is read.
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

export const MAP_LANGUAGES: readonly MapLanguage[] = ['javascript', 'typescript', 'tsx', 'python']

export async function loadGrammars(
  ts: TreeSitter,
  where: { runtime?: string; grammar(language: MapLanguage): string | Uint8Array | Promise<string | Uint8Array> },
  languages: readonly MapLanguage[] = MAP_LANGUAGES,
): Promise<Grammars> {
  await ts.Parser.init(where.runtime ? { locateFile: () => where.runtime! } : undefined)
  const parsers = new Map<MapLanguage, InstanceType<TreeSitter['Parser']>>()
  for (const lang of languages) {
    const language = await ts.Language.load(await where.grammar(lang))
    const p = new ts.Parser()
    p.setLanguage(language)
    parsers.set(lang, p)
  }
  return {
    withTree(language, source, use) {
      const p = parsers.get(language)
      if (!p) throw new Error(`map: no grammar loaded for ${language}`)
      const tree = p.parse(source)
      if (!tree) throw new Error(`map: the ${language} grammar gave no tree`)
      try {
        return use(tree.rootNode as SyntaxNode)
      } finally {
        tree.delete()
      }
    },
  }
}
