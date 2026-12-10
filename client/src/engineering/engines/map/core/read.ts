/*
  The static reading (ENGINES.md §8): each file's imports, exports,
  functions and calls, read from tree-sitter's syntax tree, then calls
  joined across files through the imports.

  The grammars are reached through `Grammars`, so this file works the same in
  the browser (grammars fetched as files) and in Node (grammars read from
  node_modules); see ../grammars.ts and tests/helpers/map-grammars.mjs.

  What the static map can and cannot see is the course's point, so it is
  exact about it: a call is joined to another file only when the name it is
  called by came from an import (or `require`) of that file. A function
  passed to a framework (`app.post('/orders', orders.create)`) is a value,
  not a call: the live flow shows that crossing, marked "found while running".
*/
import { dirOf, languageOf, layerOf, normalise, resolveJs, resolvePy } from './resolve.ts'
import { joinDesign, readClasses, type RawClass } from './design.ts'
import { byCode, type MapCall, type MapEdge, type MapExport, type MapFile, type MapFunction, type MapImport, type MapLanguage, type StaticMap, type Target } from './types.ts'

/** The few parts of a tree-sitter node the reader uses (web-tree-sitter's Node has them all). */
export interface SyntaxNode {
  /** the same for every wrapper of one node (wrappers are new objects each time, so never compare them) */
  id: number
  type: string
  text: string
  isNamed: boolean
  hasError: boolean
  startPosition: { row: number; column: number }
  endPosition: { row: number; column: number }
  children: (SyntaxNode | null)[]
  namedChildren: (SyntaxNode | null)[]
  childForFieldName(name: string): SyntaxNode | null
}

/** Parses source with a language's grammar and hands the root to `use`; the tree is freed after. */
export interface Grammars {
  withTree<T>(language: MapLanguage, source: string, use: (root: SyntaxNode) => T): T
  /** Loads the grammars of these languages if they are not loaded yet (each only once). */
  need?(languages: readonly MapLanguage[]): Promise<void>
}

/** One file's reading before calls are joined across files. */
interface Reading {
  file: MapFile
  /** local name → where it came from */
  bindings: Map<string, { file: string | null; imported: string }>
  /** local name → the class it was made from (`const store = new NoteStore()`, `x = Order(…)`) */
  instances: Map<string, string>
}

const line = (n: SyntaxNode) => n.startPosition.row + 1
const endLine = (n: SyntaxNode) => n.endPosition.row + 1
const kids = (n: SyntaxNode) => n.namedChildren.filter((c): c is SyntaxNode => !!c)
const hasToken = (n: SyntaxNode, token: string) => n.children.some((c) => c && !c.isNamed && c.type === token)
const stringValue = (n: SyntaxNode | null): string | null => {
  if (!n) return null
  if (n.type === 'string') return kids(n).filter((c) => c.type === 'string_fragment' || c.type === 'string_content').map((c) => c.text).join('')
  if (n.type === 'template_string' && !kids(n).some((c) => c.type === 'template_substitution')) return n.text.slice(1, -1)
  return null
}

const FN_VALUES = new Set(['arrow_function', 'function_expression', 'function', 'generator_function'])
const FN_DECLS = new Set(['function_declaration', 'generator_function_declaration'])

// ---------------------------------------------------------------------------
// JavaScript and TypeScript

