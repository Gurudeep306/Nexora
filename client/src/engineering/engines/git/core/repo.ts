/*
  A Git repository in memory: the object store, refs and HEAD, the index
  (the staging area) and the working tree, with commit, branch, checkout,
  merge and rebase following what Git does (Pro Git, chapters 3 and 10, and
  Git's own documentation for each command).

  Every object is stored by its real id (objects.ts), so a commit made here
  with the same files, people, times and message has the id real Git gives it.
*/
// verbatim-output: Git (its default merge messages and conflict labels)
import { objectId, sortEntries, type GitObject, type Mode, type Person, type TreeEntry } from './objects.ts'
import { merge3 } from './merge.ts'

export interface WorkFile {
  content: string
  mode: Mode
}

export type Status = { path: string; staged: 'added' | 'modified' | 'deleted' | null; unstaged: 'modified' | 'deleted' | 'untracked' | null }

export interface RepoEvents {
  object?(id: string, type: string): void
  ref?(ref: string, from: string | null, to: string | null): void
  head?(to: string, detached: boolean): void
}

/** a failure Git would report; `code` names it for a view, `data` gives the facts */
export class GitError extends Error {
  code: string
  data: Record<string, unknown>
  constructor(code: string, data: Record<string, unknown> = {}) {
    super(code)
    this.code = code
    this.data = data
  }
}

