/*
  The design level of the Project map (ENGINES.md §8, FEATURES.md B19; built
  in phase P44): a project's classes, interfaces, fields and methods, and
  how they relate, read from the same tree-sitter trees as the file map.
  Never drawn by hand, so it can't disagree with the code; every class,
  member and relationship carries the line it came from.

  Languages: JavaScript, TypeScript and TSX, Python, Java and C++. Each has its
  own small reader (the node types differ); they all produce the same shapes,
  so the code design view draws them alike (RISKS.md R45).

  The four relationships, as UML draws them:
  - extends: a class from a class, or an interface from an interface;
  - implements: a class promising an interface (Python: a base that is an
    interface, an ABC or Protocol with only abstract methods; C++: a base
    with only pure virtual methods);
  - has: a field holds one (or many: an array, list, map, vector…) of another
    class, read from the field's type, or, without types (JavaScript,
    Python), from the object the field is given (`this.engine = new Engine()`);
  - uses: a method takes, returns, makes or calls another class without
    keeping it. A pair that already `has` is not also `uses`.

  What each method touches is recorded too (the fields it reads and writes,
  the calls it makes, chains through other objects, a body that only
  throws); the design checks (design/smells.ts) read those.

  Names resolve to classes in the project: the same file first, then a
  class with a unique name, then one in a file this file imports. Classes
  from libraries (List, Map, std::vector) are not drawn; they only mark a
  field as holding many.
*/
import type { SyntaxNode } from './read.ts'
import { byCode, type MapFile, type MapLanguage } from './types.ts'

export type ClassKind = 'class' | 'abstract' | 'interface' | 'enum' | 'record' | 'struct'
export type Visibility = 'public' | 'protected' | 'private' | 'package'
export type RelationKind = 'extends' | 'implements' | 'has' | 'uses'

export interface DesignField {
  name: string
  /** the type as written, when the code says it */
  type: string | null
  line: number
  visibility: Visibility
  static?: boolean
  readonly?: boolean
  /** a collection of its type (an array, list, map, vector…) */
  many?: boolean
}

export interface DesignMethod {
  name: string
  kind: 'method' | 'constructor' | 'getter' | 'setter'
  line: number
  endLine: number
  params: { name: string; type: string | null }[]
  returns: string | null
  visibility: Visibility
  static?: boolean
  /** declared without a body to be filled by a subclass (abstract, pure virtual, an interface's method) */
  abstract?: boolean
  /** own fields it reads and writes (sorted) */
  reads: string[]
  writes: string[]
  /** the calls in its body, as written without arguments ('this.slots.push', 'clock.now') */
  calls: { callee: string; line: number }[]
  /** chains that reach through another object ('this.order.customer.address.city'), with the hops past the first friend */
  chains: { text: string; hops: number; line: number }[]
  /** its body does nothing but throw ("not supported") */
  throwsOnly?: boolean
  /** where its body is, when written in another file (C++: declared in lot.h, defined in lot.cpp) */
  body?: { file: string; line: number; endLine: number }
}

export interface DesignClass {
  /** 'file#Name' (unique in the project) */
  id: string
  name: string
  file: string
  language: MapLanguage
  kind: ClassKind
  line: number
  endLine: number
  fields: DesignField[]
  methods: DesignMethod[]
  /** the bases as written */
  bases: string[]
  /** of those, the ones written as interfaces (TypeScript and Java `implements`) */
  promises: string[]
}

export interface DesignRelation {
  from: string
  to: string
  kind: RelationKind
  /** the field (has), or method (uses), that makes it */
  via?: string
  many?: boolean
  file: string
  line: number
}

export interface Design {
  classes: DesignClass[]
  relations: DesignRelation[]
}

/** One file's classes before names are resolved across the project. */
interface RawClass extends Omit<DesignClass, 'id'> {
  /** class names each member mentions: field types, parameter and return types, `new X`, locals, static calls */
  refs: { name: string; kind: 'has' | 'uses'; via: string; line: number; many?: boolean; file?: string }[]
  /** fields found only by assignment (`this.x = …`, `self.x = …`): a parent's field when a parent declares one */
  assigned?: string[]
  /** C++ method bodies written in another file (`int Lot::leave(…) { … }` in lot.cpp): joined to their class by name */
  elsewhere?: true
}

const line = (n: SyntaxNode) => n.startPosition.row + 1
const endLine = (n: SyntaxNode) => n.endPosition.row + 1
const kids = (n: SyntaxNode | null) => (n ? n.namedChildren.filter((c): c is SyntaxNode => !!c) : [])
const all = (n: SyntaxNode | null) => (n ? n.children.filter((c): c is SyntaxNode => !!c) : [])
const hasToken = (n: SyntaxNode, token: string) => all(n).some((c) => !c.isNamed && c.type === token)
const field = (n: SyntaxNode | null, name: string) => (n ? n.childForFieldName(name) : null)

/** Every node under `n` (itself included) in source order. */
function* walk(n: SyntaxNode | null): Generator<SyntaxNode> {
  if (!n) return
  yield n
  for (const c of kids(n)) yield* walk(c)
}

/** Collections: a field of one of these holds many. */
const COLLECTIONS = new Set([
  'Array', 'ReadonlyArray', 'Map', 'Set', 'WeakMap', 'WeakSet', 'Record', // JS/TS
  'list', 'List', 'dict', 'Dict', 'set', 'Set', 'tuple', 'Tuple', 'Sequence', 'Iterable', 'deque', // Python
  'Collection', 'ArrayList', 'LinkedList', 'HashMap', 'TreeMap', 'LinkedHashMap', 'HashSet', 'TreeSet', 'Queue', 'Deque', 'ArrayDeque', 'PriorityQueue', 'Iterator', 'Stream', // Java
  'vector', 'array', 'deque', 'map', 'unordered_map', 'multimap', 'set', 'unordered_set', 'queue', 'stack', 'priority_queue', 'span', // C++
])
/** Words in types that are never project classes. */
const NOT_CLASSES = new Set(['Optional', 'Promise', 'Readonly', 'Partial', 'Pick', 'Omit', 'unique_ptr', 'shared_ptr', 'weak_ptr', 'std', 'String', 'Object', 'Integer', 'Long', 'Double', 'Boolean', 'Union', 'Any', 'Callable', 'Type', 'ClassVar', 'Final', 'Generic', 'Protocol', 'ABC', 'object', 'Enum', 'Exception', 'Error', 'Comparable', 'Runnable'])