function readJs(path: string, root: SyntaxNode, files: ReadonlySet<string>): Reading {
  const imports: MapImport[] = []
  const exports: MapExport[] = []
  const functions: MapFunction[] = []
  const calls: MapCall[] = []
  const bindings: Reading['bindings'] = new Map()
  const instances: Reading['instances'] = new Map()

  const addImport = (spec: string, names: MapImport['names'], kind: MapImport['kind'], at: SyntaxNode) => {
    const file = resolveJs(path, spec, files)
    imports.push({ from: spec, file, names, kind, line: line(at) })
    if (kind !== 'reexport') for (const n of names) bindings.set(n.local, { file, imported: n.imported })
  }
  const addFn = (name: string, node: SyntaxNode, exported = false) => functions.push({ name, line: line(node), endLine: endLine(node), exported })

  /** `{ a, b: c }` or `c` on the left of `= require(...)` */
  const requireNames = (pattern: SyntaxNode): MapImport['names'] => {
    if (pattern.type === 'identifier') return [{ imported: '*', local: pattern.text }]
    if (pattern.type !== 'object_pattern') return []
    const out: MapImport['names'] = []
    for (const p of kids(pattern)) {
      if (p.type === 'shorthand_property_identifier_pattern') out.push({ imported: p.text, local: p.text })
      else if (p.type === 'pair_pattern') {
        const k = p.childForFieldName('key')
        const v = p.childForFieldName('value')
        if (k && v?.type === 'identifier') out.push({ imported: k.text, local: v.text })
      }
    }
    return out
  }
  const requireOf = (value: SyntaxNode | null): string | null => {
    if (value?.type !== 'call_expression') return null
    const f = value.childForFieldName('function')
    if (f?.type !== 'identifier' || f.text !== 'require') return null
    const args = kids(value.childForFieldName('arguments') ?? value)
    return args.length === 1 ? stringValue(args[0]) : null
  }
  /** module.exports / exports / module.exports.x on the left of an assignment → the exported name ('' for the whole module) */
  const exportTarget = (left: SyntaxNode): string | null => {
    if (left.type !== 'member_expression') return null
    const obj = left.childForFieldName('object')
    const prop = left.childForFieldName('property')?.text ?? ''
    if (obj?.text === 'module' && prop === 'exports') return ''
    if (obj?.text === 'exports' || obj?.text === 'module.exports') return prop
    return null
  }

  function declared(decl: SyntaxNode, fn: string, isDefault: boolean) {
    const name = decl.childForFieldName('name')?.text
    const at = decl
    if (FN_DECLS.has(decl.type)) {
      if (name) addFn(name, decl, true)
      exports.push({ name: isDefault ? 'default' : (name ?? 'default'), ...(name ? { local: name } : {}), kind: 'function', line: line(at) })
      walk(decl.childForFieldName('body'), name ?? 'default')
    } else if (decl.type === 'class_declaration' || decl.type === 'abstract_class_declaration') {
      exports.push({ name: isDefault ? 'default' : (name ?? 'default'), ...(name ? { local: name } : {}), kind: 'class', line: line(at) })
      walk(decl, fn)
    } else if (decl.type === 'lexical_declaration' || decl.type === 'variable_declaration') {
      for (const d of kids(decl).filter((k) => k.type === 'variable_declarator')) {
        const id = d.childForFieldName('name')
        const value = d.childForFieldName('value')
        if (id?.type === 'identifier') exports.push({ name: id.text, local: id.text, kind: value && FN_VALUES.has(value.type) ? 'function' : 'value', line: line(d) })
      }
      walk(decl, fn)
    } else if (/^(type_alias|interface|enum)_declaration$/.test(decl.type)) {
      if (name) exports.push({ name, local: name, kind: decl.type === 'enum_declaration' ? 'value' : 'type', line: line(at) })
    } else walk(decl, fn)
  }

  function walk(node: SyntaxNode | null, fn: string, cls?: string): void {
    if (!node) return
    switch (node.type) {
      case 'import_statement': {
        const spec = stringValue(node.childForFieldName('source'))
        const clause = kids(node).find((k) => k.type === 'import_clause')
        const req = kids(node).find((k) => k.type === 'import_require_clause')
        if (req) {
          const id = kids(req).find((k) => k.type === 'identifier')
          const s = stringValue(req.childForFieldName('source'))
          if (s && id) addImport(s, [{ imported: '*', local: id.text }], 'require', node)
          return
        }
        if (spec === null) return
        const names: MapImport['names'] = []
        for (const c of clause ? kids(clause) : []) {
          if (c.type === 'identifier') names.push({ imported: 'default', local: c.text })
          else if (c.type === 'namespace_import') {
            const id = kids(c).find((k) => k.type === 'identifier')
            if (id) names.push({ imported: '*', local: id.text })
          } else if (c.type === 'named_imports')
            for (const s of kids(c).filter((k) => k.type === 'import_specifier')) {
              const n = s.childForFieldName('name')?.text
              if (n) names.push({ imported: n, local: s.childForFieldName('alias')?.text ?? n })
            }
        }
        addImport(spec, names, 'import', node)
        return
      }
      case 'export_statement': {
        const source = stringValue(node.childForFieldName('source'))
        const clause = kids(node).find((k) => k.type === 'export_clause')
        const specs = clause ? kids(clause).filter((k) => k.type === 'export_specifier') : []
        if (source !== null) {
          const names = clause ? specs.map((s) => ({ imported: s.childForFieldName('name')?.text ?? '', local: s.childForFieldName('alias')?.text ?? s.childForFieldName('name')?.text ?? '' })) : [{ imported: '*', local: '*' }]
          const ns = kids(node).find((k) => k.type === 'namespace_export')
          if (ns) names.splice(0, names.length, { imported: '*', local: kids(ns).at(-1)?.text ?? '*' })
          addImport(source, names, 'reexport', node)
          for (const n of names) exports.push({ name: n.local, kind: 'reexport', line: line(node) })
          return
        }
        if (clause) {
          for (const s of specs) {
            const n = s.childForFieldName('name')?.text
            if (n) exports.push({ name: s.childForFieldName('alias')?.text ?? n, local: n, kind: 'value', line: line(node) })
          }
          return
        }
        const isDefault = hasToken(node, 'default')
        const decl = node.childForFieldName('declaration')
        if (decl) return declared(decl, fn, isDefault)
        const value = node.childForFieldName('value') ?? kids(node).at(-1) ?? null
        if (isDefault && value) {
          exports.push({ name: 'default', ...(value.type === 'identifier' ? { local: value.text } : {}), kind: FN_VALUES.has(value.type) ? 'function' : 'value', line: line(node) })
          if (FN_VALUES.has(value.type)) {
            addFn('default', value, true)
            walk(value.childForFieldName('body'), 'default')
          } else walk(value, fn)
        }
        return
      }
      case 'function_declaration':
      case 'generator_function_declaration': {
        const name = node.childForFieldName('name')?.text ?? '(anonymous)'
        addFn(name, node)
        walk(node.childForFieldName('body'), name)
        return
      }
      case 'class_declaration':
      case 'abstract_class_declaration':
      case 'class': {
        const name = node.childForFieldName('name')?.text ?? cls ?? '(class)'
        for (const k of kids(node)) walk(k, fn, name)
        return
      }
      case 'method_definition': {
        const name = `${cls ?? '(class)'}.${node.childForFieldName('name')?.text ?? ''}`
        addFn(name, node)
        walk(node.childForFieldName('body'), name, cls)
        return
      }
      case 'variable_declarator': {
        const id = node.childForFieldName('name')
        const value = node.childForFieldName('value')
        const spec = requireOf(value)
        if (spec !== null && id) {
          addImport(spec, requireNames(id), 'require', node)
          return
        }
        if (id?.type === 'identifier' && value && FN_VALUES.has(value.type)) {
          addFn(id.text, value)
          walk(value.childForFieldName('body'), id.text, cls)
          return
        }
        if (id?.type === 'identifier' && value?.type === 'class') return walk(value, fn, id.text)
        if (id?.type === 'identifier' && value?.type === 'new_expression') {
          const ctor = value.childForFieldName('constructor')
          if (ctor?.type === 'identifier') instances.set(id.text, ctor.text)
        }
        walk(value, fn, cls)
        return
      }
      case 'assignment_expression': {
        const left = node.childForFieldName('left')
        const right = node.childForFieldName('right')
        const target = left ? exportTarget(left) : null
        if (target !== null && right) {
          if (target === '') {
            if (right.type === 'object')
              for (const p of kids(right)) {
                if (p.type === 'shorthand_property_identifier') exports.push({ name: p.text, local: p.text, kind: 'value', line: line(p) })
                else if (p.type === 'pair') {
                  const k = p.childForFieldName('key')?.text
                  const v = p.childForFieldName('value')
                  if (!k || !v) continue
                  if (FN_VALUES.has(v.type)) {
                    addFn(k, v, true)
                    exports.push({ name: k, local: k, kind: 'function', line: line(p) })
                    walk(v.childForFieldName('body'), k, cls)
                  } else exports.push({ name: k, ...(v.type === 'identifier' ? { local: v.text } : {}), kind: 'value', line: line(p) })
                } else if (p.type === 'method_definition') {
                  const k = p.childForFieldName('name')?.text ?? ''
                  addFn(k, p, true)
                  exports.push({ name: k, local: k, kind: 'function', line: line(p) })
                  walk(p.childForFieldName('body'), k, cls)
                }
              }
            else if (right.type === 'identifier') exports.push({ name: 'default', local: right.text, kind: 'value', line: line(node) })
            else if (FN_VALUES.has(right.type)) {
              const name = right.childForFieldName('name')?.text ?? 'default'
              addFn(name, right, true)
              exports.push({ name: 'default', local: name, kind: 'function', line: line(node) })
              walk(right.childForFieldName('body'), name, cls)
            } else walk(right, fn, cls)
            return
          }
          if (FN_VALUES.has(right.type)) {
            addFn(target, right, true)
            exports.push({ name: target, local: target, kind: 'function', line: line(node) })
            walk(right.childForFieldName('body'), target, cls)
          } else {
            exports.push({ name: target, ...(right.type === 'identifier' ? { local: right.text } : {}), kind: 'value', line: line(node) })
            walk(right, fn, cls)
          }
          return
        }
        break
      }
      case 'call_expression': {
        let f = node.childForFieldName('function')
        if (f?.type === 'await_expression') f = kids(f)[0] ?? null
        const args = node.childForFieldName('arguments')
        if (f?.type === 'import') {
          const spec = stringValue(args ? kids(args)[0] ?? null : null)
          if (spec !== null) addImport(spec, [], 'dynamic', node)
        } else if (f?.type === 'identifier' && f.text === 'require') {
          const spec = stringValue(args ? kids(args)[0] ?? null : null)
          if (spec !== null) return void addImport(spec, [], 'require', node)
        } else if (f && (f.type === 'identifier' || f.type === 'member_expression')) {
          const callee = calleeText(f)
          if (callee) calls.push({ from: fn, callee, line: line(node), to: null })
        }
        if (f && f.type !== 'identifier') walk(f, fn, cls)
        walk(args, fn, cls)
        return
      }
    }
    for (const k of kids(node)) walk(k, fn, cls)
  }

  walk(root, '(top)')
  for (const f of functions) f.exported ||= exports.some((e) => e.local === f.name)
  return { file: fileOf(path, imports, exports, functions, calls, root), bindings, instances }
}