export function repository(events: RepoEvents = {}) {
  const objects = new Map<string, GitObject>()
  const refs = new Map<string, string>()
  /** a branch name ("main"), or a commit id when detached */
  let head: { branch: string } | { detached: string } = { branch: 'main' }
  /** the index: path → blob id and mode; an unmerged path keeps its conflict stages */
  let index = new Map<string, { id: string; mode: Mode }>()
  let unmerged = new Map<string, { base: string | null; ours: string | null; theirs: string | null }>()
  let work = new Map<string, WorkFile>()
  /** a merge that stopped on conflicts: the commit being merged in, and its message */
  let merging: { theirs: string; message: string } | null = null
  /** a rebase that stopped on a conflict */
  let rebasing: { onto: string; todo: string[]; current: string; branch: string; committer: Omit<Person, 'time'> & { time: () => number } } | null = null

  function put(o: GitObject): string {
    const id = objectId(o)
    if (!objects.has(id)) {
      objects.set(id, o)
      events.object?.(id, o.type)
    }
    return id
  }
  const get = (id: string) => objects.get(id) ?? (() => {
    throw new GitError('no-such-object', { id })
  })()
  const commitOf = (id: string) => {
    const o = get(id)
    if (o.type !== 'commit') throw new GitError('not-a-commit', { id })
    return o
  }

  // ---------------------------------------------------------------- refs

  const headCommit = (): string | null => ('detached' in head ? head.detached : (refs.get(`refs/heads/${head.branch}`) ?? null))
  function setRef(ref: string, to: string | null) {
    const from = refs.get(ref) ?? null
    if (to === null) refs.delete(ref)
    else refs.set(ref, to)
    events.ref?.(ref, from, to)
  }
  function moveHead(to: string) {
    if ('detached' in head) {
      head = { detached: to }
      events.head?.(to, true)
    } else setRef(`refs/heads/${head.branch}`, to)
  }
  /** a branch name, a full or abbreviated commit id, or HEAD */
  function resolve(name: string): string {
    if (name === 'HEAD') return headCommit() ?? (() => {
      throw new GitError('no-commits-yet')
    })()
    const r = refs.get(`refs/heads/${name}`)
    if (r) return r
    const matches = [...objects.keys()].filter((id) => id.startsWith(name) && objects.get(id)!.type === 'commit')
    if (name.length >= 4 && matches.length === 1) return matches[0]
    throw new GitError('unknown-revision', { name })
  }

  // ---------------------------------------------------------------- trees

  /** the files of a tree, path → blob id and mode */
  function flatten(treeId: string, prefix = '', out = new Map<string, { id: string; mode: Mode }>()) {
    const t = get(treeId)
    if (t.type !== 'tree') throw new GitError('not-a-tree', { id: treeId })
    for (const e of t.entries) {
      if (e.mode === '40000') flatten(e.id, `${prefix}${e.name}/`, out)
      else out.set(`${prefix}${e.name}`, { id: e.id, mode: e.mode })
    }
    return out
  }

  /** a tree (and its subtrees) from path → blob id */
  function buildTree(files: Map<string, { id: string; mode: Mode }>): string {
    const dirs = new Map<string, Map<string, { id: string; mode: Mode }>>()
    const entries: TreeEntry[] = []
    for (const [path, f] of files) {
      const slash = path.indexOf('/')
      if (slash < 0) entries.push({ mode: f.mode, name: path, id: f.id })
      else {
        const dir = path.slice(0, slash)
        if (!dirs.has(dir)) dirs.set(dir, new Map())
        dirs.get(dir)!.set(path.slice(slash + 1), f)
      }
    }
    for (const [dir, sub] of dirs) entries.push({ mode: '40000', name: dir, id: buildTree(sub) })
    return put({ type: 'tree', entries: sortEntries(entries) })
  }

  const blobText = (id: string) => {
    const o = get(id)
    if (o.type !== 'blob') throw new GitError('not-a-blob', { id })
    return o.content
  }

  // ---------------------------------------------------------------- the working tree and the index

  function write(path: string, content: string, mode: Mode = '100644') {
    if (!path || path.startsWith('/') || path.split('/').some((p) => p === '' || p === '.' || p === '..')) throw new GitError('bad-path', { path })
    work.set(path, { content, mode })
  }
  function remove(path: string) {
    work.delete(path)
  }

  /** git add: the working tree's version of these paths (or of everything, with ".") goes into the index */
  function add(paths: string[]) {
    const all = paths.includes('.')
    const targets = all ? new Set([...work.keys(), ...index.keys(), ...unmerged.keys()]) : new Set(paths)
    for (const p of targets) {
      const f = work.get(p)
      if (!f) {
        if (!index.has(p) && !unmerged.has(p) && !all) throw new GitError('pathspec-no-match', { path: p })
        index.delete(p)
      } else index.set(p, { id: put({ type: 'blob', content: f.content }), mode: f.mode })
      unmerged.delete(p)
    }
  }

  function status(): Status[] {
    const headFiles = headCommit() ? flatten(commitOf(headCommit()!).tree) : new Map<string, { id: string; mode: Mode }>()
    const paths = new Set([...headFiles.keys(), ...index.keys(), ...work.keys(), ...unmerged.keys()])
    const out: Status[] = []
    for (const p of [...paths].sort()) {
      const h = headFiles.get(p)
      const i = index.get(p)
      const w = work.get(p)
      const staged = !h && i ? 'added' : h && !i ? 'deleted' : h && i && (h.id !== i.id || h.mode !== i.mode) ? 'modified' : null
      const wid = w ? objectId({ type: 'blob', content: w.content }) : null
      const unstaged = !i && w ? 'untracked' : i && !w ? 'deleted' : i && w && (wid !== i.id || w.mode !== i.mode) ? 'modified' : null
      if (staged || unstaged || unmerged.has(p)) out.push({ path: p, staged, unstaged: unmerged.has(p) ? 'modified' : unstaged })
    }
    return out
  }
  const clean = () => status().filter((s) => s.unstaged !== 'untracked').length === 0

  // ---------------------------------------------------------------- commit

  function commit(message: string, author: Person, committer: Person = author): string {
    if (unmerged.size) throw new GitError('unmerged-paths', { paths: [...unmerged.keys()].sort() })
    const parent = headCommit()
    const tree = buildTree(index)
    if (parent && !merging && commitOf(parent).tree === tree) throw new GitError('nothing-to-commit')
    const parents = parent ? [parent, ...(merging ? [merging.theirs] : [])] : []
    const id = put({ type: 'commit', tree, parents, author, committer, message: message.endsWith('\n') ? message : message + '\n' })
    moveHead(id)
    merging = null
    return id
  }

  // ---------------------------------------------------------------- branch and checkout

  function branch(name: string, at?: string) {
    if (!/^[A-Za-z0-9._/-]+$/.test(name) || name.startsWith('-') || name.endsWith('/') || name.includes('..')) throw new GitError('bad-branch-name', { name })
    if (refs.has(`refs/heads/${name}`)) throw new GitError('branch-exists', { name })
    setRef(`refs/heads/${name}`, at ? resolve(at) : resolve('HEAD'))
  }

  /** replace the index and the working tree with a commit's files */
  function load(commitId: string | null) {
    const files = commitId ? flatten(commitOf(commitId).tree) : new Map<string, { id: string; mode: Mode }>()
    index = new Map(files)
    unmerged = new Map()
    const untracked = new Map([...work].filter(([p]) => !index.has(p) && !headFilesHas(p)))
    work = new Map([...files].map(([p, f]) => [p, { content: blobText(f.id), mode: f.mode }]))
    // untracked files stay where they are, as Git leaves them
    for (const [p, f] of untracked) if (!work.has(p)) work.set(p, f)
  }
  function headFilesHas(p: string) {
    const h = headCommit()
    return h ? flatten(commitOf(h).tree).has(p) : false
  }

  /**
    git checkout (or switch): a branch moves HEAD to it; a commit id detaches
    HEAD. The model refuses while there are uncommitted changes to tracked
    files (Git refuses only when one would be overwritten; README).
  */
  function checkout(target: string, create = false) {
    if (merging || rebasing) throw new GitError('operation-in-progress')
    if (!clean()) throw new GitError('uncommitted-changes', { paths: status().filter((s) => s.unstaged !== 'untracked').map((s) => s.path) })
    if (create) branch(target)
    if (refs.has(`refs/heads/${target}`)) {
      const to = refs.get(`refs/heads/${target}`)!
      load(to)
      head = { branch: target }
      events.head?.(target, false)
      return
    }
    const id = resolve(target)
    load(id)
    head = { detached: id }
    events.head?.(id, true)
  }

  // ---------------------------------------------------------------- history

  const parentsOf = (id: string) => commitOf(id).parents
  function ancestors(id: string): Set<string> {
    const seen = new Set<string>()
    const stack = [id]
    while (stack.length) {
      const x = stack.pop()!
      if (seen.has(x)) continue
      seen.add(x)
      stack.push(...parentsOf(x))
    }
    return seen
  }
  /** the best common ancestors: common ancestors that are not ancestors of another common ancestor */
  function mergeBases(a: string, b: string): string[] {
    const A = ancestors(a)
    const common = [...ancestors(b)].filter((x) => A.has(x))
    return common.filter((c) => !common.some((d) => d !== c && ancestors(d).has(c))).sort()
  }

  function log(from = 'HEAD'): string[] {
    const out: string[] = []
    let x: string | undefined = resolve(from)
    while (x) {
      out.push(x)
      x = parentsOf(x)[0]
    }
    return out
  }

  // ---------------------------------------------------------------- merge

  interface TreeMergeResult {
    files: Map<string, { id: string; mode: Mode }>
    conflicts: { path: string; kind: 'content' | 'modify/delete' | 'add/add'; base: string | null; ours: string | null; theirs: string | null; text: string | null }[]
  }

  /** a three-way merge of whole trees, file by file (no rename detection; README) */
  function mergeTrees(base: string | null, ours: string, theirs: string, oursLabel: string, theirsLabel: string): TreeMergeResult {
    const B = base ? flatten(base) : new Map<string, { id: string; mode: Mode }>()
    const O = flatten(ours)
    const T = flatten(theirs)
    const files = new Map<string, { id: string; mode: Mode }>()
    const conflicts: TreeMergeResult['conflicts'] = []
    const same = (x?: { id: string; mode: Mode }, y?: { id: string; mode: Mode }) => (!x && !y) || (!!x && !!y && x.id === y.id && x.mode === y.mode)
    for (const p of [...new Set([...B.keys(), ...O.keys(), ...T.keys()])].sort()) {
      const b = B.get(p)
      const o = O.get(p)
      const t = T.get(p)
      if (same(o, t)) {
        if (o) files.set(p, o)
      } else if (same(b, o)) {
        if (t) files.set(p, t)
      } else if (same(b, t)) {
        if (o) files.set(p, o)
      } else if (o && t) {
        // both changed (or both added): merge the text
        const r = merge3(b ? blobText(b.id) : '', blobText(o.id), blobText(t.id), oursLabel, theirsLabel)
        const mode = b && o.mode === b.mode ? t.mode : o.mode
        const id = put({ type: 'blob', content: r.text })
        if (r.conflicts) conflicts.push({ path: p, kind: b ? 'content' : 'add/add', base: b?.id ?? null, ours: o.id, theirs: t.id, text: r.text })
        else files.set(p, { id, mode })
      } else {
        // changed on one side, deleted on the other: the changed version stays in the working tree
        conflicts.push({ path: p, kind: 'modify/delete', base: b?.id ?? null, ours: o?.id ?? null, theirs: t?.id ?? null, text: blobText((o ?? t)!.id) })
      }
    }
    return { files, conflicts }
  }

  /** apply a tree merge's result: clean files staged, conflicts left in the working tree and unmerged in the index */
  function applyMerge(r: TreeMergeResult, oursTree: string) {
    const ours = flatten(oursTree)
    index = new Map(r.files)
    unmerged = new Map()
    const untracked = new Map([...work].filter(([p]) => !ours.has(p)))
    work = new Map([...r.files].map(([p, f]) => [p, { content: blobText(f.id), mode: f.mode }]))
    for (const c of r.conflicts) {
      unmerged.set(c.path, { base: c.base, ours: c.ours, theirs: c.theirs })
      if (c.text !== null) work.set(c.path, { content: c.text, mode: (ours.get(c.path) ?? { mode: '100644' as Mode }).mode })
    }
    for (const [p, f] of untracked) if (!work.has(p)) work.set(p, f)
  }

  /**
    git merge <branch>: up to date, a fast-forward, or a merge commit with
    Git's default message. On conflicts it stops; resolve, add, and commit()
    makes the merge commit.
  */
  function merge(name: string, author: Person, committer: Person = author): { kind: 'upToDate' | 'fastForward' | 'merge' | 'conflict'; id: string | null; base: string | null; conflicts: { path: string; kind: string }[] } {
    if (merging || rebasing) throw new GitError('operation-in-progress')
    if (!clean()) throw new GitError('uncommitted-changes', { paths: status().map((s) => s.path) })
    const ours = resolve('HEAD')
    const theirs = resolve(name)
    if (ancestors(ours).has(theirs)) return { kind: 'upToDate', id: null, base: theirs, conflicts: [] }
    if (ancestors(theirs).has(ours)) {
      load(theirs)
      moveHead(theirs)
      return { kind: 'fastForward', id: theirs, base: ours, conflicts: [] }
    }
    const bases = mergeBases(ours, theirs)
    // several best common ancestors: merge them first into one virtual base, as Git's recursive and ort strategies do
    let base: string | null = bases[0] ?? null
    for (const other of bases.slice(1)) {
      const v = mergeTrees(null, commitOf(base!).tree, commitOf(other).tree, 'Temporary merge branch 1', 'Temporary merge branch 2')
      base = put({ type: 'commit', tree: buildTree(new Map([...v.files, ...v.conflicts.filter((c) => c.text !== null).map((c) => [c.path, { id: put({ type: 'blob', content: c.text! }), mode: '100644' as Mode }] as const)])), parents: [base!, other], author, committer, message: 'merged common ancestors\n' })
    }
    const r = mergeTrees(base ? commitOf(base).tree : null, commitOf(ours).tree, commitOf(theirs).tree, 'HEAD', name)
    const onBranch = 'branch' in head ? head.branch : null
    // Git's default message: "into <branch>" is left out for main and master (merge.suppressDest)
    const message = `Merge branch '${name}'${onBranch && onBranch !== 'main' && onBranch !== 'master' ? ` into ${onBranch}` : ''}\n`
    applyMerge(r, commitOf(ours).tree)
    // on conflicts Git prepares the message with a list of them (MERGE_MSG); committing without editing keeps it
    merging = { theirs, message: r.conflicts.length ? `${message}\n# Conflicts:\n${r.conflicts.map((c) => `#\t${c.path}\n`).join('')}` : message }
    if (r.conflicts.length) return { kind: 'conflict', id: null, base, conflicts: r.conflicts.map((c) => ({ path: c.path, kind: c.kind })) }
    const id = commit(message, author, committer)
    return { kind: 'merge', id, base, conflicts: [] }
  }

  function mergeAbort() {
    if (!merging) throw new GitError('no-merge-in-progress')
    merging = null
    load(resolve('HEAD'))
  }

  // ---------------------------------------------------------------- rebase

  /**
    git rebase <upstream>: the commits on this branch that upstream lacks are
    replayed on top of it, one by one, each a three-way merge with its parent
    as the base; authors are kept, the committer and time are new. A commit
    whose change is already there is dropped. On a conflict it stops;
    resolve, add, and rebaseContinue().
  */
  function rebase(upstream: string, committer: Omit<Person, 'time'> & { time: () => number }): { done: boolean; picked: string[]; conflict: { commit: string; paths: string[] } | null } {
    if (merging || rebasing) throw new GitError('operation-in-progress')
    if (!('branch' in head)) throw new GitError('detached-head')
    if (!clean()) throw new GitError('uncommitted-changes', { paths: status().map((s) => s.path) })
    const onto = resolve(upstream)
    const mine = resolve('HEAD')
    const theirs = ancestors(onto)
    // commits reachable from HEAD and not from upstream, oldest first, merges left out
    const todo = [...ancestors(mine)].filter((c) => !theirs.has(c) && parentsOf(c).length === 1)
    const order = log('HEAD').filter((c) => todo.includes(c)).reverse()
    rebasing = { onto, todo: order, current: onto, branch: head.branch, committer }
    // the rebase works on a detached HEAD, then moves the branch at the end
    load(onto)
    head = { detached: onto }
    return proceed()
  }

  function proceed(): { done: boolean; picked: string[]; conflict: { commit: string; paths: string[] } | null } {
    const rb = rebasing!
    const picked: string[] = []
    while (rb.todo.length) {
      const c = rb.todo[0]
      const co = commitOf(c)
      const parentTree = commitOf(co.parents[0]).tree
      const subject = co.message.split('\n')[0]
      const r = mergeTrees(parentTree, commitOf(rb.current).tree, co.tree, 'HEAD', `${c.slice(0, 7)} (${subject})`)
      applyMerge(r, commitOf(rb.current).tree)
      if (r.conflicts.length) return { done: false, picked, conflict: { commit: c, paths: r.conflicts.map((x) => x.path) } }
      rb.todo.shift()
      const tree = buildTree(index)
      if (tree === commitOf(rb.current).tree) continue
      const id = put({ type: 'commit', tree, parents: [rb.current], author: co.author, committer: { name: rb.committer.name, email: rb.committer.email, zone: rb.committer.zone, time: rb.committer.time() }, message: co.message })
      rb.current = id
      head = { detached: id }
      picked.push(id)
    }
    head = { branch: rb.branch }
    setRef(`refs/heads/${rb.branch}`, rb.current)
    events.head?.(rb.branch, false)
    rebasing = null
    return { done: true, picked, conflict: null }
  }

  function rebaseContinue() {
    const rb = rebasing ?? (() => {
      throw new GitError('no-rebase-in-progress')
    })()
    if (unmerged.size) throw new GitError('unmerged-paths', { paths: [...unmerged.keys()].sort() })
    const c = rb.todo.shift()!
    const co = commitOf(c)
    const tree = buildTree(index)
    if (tree !== commitOf(rb.current).tree) {
      rb.current = put({ type: 'commit', tree, parents: [rb.current], author: co.author, committer: { name: rb.committer.name, email: rb.committer.email, zone: rb.committer.zone, time: rb.committer.time() }, message: co.message })
      head = { detached: rb.current }
    }
    return proceed()
  }

  function rebaseAbort() {
    const rb = rebasing ?? (() => {
      throw new GitError('no-rebase-in-progress')
    })()
    rebasing = null
    head = { branch: rb.branch }
    load(resolve('HEAD'))
    events.head?.(rb.branch, false)
  }

  return {
    write,
    remove,
    add,
    status,
    commit,
    branch,
    checkout,
    merge,
    mergeAbort,
    rebase,
    rebaseContinue,
    rebaseAbort,
    resolve,
    log,
    mergeBases,
    flatten,
    blobText,
    head: () => ({ ...head }),
    headCommit,
    refs: () => new Map(refs),
    object: (id: string) => get(id),
    objects: () => new Map(objects),
    files: () => new Map([...work].map(([p, f]) => [p, f.content])),
    unmerged: () => [...unmerged.keys()].sort(),
    /** the message Git prepared for the merge commit while a merge is open */
    mergeMessage: () => merging?.message ?? null,
    state: () => (merging ? 'merging' : rebasing ? 'rebasing' : 'clean'),
  }
}

export type Repository = ReturnType<typeof repository>