/** Type names written in a type node, and whether it holds many. */
function typeNames(n: SyntaxNode | null): { names: string[]; many: boolean } {
  const names: string[] = []
  let many = false
  for (const x of walk(n)) {
    if (x.type === 'array_type' || x.type === 'array_declarator' || (x.type === 'generic_type' && /^(list|dict|set|tuple)$/.test(kids(x)[0]?.text ?? ''))) many = true
    if (x.type === 'type_identifier' || x.type === 'identifier' || x.type === 'string_content') {
      const name = x.text
      if (COLLECTIONS.has(name)) many = true
      else if (/^[A-Za-z_]\w*$/.test(name) && !NOT_CLASSES.has(name)) names.push(name)
    }
  }
  return { names: [...new Set(names)], many }
}

/** The classes a `new` makes: `new Map<string, Slot>()` → many Slot; `new ArrayList<>()` → many. */
function madeOf(n: SyntaxNode): { names: string[]; many: boolean } {
  const parts = n.type === 'new_expression' ? [field(n, 'constructor'), field(n, 'type_arguments')] : [field(n, 'type')]
  const out = parts.map(typeNames)
  return { names: [...new Set(out.flatMap((x) => x.names))], many: out.some((x) => x.many) }
}

/** A function's parameters that carry a type, by name (TypeScript and Python). */
function paramTypes(def: SyntaxNode): Map<string, SyntaxNode> {
  const out = new Map<string, SyntaxNode>()
  for (const p of kids(field(def, 'parameters'))) {
    const t = field(p, 'type')
    const id = field(p, 'pattern') ?? kids(p).find((k) => k.type === 'identifier')
    if (t && id?.type === 'identifier') out.set(id.text, t)
  }
  return out
}

/** An unannotated field's type as its value states it: `new Map<string, Ticket>()` → 'Map<string, Ticket>', `Size.Small` → 'Size'. */
function inferredType(value: SyntaxNode): string | null {
  if (value.type === 'new_expression') return `${field(value, 'constructor')?.text ?? ''}${field(value, 'type_arguments')?.text ?? ''}` || null
  const e = enumValue(value).names[0]
  return e ?? null
}

/** `Size.Small`: a member of a class or enum named by its capitalised name. */
function enumValue(value: SyntaxNode): { names: string[]; many: boolean } {
  if (value.type !== 'member_expression') return { names: [], many: false }
  const obj = field(value, 'object')
  return obj?.type === 'identifier' && /^[A-Z]/.test(obj.text) && !GLOBAL_ROOTS.has(obj.text) ? { names: [obj.text], many: false } : { names: [], many: false }
}

/** 'this.a.b(x).c' → 'this.a.b().c' with arguments dropped; the chain's links. */
function chainOf(n: SyntaxNode, lang: MapLanguage): { text: string; parts: string[] } | null {
  const parts: string[] = []
  let cur: SyntaxNode | null = n
  for (let guard = 0; cur && guard < 40; guard++) {
    const t = cur.type
    if (t === 'call_expression' || t === 'call') {
      // a marker the link to its left takes ('b', '()' → 'b()')
      parts.unshift('()')
      cur = field(cur, 'function')
      continue
    }
    if (t === 'method_invocation') {
      const name = field(cur, 'name')?.text ?? ''
      parts.unshift(`${name}()`)
      cur = field(cur, 'object')
      if (!cur) {
        parts.unshift(lang === 'java' ? 'this' : '')
        break
      }
      continue
    }
    if (t === 'member_expression' || t === 'attribute' || t === 'field_access' || t === 'field_expression') {
      const prop = field(cur, t === 'attribute' ? 'attribute' : t === 'field_access' ? 'field' : t === 'field_expression' ? 'field' : 'property')
      parts.unshift(prop?.text ?? '?')
      cur = field(cur, t === 'field_expression' ? 'argument' : 'object')
      continue
    }
    if (t === 'this' || t === 'identifier' || t === 'super' || t === 'self') {
      parts.unshift(cur.text)
      break
    }
    if (t === 'parenthesized_expression') {
      cur = kids(cur)[0] ?? null
      continue
    }
    return null
  }
  if (!parts.length) return null
  // '()' alone means a call on the previous link
  const merged: string[] = []
  for (const p of parts) if (p === '()' && merged.length) merged[merged.length - 1] += '()'
  else merged.push(p)
  return { text: merged.join('.'), parts: merged }
}

/** Globals and library objects whose chains are not "through other objects". */
const GLOBAL_ROOTS = new Set(['console', 'Math', 'JSON', 'Object', 'Array', 'Number', 'String', 'Promise', 'Date', 'System', 'Arrays', 'Collections', 'Objects', 'std', 'os', 'sys', 'math', 'json', 'print', 'super'])
/** Steps that stay on a collection, string or stream (map().filter().join() is one value being shaped, not a reach through objects). */
const VALUE_STEPS = /^(map|filter|reduce|forEach|find|findIndex|some|every|includes|indexOf|join|slice|splice|concat|sort|reverse|flat|flatMap|push|pop|shift|unshift|keys|values|entries|get|set|has|add|delete|size|length|toString|trim|split|toUpperCase|toLowerCase|replace|startsWith|endsWith|stream|collect|count|sum|size|isEmpty|contains|put|remove|append|extend|items|format|strip|lower|upper|begin|end|push_back|emplace_back|at|front|back|empty|c_str|then|catch|finally)(\(\))?$/

/** How many links a chain reaches past its first friend (this, a field, a parameter, a local). */
function hopsOf(parts: string[]): number {
  if (parts.length < 2 || GLOBAL_ROOTS.has(parts[0])) return 0
  // the friend: `this.field` (or self.field) counts as one link
  const start = parts[0] === 'this' || parts[0] === 'self' ? 2 : 1
  let hops = 0
  for (let i = start; i < parts.length; i++) {
    if (VALUE_STEPS.test(parts[i])) break
    hops++
  }
  // the last link is the message itself; a reach "through" is every link before it past the friend
  return Math.max(0, hops - 1)
}

// ---------------------------------------------------------------------------
// One reader per language family, each giving RawClass[]

interface Body {
  /** the method's own parameters and locals (Java and C++ fields may be named bare) */
  locals: Set<string>
}