/** 'create', 'orders.create', 'this.save' — a chain of plain names only. */
function calleeText(f: SyntaxNode): string | null {
  if (f.type === 'identifier' || f.type === 'this' || f.type === 'property_identifier') return f.text
  if (f.type === 'member_expression' || f.type === 'attribute') {
    const obj = f.childForFieldName('object')
    const prop = f.childForFieldName('property') ?? f.childForFieldName('attribute')
    const left = obj ? calleeText(obj) : null
    return left && prop && /^[\w$]+$/.test(prop.text) ? `${left}.${prop.text}` : null
  }
  return null
}

// ---------------------------------------------------------------------------
// Python

function readPy(path: string, root: SyntaxNode, files: ReadonlySet<string>): Reading {
  const imports: MapImport[] = []
  const exports: MapExport[] = []
  const functions: MapFunction[] = []
  const calls: MapCall[] = []
  const bindings: Reading['bindings'] = new Map()
  const instances: Reading['instances'] = new Map()
  const bind = (names: MapImport['names'], file: string | null) => names.forEach((n) => bindings.set(n.local, { file, imported: n.imported }))

  function walk(node: SyntaxNode | null, fn: string, cls?: string, top = false): void {
    if (!node) return
    switch (node.type) {
      case 'import_statement': {
        for (const n of kids(node)) {
          const dotted = n.type === 'aliased_import' ? n.childForFieldName('name') : n
          if (!dotted) continue
          const module = dotted.text
          const local = n.type === 'aliased_import' ? (n.childForFieldName('alias')?.text ?? module) : module
          const file = resolvePy(path, 0, module, files)
          const names = [{ imported: '*', local }]
          imports.push({ from: module, file, names, kind: 'import', line: line(node) })
          bind(names, file)
        }
        return
      }
      case 'import_from_statement': {
        const m = node.childForFieldName('module_name')
        let level = 0
        let module = m?.text ?? ''
        if (m?.type === 'relative_import') {
          level = kids(m).find((k) => k.type === 'import_prefix')?.text.length ?? 1
          module = kids(m).find((k) => k.type === 'dotted_name')?.text ?? ''
        }
        const from = '.'.repeat(level) + module
        const base = resolvePy(path, level, module, files)
        const listed = kids(node).filter((k) => k.id !== m?.id)
        const byFile = new Map<string | null, MapImport['names']>()
        for (const n of listed) {
          if (n.type === 'wildcard_import') {
            byFile.set(base, [...(byFile.get(base) ?? []), { imported: '*', local: '*' }])
            continue
          }
          const nameNode = n.type === 'aliased_import' ? n.childForFieldName('name') : n
          if (!nameNode || (n.type !== 'aliased_import' && n.type !== 'dotted_name')) continue
          const name = nameNode.text
          const local = n.type === 'aliased_import' ? (n.childForFieldName('alias')?.text ?? name) : name
          // `from . import orders` may name a module of the package, not a name inside it
          const sub = resolvePy(path, level, module ? `${module}.${name}` : name, files)
          if (sub && sub !== base) byFile.set(sub, [...(byFile.get(sub) ?? []), { imported: '*', local }])
          else byFile.set(base, [...(byFile.get(base) ?? []), { imported: name, local }])
        }
        for (const [file, names] of byFile) {
          imports.push({ from, file, names, kind: 'import', line: line(node) })
          bind(
            names.filter((n) => n.local !== '*'),
            file,
          )
        }
        return
      }
      case 'decorated_definition': {
        for (const k of kids(node)) walk(k, fn, cls, top)
        return
      }
      case 'function_definition': {
        const own = node.childForFieldName('name')?.text ?? '(anonymous)'
        const name = cls ? `${cls}.${own}` : own
        functions.push({ name, line: line(node), endLine: endLine(node), exported: top && !own.startsWith('_') })
        if (top && !own.startsWith('_')) exports.push({ name: own, local: own, kind: 'function', line: line(node) })
        walk(node.childForFieldName('body'), name, cls)
        return
      }
      case 'class_definition': {
        const name = node.childForFieldName('name')?.text ?? '(class)'
        if (top && !name.startsWith('_')) exports.push({ name, local: name, kind: 'class', line: line(node) })
        for (const k of kids(node.childForFieldName('body') ?? node)) walk(k, fn, name)
        return
      }
      case 'expression_statement': {
        const a = kids(node)[0]
        if (a?.type === 'assignment') {
          const left = a.childForFieldName('left')
          const right = a.childForFieldName('right')
          if (top && left?.type === 'identifier' && !left.text.startsWith('_')) exports.push({ name: left.text, local: left.text, kind: 'value', line: line(node) })
          const made = right?.type === 'call' ? right.childForFieldName('function') : null
          // `x = Order(…)`: an instance when Order turns out to be a class (checked when calls are joined)
          if (left?.type === 'identifier' && made?.type === 'identifier') instances.set(left.text, made.text)
        }
        break
      }
      case 'call': {
        const f = node.childForFieldName('function')
        if (f && (f.type === 'identifier' || f.type === 'attribute')) {
          const callee = calleeText(f)
          if (callee) calls.push({ from: fn, callee, line: line(node), to: null })
        }
        if (f && f.type !== 'identifier') walk(f, fn, cls)
        walk(node.childForFieldName('arguments'), fn, cls)
        return
      }
    }
    for (const k of kids(node)) walk(k, fn, cls, top && node.type === 'module')
  }

  walk(root, '(top)', undefined, true)
  return { file: fileOf(path, imports, exports, functions, calls, root), bindings, instances }
}

