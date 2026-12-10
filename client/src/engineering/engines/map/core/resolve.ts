/*
  Paths, languages and layers. Resolution follows what the tools do:
  Node and bundlers for JavaScript and TypeScript (a relative path, then the
  same path with each extension, then its index file; a `.js` written in
  TypeScript source names the `.ts` file, as TypeScript's own resolver
  allows), and Python's import system for Python (a leading dot counts
  packages up from the importing file; an absolute name is looked for from
  the project's root and from the importing file's own folder).
*/
import type { Layer, MapLanguage } from './types.ts'

export function languageOf(path: string): MapLanguage | null {
  if (/\.(m|c)?jsx?$/.test(path)) return 'javascript'
  if (/\.tsx$/.test(path)) return 'tsx'
  if (/\.(m|c)?ts$/.test(path) && !/\.d\.(m|c)?ts$/.test(path)) return 'typescript'
  if (/\.py$/.test(path)) return 'python'
  if (/\.java$/.test(path)) return 'java'
  if (/\.(cc|cpp|cxx|hh|hpp|hxx|h)$/.test(path)) return 'cpp'
  return null
}

/** 'a/./b/../c.js' → 'a/c.js'; leading './' and '/' dropped. Null when it climbs above the root. */
export function normalise(path: string): string | null {
  const out: string[] = []
  for (const part of path.replace(/\\/g, '/').split('/')) {
    if (part === '' || part === '.') continue
    if (part === '..') {
      if (!out.length) return null
      out.pop()
    } else out.push(part)
  }
  return out.join('/')
}

export const dirOf = (path: string): string => (path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '')
const join = (dir: string, rel: string) => normalise(dir ? `${dir}/${rel}` : rel)

const JS_EXT = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.mts', '.cts']

/** The project file a JavaScript or TypeScript import names, or null (a package, or not in the project). */
export function resolveJs(from: string, spec: string, files: ReadonlySet<string>): string | null {
  if (!spec.startsWith('.') && !spec.startsWith('/')) return null
  const base = spec.startsWith('/') ? normalise(spec) : join(dirOf(from), spec)
  if (base === null) return null
  const tries = [base]
  const ts = base.match(/^(.*)\.(m|c)?js$/)
  if (ts) tries.push(`${ts[1]}.${ts[2] ?? ''}ts`, `${ts[1]}.tsx`)
  for (const e of JS_EXT) tries.push(base + e)
  for (const e of JS_EXT) tries.push(`${base}/index${e}`)
  return tries.find((t) => files.has(t)) ?? null
}

/**
 * The project file a Python import names. `level` is the number of leading
 * dots (0 for an absolute import); `module` the dotted name after them, which
 * may be empty (`from . import x`).
 */
export function resolvePy(from: string, level: number, module: string, files: ReadonlySet<string>): string | null {
  const parts = module ? module.split('.') : []
  const bases: string[] = []
  if (level > 0) {
    let dir = dirOf(from)
    for (let i = 1; i < level; i++) {
      if (!dir) return null
      dir = dirOf(dir)
    }
    bases.push(dir)
  } else bases.push('', dirOf(from))
  for (const b of bases) {
    const p = [b, ...parts].filter(Boolean).join('/')
    if (!p) continue
    if (files.has(`${p}.py`)) return `${p}.py`
    if (files.has(`${p}/__init__.py`)) return `${p}/__init__.py`
  }
  return null
}

/**
 * The layer a file belongs to, read from its path: first the folders it is
 * in (the nearest folder that names a layer wins, so `services/index.ts` is a
 * service), then its own name (`server.js`, `orders.model.js`), then its
 * kind (`.tsx` and `.html` are pages). A file nothing names sits in
 * services, the middle of the stack. The words are the folder and file names
 * projects commonly use (Express, Django, Flask, Next.js, Rails-style layouts).
 */
const FOLDERS: [Layer, RegExp][] = [
  ['pages', /^(pages|views|components|public|static|templates|ui|client|frontend|web)$/],
  ['routes', /^(routes?|controllers?|api|handlers?|endpoints?)$/],
  ['data', /^(db|data|database|models?|repositor(y|ies)|migrations|schema|stores?|dao)$/],
  ['services', /^(services?|domain|core|logic|usecases?)$/],
  ['shared', /^(utils?|lib|shared|common|helpers?|config|types|constants)$/],
]
const NAMES: [Layer, RegExp][] = [
  ['routes', /^(server|app|main|index|wsgi|asgi|urls|routes?)\.((m|c)?[jt]s|py)$|^views\.py$|\.(routes?|controller|handler)\.\w+$/],
  ['data', /^(db|database|models?|schema|store|repository)\.\w+$|\.sql$|\.(model|repo|repository|store)\.\w+$/],
  ['services', /\.service\.\w+$/],
  ['shared', /^(utils?|helpers?|config|constants|types)\.\w+$/],
  ['pages', /\.(html|jsx|tsx|vue|svelte|css)$/],
]

export function layerOf(path: string): Layer {
  const parts = path.split('/')
  let name = parts.pop() ?? ''
  // a package's __init__.py is the module named after its folder
  if (name === '__init__.py' && parts.length) name = `${parts.pop()}.py`
  const python = name.endsWith('.py')
  for (let i = parts.length - 1; i >= 0; i--)
    for (const [layer, re] of FOLDERS)
      if (re.test(parts[i])) {
        // Flask and Django call their request handlers views
        return python && layer === 'pages' && parts[i] === 'views' ? 'routes' : layer
      }
  for (const [layer, re] of NAMES) if (re.test(name)) return layer
  return 'services'
}