function analyse(lang: MapLanguage, body: SyntaxNode | null, fields: Set<string>, ownRefs: (name: string, kind: 'uses', line: number) => void, b: Body) {
  const reads = new Set<string>()
  const writes = new Set<string>()
  const calls: DesignMethod['calls'] = []
  const chains: DesignMethod['chains'] = []
  if (!body) return { reads: [], writes: [], calls, chains, throwsOnly: false }
  const selfName = lang === 'python' ? 'self' : 'this'
  const fieldOf = (n: SyntaxNode): string | null => {
    const t = n.type
    if (t === 'member_expression' || t === 'attribute' || t === 'field_access' || t === 'field_expression') {
      const obj = field(n, t === 'member_expression' || t === 'attribute' || t === 'field_access' ? 'object' : 'argument')
      const prop = field(n, t === 'attribute' ? 'attribute' : t === 'member_expression' ? 'property' : 'field')
      if (obj && prop && (obj.text === selfName || obj.type === 'this')) return prop.text
      return null
    }
    // Java and C++ name their own fields bare (`slots`, `clock_`)
    if ((lang === 'java' || lang === 'cpp') && t === 'identifier' && fields.has(n.text) && !b.locals.has(n.text)) return n.text
    return null
  }
  const ASSIGN = new Set(['assignment_expression', 'augmented_assignment_expression', 'assignment', 'augmented_assignment', 'update_expression'])
  const written = new Set<number>()
  for (const n of walk(body)) {
    if (ASSIGN.has(n.type)) {
      const target = n.type === 'update_expression' ? (field(n, 'argument') ?? kids(n)[0]) : field(n, 'left')
      const f = target ? fieldOf(target) : null
      if (f && target) {
        writes.add(f)
        written.add(target.id)
        if (n.type !== 'assignment_expression' && n.type !== 'assignment') reads.add(f)
      }
    }
    // a local declared in the body shadows a field of the same name (Java, C++)
    if ((lang === 'java' || lang === 'cpp') && (n.type === 'variable_declarator' || n.type === 'init_declarator')) {
      const id = field(n, 'name') ?? field(n, 'declarator')
      if (id?.type === 'identifier') b.locals.add(id.text)
    }
    if (lang === 'cpp' && (n.type === 'for_range_loop' || n.type === 'declaration')) {
      const dn = declName(field(n, 'declarator'))
      if (dn) b.locals.add(dn.name)
    }
    if (lang === 'java' && n.type === 'enhanced_for_statement') {
      const id = field(n, 'name')
      if (id) b.locals.add(id.text)
    }
  }
  for (const n of walk(body)) {
    if (!written.has(n.id)) {
      const f = fieldOf(n)
      if (f) reads.add(f)
    }
    if (n.type === 'call_expression' || n.type === 'call' || n.type === 'method_invocation') {
      const c = chainOf(n, lang)
      if (c) {
        calls.push({ callee: c.text.replace(/\(\)$/, ''), line: line(n) })
        const hops = hopsOf(c.parts)
        if (hops >= 2) chains.push({ text: c.text, hops, line: line(n) })
        // a static call on a class (`Pricing.of()`) uses it
        if (c.parts.length >= 2 && /^[A-Z]/.test(c.parts[0]) && !GLOBAL_ROOTS.has(c.parts[0])) ownRefs(c.parts[0], 'uses', line(n))
      }
    }
    // a class's own member read by name (`Size.Large`, `Size::Large`) uses it
    if (n.type === 'member_expression' || n.type === 'attribute' || n.type === 'field_access') {
      const obj = field(n, 'object')
      if (obj?.type === 'identifier' && /^[A-Z]/.test(obj.text) && !GLOBAL_ROOTS.has(obj.text) && !b.locals.has(obj.text)) ownRefs(obj.text, 'uses', line(n))
    }
    if (lang === 'cpp' && n.type === 'qualified_identifier') {
      const scope = field(n, 'scope')
      if (scope && /^[A-Z]/.test(scope.text) && !GLOBAL_ROOTS.has(scope.text)) ownRefs(scope.text, 'uses', line(n))
    }
    if (n.type === 'new_expression' || n.type === 'object_creation_expression') {
      for (const name of madeOf(n).names) ownRefs(name, 'uses', line(n))
    }
    // Python and C++ make objects by calling the class (`Slot(1)`, `Slot{1}`)
    if ((n.type === 'call' && lang === 'python') || (n.type === 'call_expression' && lang === 'cpp')) {
      const f = field(n, 'function')
      if (f?.type === 'identifier' && /^[A-Z]/.test(f.text)) ownRefs(f.text, 'uses', line(n))
    }
    if (n.type === 'local_variable_declaration' || (lang === 'cpp' && n.type === 'declaration' && n !== body)) {
      for (const name of typeNames(field(n, 'type')).names) ownRefs(name, 'uses', line(n))
    }
    if ((lang === 'typescript' || lang === 'tsx') && n.type === 'variable_declarator') {
      for (const name of typeNames(field(n, 'type')).names) ownRefs(name, 'uses', line(n))
    }
  }
  // a body that only throws: one statement, a throw or raise
  const stmts = kids(body).filter((k) => k.type !== 'comment' && !(k.type === 'expression_statement' && /^(['"]).*\1$/s.test(k.text)))
  const throwsOnly = stmts.length === 1 && /^(throw_statement|raise_statement)$/.test(stmts[0].type)
  return { reads: [...reads].sort(byCode), writes: [...writes].sort(byCode), calls, chains, throwsOnly }
}

// ---- JavaScript, TypeScript, TSX ----

function readJsClasses(path: string, lang: MapLanguage, root: SyntaxNode): RawClass[] {
  const out: RawClass[] = []
  for (const n of walk(root)) {
    const isClass = n.type === 'class_declaration' || n.type === 'abstract_class_declaration' || (n.type === 'class' && !!field(n, 'name'))
    const isInterface = n.type === 'interface_declaration'
    const isEnum = n.type === 'enum_declaration'
    let name = field(n, 'name')?.text
    if (n.type === 'class' && !name) continue
    // const Shop = class { … }
    if (!name && n.type === 'class') continue
    if (!isClass && !isInterface && !isEnum) {
      if (n.type === 'variable_declarator' && field(n, 'value')?.type === 'class' && !field(field(n, 'value'), 'name')) {
        name = field(n, 'name')?.text
        if (name) out.push(jsClass(path, lang, field(n, 'value')!, name, 'class'))
      }
      continue
    }
    if (!name) continue
    out.push(jsClass(path, lang, n, name, isInterface ? 'interface' : isEnum ? 'enum' : n.type === 'abstract_class_declaration' ? 'abstract' : 'class'))
  }
  return out
}

function jsClass(path: string, lang: MapLanguage, n: SyntaxNode, name: string, kind: ClassKind): RawClass {
  const c: RawClass = { name, file: path, language: lang, kind, line: line(n), endLine: endLine(n), fields: [], methods: [], bases: [], promises: [], refs: [] }
  const ref = (via: string) => (nm: string, k: 'has' | 'uses', l: number, many?: boolean) => {
    if (nm !== name) c.refs.push({ name: nm, kind: k, via, line: l, ...(many ? { many: true } : {}) })
  }
  // heritage
  for (const h of kids(n)) {
    if (h.type === 'class_heritage') {
      const ext = kids(h).find((k) => k.type === 'extends_clause')
      const imp = kids(h).find((k) => k.type === 'implements_clause')
      const extExpr = ext ? kids(ext)[0] : !imp ? kids(h)[0] : null
      if (extExpr) c.bases.push(extExpr.text.replace(/<.*$/s, ''))
      for (const t of kids(imp ?? null)) {
        const nm = t.text.replace(/<.*$/s, '')
        c.bases.push(nm)
        c.promises.push(nm)
      }
    }
    if (h.type === 'extends_type_clause') for (const t of kids(h)) c.bases.push(t.text.replace(/<.*$/s, ''))
  }
  const body = field(n, 'body')
  const declared = new Set<string>()
  const vis = (m: SyntaxNode, nm: string): Visibility => {
    const a = kids(m).find((k) => k.type === 'accessibility_modifier')?.text
    if (a === 'private' || a === 'protected') return a
    return nm.startsWith('#') ? 'private' : 'public'
  }
  const addField = (f: DesignField) => {
    if (declared.has(f.name)) return
    declared.add(f.name)
    c.fields.push(f)
  }
  for (const m of kids(body)) {
    if (m.type === 'public_field_definition' || m.type === 'field_definition' || m.type === 'property_signature') {
      const nm = (field(m, 'name') ?? field(m, 'property'))?.text
      if (!nm) continue
      const t = typeNames(field(m, 'type'))
      const value = field(m, 'value')
      const fromNew = value?.type === 'new_expression' ? madeOf(value) : value ? enumValue(value) : { names: [], many: false }
      const many = t.many || fromNew.many || value?.type === 'array'
      addField({ name: nm, type: field(m, 'type')?.text.replace(/^:\s*/, '') ?? (value ? inferredType(value) : null), line: line(m), visibility: vis(m, nm), ...(hasToken(m, 'static') ? { static: true } : {}), ...(hasToken(m, 'readonly') ? { readonly: true } : {}), ...(many ? { many: true } : {}) })
      for (const x of [...t.names, ...fromNew.names]) ref(nm)(x, 'has', line(m), many)
    }
  }
  // methods
  const methods = kids(body).filter((m) => /^(method_definition|abstract_method_signature|method_signature)$/.test(m.type))
  const withBody = new Set(methods.filter((m) => m.type === 'method_definition').map((m) => field(m, 'name')?.text))
  // fields first assigned in a method (JavaScript has no declarations): `this.x = …`
  for (const m of methods) {
    const typed = paramTypes(m)
    for (const x of walk(field(m, 'body'))) {
      if (x.type !== 'assignment_expression') continue
      const left = field(x, 'left')
      if (left?.type !== 'member_expression' || field(left, 'object')?.type !== 'this') continue
      const nm = field(left, 'property')?.text
      if (!nm) continue
      const value = field(x, 'right')
      const fromParam = value?.type === 'identifier' ? typed.get(value.text) : undefined
      const made = fromParam ? typeNames(fromParam) : value?.type === 'new_expression' ? madeOf(value) : value ? enumValue(value) : { names: [], many: false }
      const many = made.many || value?.type === 'array'
      if (!declared.has(nm)) (c.assigned ??= []).push(nm)
      if (!declared.has(nm)) addField({ name: nm, type: fromParam ? fromParam.text.replace(/^:\s*/, '') : value ? inferredType(value) : null, line: line(x), visibility: nm.startsWith('#') ? 'private' : 'public', ...(many ? { many: true } : {}) })
      for (const t of made.names) ref(nm)(t, 'has', line(x), many)
    }
  }
  const fieldNames = new Set(c.fields.map((f) => f.name))
  for (const m of methods) {
    const nm = field(m, 'name')?.text ?? '?'
    if (m.type === 'method_signature' && kind !== 'interface' && withBody.has(nm)) continue // an overload's signature
    const isCtor = nm === 'constructor'
    const params: DesignMethod['params'] = []
    for (const p of kids(field(m, 'parameters'))) {
      // JavaScript names a parameter bare (`plate`), or with a default (`n = 1`)
      const id = p.type === 'identifier' ? p : p.type === 'assignment_pattern' ? field(p, 'left') : (field(p, 'pattern') ?? kids(p).find((k) => k.type === 'identifier'))
      if (!id || id.type !== 'identifier') continue
      const t = typeNames(field(p, 'type'))
      params.push({ name: id.text, type: field(p, 'type')?.text.replace(/^:\s*/, '') ?? null })
      // constructor parameter properties are fields: constructor(private clock: Clock)
      if (isCtor && (kids(p).some((k) => k.type === 'accessibility_modifier') || hasToken(p, 'readonly'))) {
        addField({ name: id.text, type: field(p, 'type')?.text.replace(/^:\s*/, '') ?? null, line: line(p), visibility: vis(p, id.text), ...(hasToken(p, 'readonly') ? { readonly: true } : {}), ...(t.many ? { many: true } : {}) })
        fieldNames.add(id.text)
        for (const x of t.names) ref(id.text)(x, 'has', line(p), t.many)
      } else for (const x of t.names) ref(nm)(x, 'uses', line(p))
    }
    const ret = typeNames(field(m, 'return_type'))
    for (const x of ret.names) ref(nm)(x, 'uses', line(m))
    const getter = hasToken(m, 'get')
    const setter = hasToken(m, 'set')
    const a = analyse(lang, field(m, 'body'), fieldNames, (x, k, l) => ref(nm)(x, k, l), { locals: new Set(params.map((p) => p.name)) })
    c.methods.push({
      name: nm,
      kind: isCtor ? 'constructor' : getter ? 'getter' : setter ? 'setter' : 'method',
      line: line(m),
      endLine: endLine(m),
      params,
      returns: field(m, 'return_type')?.text.replace(/^:\s*/, '') ?? null,
      visibility: vis(m, nm),
      ...(hasToken(m, 'static') ? { static: true } : {}),
      ...(m.type !== 'method_definition' || hasToken(m, 'abstract') ? { abstract: true } : {}),
      ...a,
      ...(a.throwsOnly ? {} : { throwsOnly: undefined }),
    })
  }
  return c
}

// ---- Python ----

const PY_BASES_SKIP = new Set(['object', 'ABC', 'Protocol', 'Generic', 'Enum', 'IntEnum', 'NamedTuple', 'TypedDict', 'Exception'])

function readPyClasses(path: string, root: SyntaxNode): RawClass[] {
  const out: RawClass[] = []
  for (const n of walk(root)) {
    if (n.type !== 'class_definition') continue
    const name = field(n, 'name')?.text
    if (!name) continue
    const baseNodes = kids(field(n, 'superclasses')).filter((k) => k.type !== 'keyword_argument')
    const baseTexts = baseNodes.map((b) => b.text.replace(/\[.*$/s, ''))
    const c: RawClass = { name, file: path, language: 'python', kind: 'class', line: line(n), endLine: endLine(n), fields: [], methods: [], bases: baseTexts.filter((b) => !PY_BASES_SKIP.has(b)), promises: [], refs: [] }
    const ref = (via: string) => (nm: string, k: 'has' | 'uses', l: number, many?: boolean) => {
      if (nm !== name) c.refs.push({ name: nm, kind: k, via, line: l, ...(many ? { many: true } : {}) })
    }
    const vis = (nm: string): Visibility => (/^__\w+(?<!__)$/.test(nm) ? 'private' : nm.startsWith('_') && !nm.startsWith('__') ? 'protected' : 'public')
    const declared = new Set<string>()
    const body = field(n, 'body')
    const isEnum = baseTexts.some((b) => /^(Enum|IntEnum|StrEnum)$/.test(b))
    for (const s of kids(body)) {
      const a = s.type === 'expression_statement' ? kids(s)[0] : null
      if (a?.type !== 'assignment') continue
      const left = field(a, 'left')
      if (left?.type !== 'identifier') continue
      const t = typeNames(field(a, 'type'))
      declared.add(left.text)
      c.fields.push({ name: left.text, type: field(a, 'type')?.text ?? null, line: line(a), visibility: vis(left.text), ...(field(a, 'type') || isEnum ? {} : { static: true }), ...(t.many ? { many: true } : {}) })
      for (const x of t.names) ref(left.text)(x, 'has', line(a), t.many)
    }
    const defs = kids(body).map((s) => (s.type === 'decorated_definition' ? { def: field(s, 'definition'), decos: kids(s).filter((k) => k.type === 'decorator').map((d) => d.text.replace(/^@/, '').replace(/\(.*$/s, '')) } : { def: s, decos: [] as string[] })).filter((x) => x.def?.type === 'function_definition')
    // fields: self.x = … in any method
    for (const { def } of defs) {
      const typed = paramTypes(def!)
      for (const x of walk(field(def!, 'body'))) {
        if (x.type !== 'assignment') continue
        const left = field(x, 'left')
        if (left?.type !== 'attribute' || field(left, 'object')?.text !== 'self') continue
        const nm = field(left, 'attribute')?.text
        if (!nm || declared.has(nm)) continue
        declared.add(nm)
        const right = field(x, 'right')
        // `self.pricing = pricing` takes the parameter's annotated type
        const typeNode = field(x, 'type') ?? (right?.type === 'identifier' ? typed.get(right.text) : undefined) ?? null
        const t = typeNames(typeNode)
        const made = right?.type === 'call' && field(right, 'function')?.type === 'identifier' && /^[A-Z]/.test(field(right, 'function')!.text) ? field(right, 'function')!.text : null
        const many = t.many || right?.type === 'list' || right?.type === 'dictionary' || right?.type === 'set' || right?.type === 'list_comprehension'
        ;(c.assigned ??= []).push(nm)
        c.fields.push({ name: nm, type: typeNode?.text.replace(/^:\s*/, '') ?? null, line: line(x), visibility: vis(nm), ...(many ? { many: true } : {}) })
        for (const tn of t.names) ref(nm)(tn, 'has', line(x), many)
        if (made) ref(nm)(made, 'has', line(x))
      }
    }
    const fieldNames = new Set(c.fields.map((f) => f.name))
    let abstracts = 0
    for (const { def, decos } of defs) {
      const nm = field(def!, 'name')?.text ?? '?'
      const params: DesignMethod['params'] = []
      for (const p of kids(field(def!, 'parameters'))) {
        const id = p.type === 'identifier' ? p : kids(p).find((k) => k.type === 'identifier')
        if (!id || id.text === 'self' || id.text === 'cls') continue
        const t = field(p, 'type')
        params.push({ name: id.text, type: t?.text ?? null })
        for (const x of typeNames(t).names) ref(nm)(x, 'uses', line(p))
      }
      for (const x of typeNames(field(def!, 'return_type')).names) ref(nm)(x, 'uses', line(def!))
      const body = field(def!, 'body')
      const stmts = kids(body).filter((k) => k.type !== 'comment' && !(k.type === 'expression_statement' && kids(k)[0]?.type === 'string'))
      const empty = stmts.length === 1 && (stmts[0].type === 'pass_statement' || (stmts[0].type === 'expression_statement' && kids(stmts[0])[0]?.type === 'ellipsis'))
      const isAbstract = decos.includes('abstractmethod') || decos.includes('abc.abstractmethod') || (empty && baseTexts.includes('Protocol'))
      if (isAbstract) abstracts++
      const a = analyse('python', body, fieldNames, (x, k, l) => ref(nm)(x, k, l), { locals: new Set() })
      c.methods.push({
        name: nm,
        kind: nm === '__init__' ? 'constructor' : decos.includes('property') ? 'getter' : decos.some((d) => d.endsWith('.setter')) ? 'setter' : 'method',
        line: line(def!),
        endLine: endLine(def!),
        params,
        returns: field(def!, 'return_type')?.text ?? null,
        visibility: nm.startsWith('__') && nm.endsWith('__') ? 'public' : vis(nm),
        ...(decos.includes('staticmethod') || decos.includes('classmethod') ? { static: true } : {}),
        ...(isAbstract ? { abstract: true } : {}),
        ...a,
        ...(a.throwsOnly ? {} : { throwsOnly: undefined }),
      })
    }
    const realMethods = c.methods.filter((m) => m.kind !== 'constructor')
    if (isEnum) c.kind = 'enum'
    else if ((baseTexts.includes('ABC') || baseTexts.includes('Protocol')) && realMethods.length && abstracts === realMethods.length && !c.methods.some((m) => m.kind === 'constructor')) c.kind = 'interface' // a base with its own constructor keeps state: abstract
    else if (abstracts) c.kind = 'abstract'
    out.push(c)
  }
  return out
}

// ---- Java ----

function readJavaClasses(path: string, root: SyntaxNode): RawClass[] {
  const out: RawClass[] = []
  for (const n of walk(root)) {
    const kind: ClassKind | null = n.type === 'class_declaration' ? 'class' : n.type === 'interface_declaration' ? 'interface' : n.type === 'enum_declaration' ? 'enum' : n.type === 'record_declaration' ? 'record' : null
    if (!kind) continue
    const name = field(n, 'name')?.text
    if (!name) continue
    const mods = (x: SyntaxNode) => kids(x).find((k) => k.type === 'modifiers')?.text ?? ''
    const c: RawClass = { name, file: path, language: 'java', kind: kind === 'class' && /\babstract\b/.test(mods(n)) ? 'abstract' : kind, line: line(n), endLine: endLine(n), fields: [], methods: [], bases: [], promises: [], refs: [] }
    const ref = (via: string) => (nm: string, k: 'has' | 'uses', l: number, many?: boolean) => {
      if (nm !== name) c.refs.push({ name: nm, kind: k, via, line: l, ...(many ? { many: true } : {}) })
    }
    const sup = field(n, 'superclass')
    if (sup) for (const t of typeNames(sup).names.slice(0, 1)) c.bases.push(t)
    const ifs = field(n, 'interfaces') ?? kids(n).find((k) => k.type === 'super_interfaces' || k.type === 'extends_interfaces') ?? null
    for (const t of kids(kids(ifs).find((k) => k.type === 'type_list') ?? null)) {
      const nm = t.text.replace(/<.*$/s, '')
      c.bases.push(nm)
      if (kind !== 'interface') c.promises.push(nm)
    }
    const vis = (x: SyntaxNode): Visibility => {
      const m = mods(x)
      if (kind === 'interface') return 'public'
      return /\bprivate\b/.test(m) ? 'private' : /\bprotected\b/.test(m) ? 'protected' : /\bpublic\b/.test(m) ? 'public' : 'package'
    }
    // a record's components are its fields
    if (kind === 'record')
      for (const p of kids(field(n, 'parameters'))) {
        const id = field(p, 'name')
        const t = typeNames(field(p, 'type'))
        if (!id) continue
        c.fields.push({ name: id.text, type: field(p, 'type')?.text ?? null, line: line(p), visibility: 'private', readonly: true, ...(t.many ? { many: true } : {}) })
        for (const x of t.names) ref(id.text)(x, 'has', line(p), t.many)
      }
    const body = field(n, 'body')
    for (const m of kids(body)) {
      if (m.type === 'field_declaration' || m.type === 'constant_declaration') {
        const t = typeNames(field(m, 'type'))
        for (const d of kids(m).filter((k) => k.type === 'variable_declarator')) {
          const nm = field(d, 'name')?.text
          if (!nm) continue
          c.fields.push({ name: nm, type: field(m, 'type')?.text ?? null, line: line(d), visibility: vis(m), ...(/\bstatic\b/.test(mods(m)) || kind === 'interface' ? { static: true } : {}), ...(/\bfinal\b/.test(mods(m)) ? { readonly: true } : {}), ...(t.many ? { many: true } : {}) })
          for (const x of t.names) ref(nm)(x, 'has', line(d), t.many)
        }
      }
      if (m.type === 'enum_body_declarations') continue
    }
    const fieldNames = new Set(c.fields.map((f) => f.name))
    const members = [...kids(body), ...kids(kids(body).find((k) => k.type === 'enum_body_declarations') ?? null)]
    for (const m of members) {
      if (m.type !== 'method_declaration' && m.type !== 'constructor_declaration' && m.type !== 'compact_constructor_declaration') continue
      const nm = m.type === 'method_declaration' ? (field(m, 'name')?.text ?? '?') : name
      const params: DesignMethod['params'] = []
      for (const p of kids(field(m, 'parameters'))) {
        const id = field(p, 'name')
        if (!id) continue
        params.push({ name: id.text, type: field(p, 'type')?.text ?? null })
        for (const x of typeNames(field(p, 'type')).names) ref(nm)(x, 'uses', line(p))
      }
      for (const x of typeNames(field(m, 'type')).names) ref(nm)(x, 'uses', line(m))
      const bodyNode = field(m, 'body')
      const a = analyse('java', bodyNode, fieldNames, (x, k, l) => ref(nm)(x, k, l), { locals: new Set(params.map((p) => p.name)) })
      c.methods.push({
        name: nm,
        kind: m.type === 'method_declaration' ? 'method' : 'constructor',
        line: line(m),
        endLine: endLine(m),
        params,
        returns: field(m, 'type')?.text ?? null,
        visibility: vis(m),
        ...(/\bstatic\b/.test(mods(m)) ? { static: true } : {}),
        ...(!bodyNode && m.type === 'method_declaration' ? { abstract: true } : {}),
        ...a,
        ...(a.throwsOnly ? {} : { throwsOnly: undefined }),
      })
    }
    out.push(c)
  }
  return out
}

// ---- C++ ----

/** The function_declarator under a declarator (through pointers and references), if any. */
function fnDeclarator(d: SyntaxNode | null): SyntaxNode | null {
  for (let cur = d, g = 0; cur && g < 8; g++) {
    if (cur.type === 'function_declarator') return cur
    cur = field(cur, 'declarator')
  }
  return null
}
/** The name a declarator declares (through pointers, references and arrays). */
function declName(d: SyntaxNode | null): { name: string; pointer: boolean; array: boolean } | null {
  let pointer = false
  let array = false
  for (let cur = d, g = 0; cur && g < 8; g++) {
    if (/^(field_identifier|identifier|destructor_name|operator_name|qualified_identifier)$/.test(cur.type)) return { name: cur.text, pointer, array }
    if (cur.type === 'pointer_declarator' || cur.type === 'reference_declarator') pointer = true
    if (cur.type === 'array_declarator') array = true
    cur = field(cur, 'declarator') ?? kids(cur).find((k) => /declarator|identifier/.test(k.type)) ?? null
  }
  return null
}

function readCppClasses(path: string, root: SyntaxNode): RawClass[] {
  const out: RawClass[] = []
  const byName = new Map<string, RawClass>()
  const bodies: { cls: string; method: string; def: SyntaxNode }[] = []
  for (const n of walk(root)) {
    // out-of-class definitions: int Lot::price(...) { … }
    if (n.type === 'function_definition') {
      const f = fnDeclarator(field(n, 'declarator'))
      const q = f ? field(f, 'declarator') : null
      if (q?.type === 'qualified_identifier') {
        const scope = field(q, 'scope')?.text
        const nm = field(q, 'name')?.text
        if (scope && nm) bodies.push({ cls: scope, method: nm.replace(/^~/, '~'), def: n })
      }
    }
    if (n.type === 'enum_specifier' && field(n, 'name') && field(n, 'body')) {
      const e: RawClass = { name: field(n, 'name')!.text, file: path, language: 'cpp', kind: 'enum', line: line(n), endLine: endLine(n), fields: [], methods: [], bases: [], promises: [], refs: [] }
      out.push(e)
      byName.set(e.name, e)
      continue
    }
    if (n.type !== 'class_specifier' && n.type !== 'struct_specifier') continue
    const name = field(n, 'name')?.text
    const body = field(n, 'body')
    if (!name || !body) continue
    const c: RawClass = { name, file: path, language: 'cpp', kind: n.type === 'struct_specifier' ? 'struct' : 'class', line: line(n), endLine: endLine(n), fields: [], methods: [], bases: [], promises: [], refs: [] }
    const ref = (via: string) => (nm: string, k: 'has' | 'uses', l: number, many?: boolean) => {
      if (nm !== name) c.refs.push({ name: nm, kind: k, via, line: l, ...(many ? { many: true } : {}) })
    }
    for (const b of kids(kids(n).find((k) => k.type === 'base_class_clause') ?? null)) if (b.type === 'type_identifier' || b.type === 'qualified_identifier' || b.type === 'template_type') c.bases.push(b.text.replace(/<.*$/s, ''))
    let access: Visibility = n.type === 'struct_specifier' ? 'public' : 'private'
    let pure = 0
    const pending: { m: SyntaxNode; f: SyntaxNode; access: Visibility; defined: boolean }[] = []
    for (const m of kids(body)) {
      if (m.type === 'access_specifier') {
        access = m.text.replace(/:$/, '').trim() as Visibility
        continue
      }
      if (m.type !== 'field_declaration' && m.type !== 'function_definition' && m.type !== 'declaration' && m.type !== 'template_declaration') continue
      const decl = field(m, 'declarator')
      const f = fnDeclarator(decl)
      if (f) {
        pending.push({ m, f, access, defined: m.type === 'function_definition' })
        continue
      }
      if (m.type !== 'field_declaration') continue
      const t = typeNames(field(m, 'type'))
      for (const d of kids(m).filter((k) => /declarator|field_identifier/.test(k.type))) {
        const dn = declName(d)
        if (!dn) continue
        const isStatic = kids(m).some((k) => k.type === 'storage_class_specifier' && k.text === 'static')
        c.fields.push({ name: dn.name, type: field(m, 'type')?.text ?? null, line: line(m), visibility: access, ...(isStatic ? { static: true } : {}), ...(cppConst(m, d) ? { readonly: true } : {}), ...(t.many || dn.array ? { many: true } : {}) })
        for (const x of t.names) ref(dn.name)(x, 'has', line(m), t.many || dn.array)
      }
    }
    const fieldNames = new Set(c.fields.map((f) => f.name))
    for (const { m, f, access: acc, defined } of pending) {
      const dn = declName(field(f, 'declarator'))
      const nm = dn?.name ?? '?'
      const isPure = kids(m).some((k) => k.type === 'number_literal' && k.text === '0') || /=\s*0\s*;?\s*$/.test(m.text)
      const isDtor = nm.startsWith('~')
      if (isPure) pure++
      const params: DesignMethod['params'] = []
      for (const p of kids(field(f, 'parameters'))) {
        const pn = declName(field(p, 'declarator'))
        params.push({ name: pn?.name ?? '', type: field(p, 'type')?.text ?? null })
        for (const x of typeNames(field(p, 'type')).names) ref(nm)(x, 'uses', line(p))
      }
      for (const x of typeNames(field(m, 'type')).names) ref(nm)(x, 'uses', line(m))
      c.methods.push({
        name: nm,
        kind: nm === name ? 'constructor' : 'method',
        line: line(m),
        endLine: endLine(m),
        params,
        returns: field(m, 'type')?.text ?? null,
        visibility: acc,
        ...(kids(m).some((k) => k.type === 'storage_class_specifier' && k.text === 'static') ? { static: true } : {}),
        ...(isPure ? { abstract: true } : {}),
        ...(defined ? withInits(m, analyse('cpp', field(m, 'body'), fieldNames, (x, k, l) => ref(nm)(x, k, l), { locals: new Set(params.map((p) => p.name)) })) : { reads: [], writes: [], calls: [], chains: [] }),
      })
      if (isDtor) c.methods[c.methods.length - 1].kind = 'method'
    }
    for (const m of c.methods) if (!m.throwsOnly) delete m.throwsOnly
    const real = c.methods.filter((m) => m.kind !== 'constructor' && !m.name.startsWith('~'))
    if (real.length && pure === real.length && !c.fields.length) c.kind = 'interface'
    else if (pure) c.kind = 'abstract'
    out.push(c)
    byName.set(name, c)
  }
  // bodies written outside the class: in this file, joined now; in another file (lot.cpp for lot.h), carried to joinDesign
  const carriers = new Map<string, RawClass>()
  for (const b of bodies) {
    const c = byName.get(b.cls)
    const m = c?.methods.find((x) => x.name === b.method)
    const params = new Set(paramNames(b.def))
    if (c && m) {
      const fieldNames = new Set(c.fields.map((f) => f.name))
      const a = withInits(b.def, analyse('cpp', field(b.def, 'body'), fieldNames, (x, k, l) => {
        if (x !== c.name) c.refs.push({ name: x, kind: k, via: m.name, line: l })
      }, { locals: params }))
      Object.assign(m, a)
      if (!m.throwsOnly) delete m.throwsOnly
      continue
    }
    if (c) continue
    // the class lives in a header: every bare name not a local may be a field, kept once the class is known
    let carrier = carriers.get(b.cls)
    if (!carrier) {
      carrier = { name: b.cls, file: path, language: 'cpp', kind: 'class', line: line(b.def), endLine: endLine(b.def), fields: [], methods: [], bases: [], promises: [], refs: [], elsewhere: true }
      carriers.set(b.cls, carrier)
      out.push(carrier)
    }
    const carried = carrier
    const any = { has: () => true } as unknown as Set<string>
    const a = withInits(b.def, analyse('cpp', field(b.def, 'body'), any, (x, k, l) => {
      if (x !== b.cls) carried.refs.push({ name: x, kind: k, via: b.method, line: l, file: path })
    }, { locals: params }))
    carried.methods.push({ name: b.method, kind: 'method', line: line(b.def), endLine: endLine(b.def), params: [], returns: null, visibility: 'public', ...a })
  }
  return out
}

/** A C++ function's parameter names. */
function paramNames(def: SyntaxNode): string[] {
  const f = fnDeclarator(field(def, 'declarator'))
  return kids(field(f, 'parameters')).map((p) => declName(field(p, 'declarator'))?.name ?? '').filter(Boolean)
}

/** A constructor's initializer list (`: rate_(rate)`) writes those fields. */
function withInits<T extends { writes: string[] }>(def: SyntaxNode, a: T): T {
  const list = kids(def).find((k) => k.type === 'field_initializer_list')
  if (!list) return a
  const names = kids(list).filter((k) => k.type === 'field_initializer').map((k) => kids(k).find((x) => x.type === 'field_identifier')?.text).filter((x): x is string => !!x)
  return { ...a, writes: [...new Set([...a.writes, ...names])].sort() }
}

/** A C++ field is read-only when the field itself is const (`const int id`, `Vehicle* const p`) or a reference, not when it points to const (`const Vehicle* p`). */
function cppConst(m: SyntaxNode, d: SyntaxNode): boolean {
  const leading = kids(m).some((k) => k.type === 'type_qualifier' && k.text === 'const')
  if (d.type === 'reference_declarator') return true
  if (d.type === 'pointer_declarator') return kids(d).some((k) => k.type === 'type_qualifier' && k.text === 'const')
  return leading
}

// ---------------------------------------------------------------------------
// The project: classes from every file, names resolved, relationships joined

export interface DesignInput {
  path: string
  language: MapLanguage
  root: SyntaxNode
}

/** C++ bodies written in another file join their class (one with that name declaring the method); names that are not its fields drop. */
function mergeElsewhere(all: RawClass[]): RawClass[] {
  const real = all.filter((c) => !c.elsewhere)
  for (const carrier of all.filter((c) => c.elsewhere)) {
    const c = real.find((x) => x.language === 'cpp' && x.name === carrier.name && carrier.methods.some((m) => x.methods.some((y) => y.name === m.name)))
    if (!c) continue
    const fields = new Set(c.fields.map((f) => f.name))
    for (const body of carrier.methods) {
      const m = c.methods.find((x) => x.name === body.name)
      if (!m) continue
      const keep = (xs: string[]) => xs.filter((x) => fields.has(x))
      Object.assign(m, { reads: keep(body.reads), writes: keep(body.writes), calls: body.calls, chains: body.chains, body: { file: carrier.file, line: body.line, endLine: body.endLine }, ...(body.throwsOnly ? { throwsOnly: true } : {}) })
    }
    c.refs.push(...carrier.refs)
  }
  return real
}

/** One file's classes (called while the file's tree is open). */
export function readClasses({ path, language, root }: DesignInput): RawClass[] {
  const raw = language === 'python' ? readPyClasses(path, root) : language === 'java' ? readJavaClasses(path, root) : language === 'cpp' ? readCppClasses(path, root) : readJsClasses(path, language, root)
  for (const c of raw) for (const m of c.methods) if (m.throwsOnly === undefined) delete m.throwsOnly
  return raw
}

export type { RawClass }

/** Joins every file's classes into the project's design. */
export function joinDesign(all: RawClass[], files: readonly MapFile[]): Design {
  const raw = mergeElsewhere(all)
  const ids = new Map<RawClass, string>()
  const byName = new Map<string, RawClass[]>()
  for (const c of raw) {
    let id = `${c.file}#${c.name}`
    for (let i = 2; [...ids.values()].includes(id); i++) id = `${c.file}#${c.name}~${i}`
    ids.set(c, id)
    byName.set(c.name, [...(byName.get(c.name) ?? []), c])
  }
  const imported = new Map<string, Set<string>>()
  for (const f of files) imported.set(f.path, new Set(f.imports.map((i) => i.file).filter((x): x is string => !!x)))
  /** the class a name written in `from`'s file stands for */
  const resolve = (from: RawClass, name: string): RawClass | null => {
    const simple = name.replace(/^.*[.:]/, '')
    const cands = byName.get(simple) ?? []
    if (!cands.length) return null
    const same = cands.find((c) => c.file === from.file)
    if (same) return same
    if (cands.length === 1) return cands[0]
    const imp = imported.get(from.file)
    return cands.find((c) => imp?.has(c.file)) ?? null
  }
  // a field only assigned in a subclass (`this.height = w` in Square) is its parent's, not a new one
  const ancestorFields = (c: RawClass, seenBases = new Set<RawClass>()): Set<string> => {
    const out = new Set<string>()
    for (const b of c.bases) {
      const p = resolve(c, b)
      if (!p || p === c || seenBases.has(p)) continue
      seenBases.add(p)
      for (const f of p.fields) if (!p.assigned?.includes(f.name) || !ancestorFields(p, new Set(seenBases)).has(f.name)) out.add(f.name)
      for (const f of ancestorFields(p, seenBases)) out.add(f)
    }
    return out
  }
  const inherited = new Map<RawClass, Set<string>>()
  for (const c of raw) if (c.assigned?.length) inherited.set(c, new Set(c.assigned.filter((f) => ancestorFields(c).has(f))))
  for (const [c, names] of inherited) {
    if (!names.size) continue
    c.fields = c.fields.filter((f) => !names.has(f.name))
    c.refs = c.refs.filter((r) => !(r.kind === 'has' && names.has(r.via)))
  }
  const relations: DesignRelation[] = []
  const seen = new Set<string>()
  const add = (r: DesignRelation) => {
    const key = `${r.from}\u0000${r.to}\u0000${r.kind}`
    if (seen.has(key)) return
    seen.add(key)
    relations.push(r)
  }
  for (const c of raw) {
    const from = ids.get(c)!
    for (const b of c.bases) {
      const to = resolve(c, b)
      if (!to || to === c) continue
      const isIf = to.kind === 'interface'
      const kind: RelationKind = c.kind === 'interface' ? 'extends' : c.promises.includes(b) || (isIf && c.language !== 'typescript' && c.language !== 'tsx' && c.language !== 'javascript') ? 'implements' : 'extends'
      add({ from, to: ids.get(to)!, kind, file: c.file, line: c.line })
    }
  }
  // has before uses, so a pair that has is never also drawn as uses
  for (const k of ['has', 'uses'] as const)
    for (const c of raw) {
      const from = ids.get(c)!
      for (const r of c.refs) {
        if (r.kind !== k) continue
        const to = resolve(c, r.name)
        if (!to || to === c) continue
        const toId = ids.get(to)!
        if (k === 'uses' && seen.has(`${from}\u0000${toId}\u0000has`)) continue
        if (seen.has(`${from}\u0000${toId}\u0000extends`) || seen.has(`${from}\u0000${toId}\u0000implements`)) continue
        add({ from, to: toId, kind: k, via: r.via, ...(r.many ? { many: true } : {}), file: r.file ?? c.file, line: r.line })
      }
    }
  const classes: DesignClass[] = raw.map((c) => {
    const { refs: _refs, assigned: _assigned, ...rest } = c
    return { id: ids.get(c)!, ...rest }
  })
  classes.sort((a, b) => byCode(a.id, b.id))
  const order = { extends: 0, implements: 1, has: 2, uses: 3 }
  relations.sort((a, b) => byCode(a.from, b.from) || order[a.kind] - order[b.kind] || byCode(a.to, b.to))
  return { classes, relations }
}