function fileOf(path: string, imports: MapImport[], exports: MapExport[], functions: MapFunction[], calls: MapCall[], root: SyntaxNode | null): MapFile {
  // `module.exports = { create }` and `export { create }` export the function itself
  for (const e of exports) if (e.kind === 'value' && e.local && functions.some((f) => f.name === e.local)) e.kind = 'function'
  const lang = languageOf(path)
  const file: MapFile = { path, language: lang, layer: layerOf(path), imports, exports, functions, calls }
  if (root?.hasError) file.partial = true
  return file
}

// ---------------------------------------------------------------------------
// Java and C++ (P44): read for their design; on the file map they show their
// imports (Java `import a.b.C`, C++ `#include "x.h"`), their public classes and
// their methods. Calls are not joined across files in these languages.

function readClassFile(path: string, lang: 'java' | 'cpp', root: SyntaxNode, files: ReadonlySet<string>, cls: readonly RawClass[]): Reading {
  const imports: MapImport[] = []
  const exports: MapExport[] = []
  const functions: MapFunction[] = []
  const all = [...files]
  for (const n of kids(root)) {
    if (lang === 'java' && n.type === 'import_declaration') {
      const name = kids(n).find((k) => k.type === 'scoped_identifier' || k.type === 'identifier')?.text ?? ''
      const wild = kids(n).some((k) => k.type === 'asterisk')
      const rel = name.replace(/\./g, '/')
      const file = wild ? null : (all.find((f) => f === `${rel}.java` || f.endsWith(`/${rel}.java`)) ?? null)
      const last = name.slice(name.lastIndexOf('.') + 1)
      imports.push({ from: name + (wild ? '.*' : ''), file, names: [{ imported: wild ? '*' : last, local: wild ? '*' : last }], kind: 'import', line: line(n) })
    }
    if (lang === 'cpp' && n.type === 'preproc_include') {
      const spec = kids(n).find((k) => k.type === 'string_literal')
      if (!spec) continue
      const text = spec.text.slice(1, -1)
      const want = normalise(`${dirOf(path)}/${text}`) ?? text
      imports.push({ from: text, file: files.has(want) ? want : files.has(text) ? text : null, names: [{ imported: '*', local: '*' }], kind: 'import', line: line(n) })
    }
  }
  for (const c of cls) {
    exports.push({ name: c.name, local: c.name, kind: 'class', line: c.line })
    for (const m of c.methods) if (!m.abstract || lang === 'java') functions.push({ name: `${c.name}.${m.name}`, line: m.line, endLine: m.endLine, exported: m.visibility === 'public' })
  }
  return { file: fileOf(path, imports, exports, functions, [], root), bindings: new Map(), instances: new Map() }
}

// ---------------------------------------------------------------------------
// Joining calls across files

function joinCalls(readings: Map<string, Reading>) {
  /** the function an export name stands for in a file, following re-exports */
  const exported = (path: string, name: string, depth = 0): Target | null => {
    const r = readings.get(path)
    if (!r || depth > 8) return null
    const f = r.file
    const ex = f.exports.find((e) => e.name === name && e.kind !== 'reexport')
    if (ex) return { file: path, fn: ex.local ?? name }
    if (f.functions.some((fn) => fn.name === name)) return { file: path, fn: name }
    for (const imp of f.imports) {
      if (imp.kind !== 'reexport' || !imp.file) continue
      for (const n of imp.names) {
        if (n.local === name && n.imported !== '*') return exported(imp.file, n.imported, depth + 1)
        if (n.imported === '*' && n.local === '*') {
          const t = exported(imp.file, name, depth + 1)
          if (t) return t
        }
      }
    }
    // a Python package re-exports what its __init__ imports
    const b = r.bindings.get(name)
    if (b?.file && b.file !== path) return b.imported === '*' ? null : exported(b.file, b.imported, depth + 1)
    return null
  }

  for (const r of readings.values()) {
    const f = r.file
    const own = new Set(f.functions.map((fn) => fn.name))
    for (const c of f.calls) {
      const dot = c.callee.lastIndexOf('.')
      if (dot < 0) {
        if (own.has(c.callee)) c.to = { file: f.path, fn: c.callee }
        else {
          const b = r.bindings.get(c.callee)
          if (b?.file) c.to = b.imported === '*' || b.imported === 'default' ? (exported(b.file, 'default') ?? { file: b.file, fn: 'default' }) : (exported(b.file, b.imported) ?? { file: b.file, fn: b.imported })
        }
        continue
      }
      const obj = c.callee.slice(0, dot)
      const prop = c.callee.slice(dot + 1)
      if ((obj === 'this' || obj === 'self') && c.from.includes('.')) {
        const m = `${c.from.slice(0, c.from.lastIndexOf('.'))}.${prop}`
        if (own.has(m)) c.to = { file: f.path, fn: m }
        continue
      }
      const b = r.bindings.get(obj)
      if (b?.file && b.imported === '*') {
        c.to = exported(b.file, prop) ?? { file: b.file, fn: prop }
        continue
      }
      // a method of a class: on an object made from it, or called on the class itself
      const cls = classOf(r, r.instances.get(obj) ?? obj)
      if (cls && readings.get(cls.file)?.file.functions.some((fn) => fn.name === `${cls.cls}.${prop}`)) {
        c.to = { file: cls.file, fn: `${cls.cls}.${prop}` }
        continue
      }
      if (b?.file && b.imported === 'default') {
        // `import orders from './orders'` where orders.js exports an object of functions
        const t = exported(b.file, prop)
        if (t) c.to = t
      }
    }
  }

  /** the class a name stands for in a file: its own class, or one it imported */
  function classOf(r: Reading, name: string): { file: string; cls: string } | null {
    if (r.file.functions.some((fn) => fn.name.startsWith(`${name}.`))) return { file: r.file.path, cls: name }
    const b = r.bindings.get(name)
    if (!b?.file || b.imported === '*') return null
    const t = exported(b.file, b.imported)
    return t ? { file: t.file, cls: t.fn } : null
  }
}

/** Reads every file. Paths are normalised ('./src/a.js' → 'src/a.js') and sorted, so the result never depends on the order given. */
export function readProject(input: Record<string, string>, grammars: Grammars): StaticMap {
  const sources = new Map<string, string>()
  for (const [p, src] of Object.entries(input)) {
    const n = normalise(p)
    if (n) sources.set(n, src)
  }
  const paths = [...sources.keys()].sort()
  const set = new Set(paths)
  const readings = new Map<string, Reading>()
  const raw: RawClass[] = []
  for (const p of paths) {
    const lang = languageOf(p)
    if (!lang) {
      readings.set(p, { file: fileOf(p, [], [], [], [], null), bindings: new Map(), instances: new Map() })
      continue
    }
    const reading = grammars.withTree(lang, sources.get(p)!, (root) => {
      const cls = readClasses({ path: p, language: lang, root })
      raw.push(...cls)
      return lang === 'python' ? readPy(p, root, set) : lang === 'java' || lang === 'cpp' ? readClassFile(p, lang, root, set, cls) : readJs(p, root, set)
    })
    readings.set(p, reading)
  }
  joinCalls(readings)

  const edges = new Map<string, MapEdge>()
  for (const { file } of readings.values())
    for (const imp of file.imports) {
      if (!imp.file || imp.file === file.path) continue
      const key = `${file.path}\u0000${imp.file}`
      const e = edges.get(key) ?? { from: file.path, to: imp.file, names: [] }
      for (const n of imp.names) if (!e.names.includes(n.imported)) e.names.push(n.imported)
      edges.set(key, e)
    }
  const files = paths.map((p) => readings.get(p)!.file)
  return {
    files,
    edges: [...edges.values()].sort((a, b) => byCode(a.from, b.from) || byCode(a.to, b.to)),
    classDesign: joinDesign(raw, files),
  }
}

export { dirOf }
