/*
 * The Nexus tree: all of computer science as one tree (field → subject →
 * chapter → topic), drawn with plain HTML boxes and SVG branches. Each field
 * is a column; branches unfold with animation; the pathway from the top to
 * where you are is drawn in the accent; goal routes number the subjects;
 * links between subjects and topics are drawn only when asked.
 *
 * It is imperative on purpose: hundreds of boxes move together every frame
 * while a branch opens, which React state would re-render far too often.
 * NexusTree.tsx mounts it and feeds it the merged web.
 */
import type { WebCluster, WebNode, WebRoute, WebStream } from '../types'

export interface TreeData {
  clusters: WebCluster[]
  streams: WebStream[]
  routes: WebRoute[]
  /** concept keys "subject:id" */
  due: Set<string>
  next: string | null
  here: string | null
  goal: string | null
  /** goal plan: concept keys in learning order */
  planOrder: string[] | null
}
export interface TreeCallbacks {
  openTopic: (key: string) => void
  openSubject: (id: string) => void
  setGoal: (id: string | null) => void
}
export interface TreeHandle {
  update: (d: TreeData) => void
  /** 'next' (where am I), 'fit', 'stream:<id>' (show a field) */
  command: (c: string) => void
  destroy: () => void
}

type Kind = 'root' | 'field' | 'sub' | 'chap' | 'top'
interface TNode {
  id: string
  kind: Kind
  name: string
  parent: string | null
  kids: string[]
  depth: number
  col: string
  c?: WebCluster
  z?: number
  n?: WebNode
  key?: string
}
interface Box {
  x: number
  y: number
  w: number
  h: number
}
interface Live extends Box {
  el: HTMLDivElement
  fx: number
  fy: number
  tx: number
  ty: number
  op: number
  fop: number
  top: number
  gone: boolean
  html?: string
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)
const H: Record<Kind, number> = { root: 64, field: 62, sub: 66, chap: 50, top: 36 }
const COLW = 292
const CGAP = 60
const BUS = 112
const KMIN = 0.3
const KMAX = 2.2
const STORE = 'nexus:tree:v1'

function readStore(): { open?: string[]; view?: 'tree' | 'list' } {
  try {
    return JSON.parse(localStorage.getItem(STORE) || '{}')
  } catch {
    return {}
  }
}
function writeStore(v: { open: string[]; view: 'tree' | 'list' }) {
  try {
    localStorage.setItem(STORE, JSON.stringify(v))
  } catch {
    /* storage blocked: the tree forgets on reload */
  }
}

const ICON = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  here: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>',
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12l4 4L19 6"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 15l5-5 5 5"/></svg>',
  fit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
}

export function mountNexusTree(host: HTMLElement, first: TreeData, cb: TreeCallbacks): TreeHandle {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  const saved = readStore()
  let D = first
  let N: Record<string, TNode> = {}
  let byKey = new Map<string, string>()
  let opensOf = new Map<string, string[]>()
  let subIns = new Map<string, string[]>()
  let subOuts = new Map<string, string[]>()
  let open = new Set<string>(saved.open ?? [])
  let view: 'tree' | 'list' = saved.view ?? (host.clientWidth < 640 ? 'list' : 'tree')
  let rootId = 'cs'
  let sel: string | null = null
  let hov: string | null = null
  let linksFor: string | null = null
  let filter: 'all' | 'todo' | 'due' = 'all'
  let HERE: string[] = []
  let NEXT = new Set<string>()
  let TODAY: [string, string][] = []
  let ORDER: Record<string, number> = {}
  let memo = new Map<string, { total: number; m: number; d: number; f: number }>()
  let P: Record<string, Box> = {}
  let COLS: string[] = []
  let BOX = { w: 0, h: 0 }
  const EL = new Map<string, Live>()
  const V = { x: 24, y: 24, k: 1 }
  let anim: { t0: number; ms: number } | null = null
  let cam: { a: typeof V; b: typeof V; t0: number; ms: number } | null = null
  let raf = 0
  let focusId: string | null = null
  let disposed = false

  host.classList.add('nxt')
  host.innerHTML = `
  <div class="nxt-bar">
    <div class="nxt-search">${ICON.search}<input placeholder="Search subjects, chapters and topics" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="nxt-res" aria-label="Search subjects, chapters and topics"><kbd>/</kbd><div class="nxt-res" id="nxt-res" role="listbox" hidden></div></div>
    <select class="nxt-sel" data-goal aria-label="Goal"></select>
    <select class="nxt-sel" data-filter aria-label="Show"><option value="all">Show: everything</option><option value="todo">Show: not finished</option><option value="due">Show: due for review</option></select>
    <div class="nxt-seg" role="group" aria-label="Layout"><button type="button" data-v="tree">Tree</button><button type="button" data-v="list">List</button></div>
    <span class="nxt-sp"></span>
    <button type="button" class="nxt-tb" data-here aria-label="Where am I">${ICON.here}<span>Where am I</span></button>
    <button type="button" class="nxt-tb" data-today aria-label="Today's 3">${ICON.today}<span>Today's 3</span></button>
    <button type="button" class="nxt-tb" data-collapse aria-label="Close all">${ICON.close}<span>Close all</span></button>
  </div>
  <div class="nxt-path" hidden></div>
  <div class="nxt-board" tabindex="-1">
    <div class="nxt-world"><svg class="nxt-lines" aria-hidden="true"><g data-bands></g><g data-edges></g><g data-links></g><circle r="4.5" class="nxt-dot" visibility="hidden"></circle></svg><div class="nxt-nodes" role="tree" aria-label="The tree of computer science"></div></div>
    <nav class="nxt-crumbs" aria-label="Where you are in the tree"></nav>
    <div class="nxt-zoom"><button type="button" data-zo aria-label="Zoom out">−</button><span data-zl>100%</span><button type="button" data-zi aria-label="Zoom in">+</button><button type="button" data-fit aria-label="Fit to screen" title="Fit to screen">${ICON.fit}</button></div>
    <canvas class="nxt-mini" aria-hidden="true"></canvas>
    <div class="nxt-toast" role="status" aria-live="polite"></div>
    <aside class="nxt-panel" hidden aria-label="Details"></aside>
  </div>`
  const q = <T extends Element>(s: string) => host.querySelector(s) as T
  const board = q<HTMLDivElement>('.nxt-board')
  const world = q<HTMLDivElement>('.nxt-world')
  const nodesEl = q<HTMLDivElement>('.nxt-nodes')
  const panelEl = q<HTMLElement>('.nxt-panel')
  const mini = q<HTMLCanvasElement>('.nxt-mini')
  const input = q<HTMLInputElement>('.nxt-search input')
  const res = q<HTMLDivElement>('.nxt-res')

  /* ── model ── */
  const anc = (id: string) => {
    const a: string[] = []
    for (let p = N[id]?.parent; p; p = N[p].parent) a.unshift(p)
    return a
  }
  const learned = (n: WebNode) => n.s === 2
  const isDueKey = (k?: string) => !!k && D.due.has(k)
  function build() {
    N = {}
    byKey = new Map()
    opensOf = new Map()
    subIns = new Map()
    subOuts = new Map()
    const add = (t: TNode) => {
      N[t.id] = t
      if (t.parent) N[t.parent].kids.push(t.id)
    }
    add({ id: 'cs', kind: 'root', name: 'Computer science', parent: null, kids: [], depth: 0, col: '' })
    const streams = [...D.streams].sort((a, b) => a.order - b.order)
    const known = new Set(streams.map((s) => s.id))
    const lanes = [...streams, ...(D.clusters.some((c) => !known.has(c.stream)) ? [{ id: '_other', name: 'More subjects', hue: '#888888', order: 999 }] : [])]
    for (const st of lanes) {
      const subs = D.clusters.filter((c) => (known.has(c.stream) ? c.stream === st.id : st.id === '_other')).sort((a, b) => a.order - b.order)
      if (!subs.length) continue
      const fid = 'f:' + st.id
      add({ id: fid, kind: 'field', name: st.name, parent: 'cs', kids: [], depth: 1, col: st.hue })
      for (const c of subs) {
        const sid = 's:' + c.id
        add({ id: sid, kind: 'sub', name: c.name, parent: fid, kids: [], depth: 2, col: st.hue, c })
        const zones = [...new Set(c.nodes.map((n) => n.z))].sort((a, b) => a - b)
        for (const z of zones) {
          const cid = `c:${c.id}:${z}`
          add({ id: cid, kind: 'chap', name: c.zones.find((x) => x.level === z)?.name || `Part ${z}`, parent: sid, kids: [], depth: 3, col: st.hue, c, z })
          for (const n of c.nodes.filter((x) => x.z === z)) {
            const key = `${c.id}:${n.id}`
            const tid = 't:' + key
            add({ id: tid, kind: 'top', name: n.n, parent: cid, kids: [], depth: 4, col: st.hue, c, z, n, key })
            byKey.set(key, tid)
          }
        }
      }
    }
    // what each topic opens, and the links between subjects
    for (const c of D.clusters)
      for (const n of c.nodes) {
        const me = `${c.id}:${n.id}`
        const pre = [...n.req.map((r) => `${c.id}:${r}`), ...(n.cx ?? [])]
        for (const p of pre) {
          if (!opensOf.has(p)) opensOf.set(p, [])
          opensOf.get(p)!.push(me)
          const ps = p.split(':')[0]
          if (ps !== c.id) {
            if (!subIns.has(c.id)) subIns.set(c.id, [])
            if (!subOuts.has(ps)) subOuts.set(ps, [])
            if (!subIns.get(c.id)!.includes(ps)) subIns.get(c.id)!.push(ps)
            if (!subOuts.get(ps)!.includes(c.id)) subOuts.get(ps)!.push(c.id)
          }
        }
      }
    for (const id of [...open]) if (!N[id]) open.delete(id)
    if (rootId !== 'cs' && !N[rootId]) rootId = 'cs'
    if (sel && !N[sel]) sel = null
  }
  const topicsUnder = (id: string): TNode[] => (N[id].kind === 'top' ? [N[id]] : N[id].kids.flatMap(topicsUnder))
  function stat(id: string) {
    const hit = memo.get(id)
    if (hit) return hit
    const ts = topicsUnder(id)
    const m = ts.filter((t) => learned(t.n!)).length
    const d = ts.filter((t) => isDueKey(t.key)).length
    const r = { total: ts.length, m, d, f: ts.length ? m / ts.length : 0 }
    memo.set(id, r)
    return r
  }
  const goalSubs = () => {
    const r = D.routes.find((x) => x.id === D.goal)
    return r ? new Set(r.subjects) : null
  }
  function visible(id: string): boolean {
    const n = N[id]
    if (n.kind === 'top') return filter === 'all' || (filter === 'todo' ? !learned(n.n!) : isDueKey(n.key))
    const gs = goalSubs()
    if (gs && n.kind === 'sub') {
      // the goal's subjects and everything they need first
      if (!(ORDER[n.c!.id] || gs.has(n.c!.id))) return false
    }
    if (gs && n.kind === 'field' && !n.kids.some((k) => visible(k))) return false
    if (filter !== 'all' && n.kind !== 'root') {
      const st = stat(id)
      return filter === 'todo' ? st.m < st.total : st.d > 0
    }
    return true
  }
  const visKids = (id: string) => (open.has(id) ? N[id].kids.filter(visible) : [])
  function refresh() {
    memo = new Map()
    const target = (D.here && byKey.get(D.here)) || (D.next && byKey.get(D.next)) || null
    HERE = target ? [...anc(target), target] : []
    NEXT = new Set([D.next && byKey.get(D.next)].filter(Boolean) as string[])
    TODAY = []
    const openNodes: [string, number][] = []
    for (const c of D.clusters) for (const n of c.nodes) if (n.s === 1) openNodes.push([`${c.id}:${n.id}`, n.p])
    openNodes.sort((a, b) => b[1] - a[1])
    const learnKeys = (D.planOrder ? D.planOrder.filter((k) => openNodes.some((o) => o[0] === k)) : openNodes.map((o) => o[0])).slice(0, 2)
    for (const k of learnKeys) if (byKey.has(k)) TODAY.push(['learn', byKey.get(k)!])
    const dueKey = [...D.due].find((k) => byKey.has(k))
    if (dueKey) TODAY.push(['review', byKey.get(dueKey)!])
    ORDER = {}
    if (D.planOrder) {
      let i = 0
      for (const k of D.planOrder) {
        const sid = k.split(':')[0]
        if (!ORDER[sid]) ORDER[sid] = ++i
      }
    }
  }

  /* ── layout ── */
  function layout() {
    P = {}
    COLS = []
    const base = N[rootId].depth
    if (view === 'tree' && rootId === 'cs') {
      const fields = visKids('cs')
      const tw = Math.max(1, fields.length) * (COLW + CGAP) - CGAP
      // the root sits over the first column; the trunk runs right from it
      P.cs = { x: 0, y: 0, w: Math.min(COLW, tw), h: H.root }
      fields.forEach((f, i) => {
        const x = i * (COLW + CGAP)
        let y = BUS + 40
        P[f] = { x, y, w: COLW, h: H.field }
        y += H.field + 18
        const place = (id: string, d: number) =>
          visKids(id).forEach((k, j) => {
            const kn = N[k]
            const ind = d * 20
            if (kn.kind === 'sub' && j) y += 14
            P[k] = { x: x + 6 + ind, y, w: COLW - 10 - ind, h: H[kn.kind] }
            y += H[kn.kind] + (kn.kind === 'top' ? 7 : 9)
            place(k, d + 1)
          })
        place(f, 1)
        COLS.push(f)
      })
    } else {
      const avail = view === 'tree' ? 560 : Math.max(260, Math.min(640, board.clientWidth - 36))
      let y = 0
      const place = (id: string) => {
        const n = N[id]
        const d = n.depth - base
        P[id] = { x: d * 22, y, w: avail - d * 22, h: H[n.kind] }
        y += H[n.kind] + (n.kind === 'sub' ? 12 : 7)
        visKids(id).forEach(place)
      }
      place(rootId)
    }
    const ps = Object.values(P)
    BOX = { w: Math.max(...ps.map((p) => p.x + p.w)), h: Math.max(...ps.map((p) => p.y + p.h)) }
  }

  /* ── boxes ── */
  function nodeHTML(id: string): { cls: string; html: string } {
    const n = N[id]
    const st = stat(id)
    if (n.kind === 'top') {
      const t = n.n!
      const s = isDueKey(n.key) ? 'f' : learned(t) ? 'm' : NEXT.has(id) ? 'n' : t.s === 1 ? 'o' : 'x'
      const ti = TODAY.findIndex((x) => x[1] === id)
      const mk =
        HERE[HERE.length - 1] === id
          ? '<span class="mk here">You are here</span>'
          : NEXT.has(id)
            ? '<span class="mk next">Next</span>'
            : ti >= 0
              ? `<span class="mk ${TODAY[ti][0] === 'review' ? 'due' : 'next'}">Today ${ti + 1}</span>`
              : isDueKey(n.key)
                ? '<span class="mk due">Review</span>'
                : t.p > 0 && t.s !== 2
                  ? `<span class="pc">${t.p}%</span>`
                  : ''
      return { cls: `k-top s-${s}`, html: `<span class="st"></span><span class="tx"><span class="nm">${esc(n.name)}</span></span>${mk}` }
    }
    const kids = n.kids.filter(visible).length
    const tg = kids ? `<span class="tg" data-tg aria-hidden="true">${open.has(id) ? '−' : kids}</span>` : ''
    const pct = Math.round(st.f * 100)
    const num = n.kind === 'sub' && ORDER[n.c!.id] ? `<span class="num${st.f >= 1 ? ' d' : ''}">${ORDER[n.c!.id]}</span>` : ''
    let meta = `${st.m}/${st.total} topics`
    if (n.kind === 'root') meta = `${N.cs.kids.length} fields · ${D.clusters.length} subjects · ${st.m}/${st.total} topics`
    if (n.kind === 'field') meta = `${n.kids.length} subjects · ${st.m}/${st.total} topics`
    if (n.kind === 'sub') {
      const ins = subIns.get(n.c!.id)?.length ?? 0
      meta = `${n.kids.length} chapters · ${st.m}/${st.total}${ins ? ` · needs ${ins}` : ''}`
    }
    if (st.d) meta += ` · ${st.d} to review`
    const now = n.kind === 'sub' && HERE.includes(id) ? '<span class="mk here">Now</span>' : ''
    const chip = n.kind === 'field' ? '<span class="ch"></span>' : ''
    return {
      cls: `k-${n.kind}${st.total && st.f >= 1 ? ' done' : ''}`,
      html: `${num}${chip}<span class="tx"><span class="nm">${esc(n.name)}</span><span class="mt">${meta}</span></span>${now}<span class="pc">${pct}%</span><span class="pb"><i style="width:${pct}%"></i></span>${tg}`,
    }
  }
  function paint(id: string) {
    const e = EL.get(id)!
    const n = N[id]
    const { cls, html } = nodeHTML(id)
    const c = `nd ${cls}${sel === id ? ' on' : ''}${HERE[HERE.length - 1] === id ? ' here' : ''}${HERE.includes(id) && n.kind !== 'top' ? ' path' : ''}${hov && (hov === id || anc(hov).includes(id)) ? ' lit' : ''}`
    if (e.el.className !== c) e.el.className = c
    if (e.html !== html) {
      e.el.innerHTML = html
      e.html = html
    }
    // Fields are told apart by name and place, not by colour (calm look).
    e.el.style.setProperty('--fc', 'var(--nxt-soft)')
    e.el.setAttribute('aria-level', String(n.depth + 1))
    e.el.setAttribute('aria-selected', String(sel === id))
    if (n.kind !== 'top' && n.kids.length) e.el.setAttribute('aria-expanded', String(open.has(id)))
    else e.el.removeAttribute('aria-expanded')
    // No aria-label: the node's visible text (name, counts, percent) is its name.
  }
  function render(instant = false) {
    refresh()
    layout()
    const want = new Set(Object.keys(P))
    for (const id of want) {
      let e = EL.get(id)
      if (!e) {
        const el = document.createElement('div')
        el.dataset.id = id
        el.setAttribute('role', 'treeitem')
        el.tabIndex = -1
        nodesEl.appendChild(el)
        const from = anc(id)
          .reverse()
          .map((a) => EL.get(a))
          .find((x) => x && !x.gone)
        const p = P[id]
        e = { el, x: from ? from.x : p.x, y: from ? from.y : p.y, w: p.w, h: p.h, fx: 0, fy: 0, tx: 0, ty: 0, op: 0, fop: 0, top: 1, gone: false }
        EL.set(id, e)
      }
      const p = P[id]
      Object.assign(e, { gone: false, w: p.w, h: p.h, fx: e.x, fy: e.y, fop: e.op, tx: p.x, ty: p.y, top: 1 })
      e.el.style.width = `${p.w}px`
      e.el.style.height = `${p.h}px`
      paint(id)
    }
    EL.forEach((e, id) => {
      if (want.has(id)) return
      const to = anc(id)
        .reverse()
        .find((a) => want.has(a))
      Object.assign(e, { gone: true, fx: e.x, fy: e.y, fop: e.op, tx: to ? P[to].x : e.x, ty: to ? P[to].y : e.y, top: 0 })
    })
    if (!focusId || !want.has(focusId)) focusId = sel && want.has(sel) ? sel : rootId
    EL.forEach((e, id) => {
      e.el.tabIndex = id === focusId ? 0 : -1
    })
    anim = { t0: performance.now(), ms: reduce || instant ? 0 : 360 }
    crumbs()
    pathStrip()
    if (sel && !panelEl.hidden) panel()
    kick()
  }
  const kick = () => {
    if (!raf && !disposed) raf = requestAnimationFrame(frame)
  }
  function frame(now: number) {
    raf = 0
    let busy = false
    if (anim) {
      const p = anim.ms ? Math.min(1, (now - anim.t0) / anim.ms) : 1
      const e = 1 - Math.pow(1 - p, 3)
      EL.forEach((o) => {
        o.x = o.fx + (o.tx - o.fx) * e
        o.y = o.fy + (o.ty - o.fy) * e
        o.op = o.fop + (o.top - o.fop) * e
      })
      if (p >= 1) {
        EL.forEach((o, id) => {
          if (o.gone) {
            o.el.remove()
            EL.delete(id)
          }
        })
        anim = null
      } else busy = true
      EL.forEach((o) => {
        o.el.style.transform = `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px)`
        o.el.style.opacity = o.op.toFixed(3)
        o.el.style.pointerEvents = o.gone ? 'none' : ''
      })
      edges()
      links()
    }
    if (cam) {
      const p = Math.min(1, (now - cam.t0) / cam.ms)
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
      V.x = cam.a.x + (cam.b.x - cam.a.x) * e
      V.y = cam.a.y + (cam.b.y - cam.a.y) * e
      V.k = cam.a.k + (cam.b.k - cam.a.k) * e
      if (p >= 1) cam = null
      else busy = true
    }
    world.style.transform = `translate(${V.x}px,${V.y}px) scale(${V.k})`
    q<HTMLSpanElement>('[data-zl]').textContent = `${Math.round(V.k * 100)}%`
    drawMini()
    if (busy) kick()
  }

  /* ── branches: curved, thicker near the top ── */
  function seg(a: Box, b: Box, pid: string) {
    if (view === 'tree' && rootId === 'cs' && pid === 'cs') {
      const x1 = a.x + a.w / 2
      const y1 = a.y + a.h
      const x2 = b.x + b.w / 2
      const y2 = b.y
      return `M${x1} ${y1}C${x1} ${y1 + (y2 - y1) * 0.75} ${x2} ${y2 - (y2 - y1) * 0.6} ${x2} ${y2}`
    }
    const x1 = a.x + 16
    const y1 = a.y + a.h
    const x2 = b.x
    const y2 = b.y + b.h / 2
    const dx = Math.max(6, x2 - x1)
    return `M${x1} ${y1}C${x1} ${y1 + (y2 - y1) * 0.78} ${x1 + dx * 0.1} ${y2} ${x2} ${y2}`
  }
  // Thin, even branches: the tree reads as structure, not a bundle of rope.
  const WIDTH: Record<Kind, number> = { root: 0, field: 1.75, sub: 1.5, chap: 1.25, top: 1 }
  function bands() {
    let s = ''
    if (view === 'tree' && rootId === 'cs')
      for (const f of COLS) {
        const fe = EL.get(f)
        if (!fe || fe.gone) continue
        let bot = fe.y + fe.h
        EL.forEach((o, id) => {
          if (!o.gone && id.startsWith('s:') && N[id].parent === f) bot = Math.max(bot, o.y + o.h)
          else if (!o.gone && anc(id).includes(f)) bot = Math.max(bot, o.y + o.h)
        })
        s += `<rect class="nxt-band" x="${fe.x - 14}" y="${fe.y - 14}" width="${fe.w + 28}" height="${bot - fe.y + 34}" rx="18"/>`
      }
    const g = q<SVGGElement>('[data-bands]')
    if (g.dataset.s !== String(s.length) || g.innerHTML !== s) {
      g.innerHTML = s
      g.dataset.s = String(s.length)
    }
  }
  function edges() {
    bands()
    const here = new Set(HERE)
    const lit = hov ? new Set([...anc(hov), hov]) : null
    const groups = new Map<string, string>()
    let dp = ''
    EL.forEach((e, id) => {
      const n = N[id]
      if (!n.parent || id === rootId) return
      const pe = EL.get(n.parent)
      if (!pe) return
      const d = seg(pe, e, n.parent)
      const onPath = here.has(id) && here.has(n.parent)
      const grown = n.kind === 'top' ? learned(n.n!) : stat(id).m > 0
      const cls = lit && lit.has(id) ? 'e3' : onPath ? 'e2' : grown ? 'e1' : 'e0'
      const k = `${cls} w${n.kind}`
      groups.set(k, (groups.get(k) ?? '') + d)
      if (onPath && !e.gone) dp += d
    })
    let s = ''
    for (const [k, d] of groups) {
      const [cls, w] = k.split(' ')
      const width = WIDTH[w.slice(1) as Kind] * (cls === 'e2' ? 1.25 : 1)
      s += `<path class="${cls}" stroke-width="${width}" d="${d}"/>`
    }
    const g = q<SVGGElement>('[data-edges]')
    g.innerHTML = s
    const dot = q<SVGCircleElement>('.nxt-dot')
    if (dp && !reduce) {
      if (dot.dataset.d !== dp) {
        dot.dataset.d = dp
        dot.innerHTML = `<animateMotion dur="${Math.max(2.6, dp.length / 240)}s" repeatCount="indefinite" path="${dp}"/>`
        dot.setAttribute('visibility', 'visible')
      }
    } else dot.setAttribute('visibility', 'hidden')
  }
  function links() {
    let s = ''
    if (linksFor && EL.has(linksFor)) {
      const n = N[linksFor]
      const me = EL.get(linksFor)!
      let pairs: [string, 'in' | 'out'][] = []
      if (n.kind === 'sub') pairs = [...(subIns.get(n.c!.id) ?? []).map((x) => ['s:' + x, 'in'] as [string, 'in']), ...(subOuts.get(n.c!.id) ?? []).map((x) => ['s:' + x, 'out'] as [string, 'out'])]
      if (n.kind === 'top') {
        const t = n.n!
        const pre = [...t.req.map((r) => `${n.c!.id}:${r}`), ...(t.cx ?? [])]
        pairs = [...pre.map((k) => ['t:' + k, 'in'] as [string, 'in']), ...(opensOf.get(n.key!) ?? []).map((k) => ['t:' + k, 'out'] as [string, 'out'])]
      }
      for (const [id, kind] of pairs) {
        const o = EL.get(id)
        if (!o || o.gone) continue
        const ax = me.x
        const ay = me.y + me.h / 2
        const bx = o.x
        const by = o.y + o.h / 2
        const bend = Math.min(160, 34 + Math.abs(by - ay) * 0.25 + Math.abs(bx - ax) * 0.05)
        s += `<path class="lk ${kind}" d="M${ax} ${ay}C${ax - bend} ${ay} ${bx - bend} ${by} ${bx} ${by}"/>`
      }
    }
    const g = q<SVGGElement>('[data-links]')
    if (g.innerHTML !== s) g.innerHTML = s
  }

  /* ── camera ── */
  const panelW = () => (!panelEl.hidden && board.clientWidth > 700 ? 384 : 0)
  const sheetH = () => (!panelEl.hidden && board.clientWidth <= 700 ? board.clientHeight * 0.58 : 0)
  function goTo(x: number, y: number, k = V.k, ms = 420) {
    k = Math.max(KMIN, Math.min(KMAX, k))
    if (reduce) {
      Object.assign(V, { x, y, k })
      kick()
      return
    }
    cam = { a: { ...V }, b: { x, y, k }, t0: performance.now(), ms }
    kick()
  }
  function reveal(ids: string[], center = false) {
    const ps = ids.map((i) => P[i]).filter(Boolean)
    if (!ps.length) return
    const x0 = Math.min(...ps.map((p) => p.x))
    const y0 = Math.min(...ps.map((p) => p.y))
    const x1 = Math.max(...ps.map((p) => p.x + p.w))
    const y1 = Math.max(...ps.map((p) => p.y + p.h))
    const vw = board.clientWidth - panelW()
    const vh = board.clientHeight - sheetH()
    const top = 52
    const pad = 28
    const k = V.k
    let x = V.x
    let y = V.y
    if (center) {
      x = vw / 2 - ((x0 + x1) / 2) * k
      y = top + (vh - top) / 2 - ((y0 + y1) / 2) * k
    } else {
      if (x0 * k + x < pad) x = pad - x0 * k
      if (x1 * k + x > vw - pad) x = Math.max(vw - pad - x1 * k, pad - x0 * k)
      if (y0 * k + y < top) y = top - y0 * k
      if (y1 * k + y > vh - pad) y = Math.max(vh - pad - y1 * k, top - y0 * k)
    }
    if (Math.abs(x - V.x) > 1 || Math.abs(y - V.y) > 1) goTo(x, y, k)
  }
  const homeK = () => {
    const vw = board.clientWidth - panelW()
    return view === 'tree' && rootId === 'cs' ? Math.min(0.95, Math.max(0.62, (vw - 40) / (4 * (COLW + CGAP)))) : Math.min(1, Math.max(0.72, (vw - 40) / BOX.w))
  }
  function home() {
    goTo(view === 'tree' ? 36 : 18, 58, homeK())
  }
  function fit() {
    const vw = board.clientWidth - panelW()
    const vh = board.clientHeight - sheetH()
    const k = Math.max(KMIN, Math.min(1, (vw - 40) / BOX.w, (vh - 70) / BOX.h))
    goTo((vw - BOX.w * k) / 2, 54 + (vh - 54 - BOX.h * k) / 2, k)
  }
  function zoomAt(k: number, sx: number, sy: number) {
    k = Math.max(KMIN, Math.min(KMAX, k))
    const wx = (sx - V.x) / V.k
    const wy = (sy - V.y) / V.k
    V.k = k
    V.x = sx - wx * k
    V.y = sy - wy * k
    cam = null
    kick()
  }
  let miniMap = { s: 1, ox: 0, oy: 0, dpr: 1 }
  function drawMini() {
    if (mini.offsetParent === null || !mini.clientWidth) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const w = mini.clientWidth * dpr
    const h = mini.clientHeight * dpr
    if (mini.width !== w) {
      mini.width = w
      mini.height = h
    }
    const c = mini.getContext('2d')
    if (!c) return
    c.clearRect(0, 0, w, h)
    const s = Math.min((w - 12 * dpr) / BOX.w, (h - 12 * dpr) / BOX.h)
    const ox = (w - BOX.w * s) / 2
    const oy = (h - BOX.h * s) / 2
    miniMap = { s, ox, oy, dpr }
    const cs = getComputedStyle(host)
    const ok = cs.getPropertyValue('--nxt-ok').trim() || '#2e8049'
    const ln = cs.getPropertyValue('--nxt-edge').trim() || '#c9c1b1'
    const ac = cs.getPropertyValue('--nxt-accent').trim() || '#b9482a'
    EL.forEach((e, id) => {
      if (e.gone) return
      const n = N[id]
      c.fillStyle = HERE.includes(id) ? ac : (n.kind === 'top' ? learned(n.n!) : stat(id).f >= 1) ? ok : ln
      c.fillRect(ox + e.x * s, oy + e.y * s, Math.max(1.5, e.w * s), Math.max(1.5, e.h * s))
    })
    c.strokeStyle = cs.color
    c.lineWidth = 1.5 * dpr
    c.strokeRect(ox - (V.x / V.k) * s, oy - (V.y / V.k) * s, (board.clientWidth / V.k) * s, (board.clientHeight / V.k) * s)
  }
  const miniGo = (e: PointerEvent) => {
    const r = mini.getBoundingClientRect()
    const m = miniMap
    const wx = ((e.clientX - r.left) * m.dpr - m.ox) / m.s
    const wy = ((e.clientY - r.top) * m.dpr - m.oy) / m.s
    V.x = board.clientWidth / 2 - wx * V.k
    V.y = board.clientHeight / 2 - wy * V.k
    cam = null
    kick()
  }
  mini.addEventListener('pointerdown', (e) => {
    e.stopPropagation()
    mini.setPointerCapture(e.pointerId)
    miniGo(e)
    mini.onpointermove = miniGo
  })
  mini.addEventListener('pointerup', () => {
    mini.onpointermove = null
  })

  /* ── actions ── */
  const save = () => writeStore({ open: [...open], view })
  function toggle(id: string, force?: boolean) {
    const n = N[id]
    if (n.kind === 'top' || !n.kids.length) return
    const was = open.has(id)
    const now = force ?? !was
    if (was === now) return
    if (now) open.add(id)
    else {
      open.delete(id)
      for (const o of [...open]) if (anc(o).includes(id)) open.delete(o)
    }
    save()
    render()
    if (now) reveal([id, ...visKids(id).slice(0, 10)])
  }
  function select(id: string, o: { panel?: boolean; center?: boolean; flash?: boolean; links?: boolean } = {}) {
    if (!N[id]) return
    for (const a of anc(id)) open.add(a)
    if (rootId !== 'cs' && id !== rootId && !anc(id).includes(rootId)) rootId = 'cs'
    sel = id
    focusId = id
    if (N[id].kind === 'top' || o.links) linksFor = id
    else if (linksFor !== id) linksFor = null
    if (o.panel) panelEl.hidden = false
    save()
    render()
    reveal([id], !!o.center)
    const e = EL.get(id)
    if (e) {
      if (o.flash) {
        e.el.classList.remove('flash')
        void e.el.offsetWidth
        e.el.classList.add('flash')
      }
      e.el.focus({ preventScroll: true })
    }
  }
  function focusRoot(id: string) {
    const n = N[id]
    if (!n || n.kind === 'top') return
    rootId = id
    open.add(id)
    save()
    render()
    setTimeout(home, 0)
    toast(`Focused on ${n.name}. Esc goes back out.`)
  }
  function unfocus() {
    if (rootId === 'cs') return false
    const was = rootId
    const up = N[rootId].parent
    rootId = up && up !== 'cs' ? up : 'cs'
    render()
    select(was)
    return true
  }
  function showHere() {
    const t = HERE[HERE.length - 1]
    if (!t) return toast('Learn your first topic and the tree will show where you are.')
    for (const a of anc(t)) open.add(a)
    rootId = 'cs'
    render()
    setTimeout(() => select(t, { flash: true, center: true }), 40)
  }
  let toastT = 0
  function toast(m: string) {
    const t = q<HTMLDivElement>('.nxt-toast')
    t.textContent = m
    t.style.opacity = '1'
    clearTimeout(toastT)
    toastT = window.setTimeout(() => {
      t.style.opacity = '0'
    }, 2600)
  }

  /* ── crumbs, goal path ── */
  function crumbs() {
    const id = sel || rootId
    const chain = [...anc(id), id].filter((a) => a === rootId || anc(a).includes(rootId))
    q<HTMLElement>('.nxt-crumbs').innerHTML =
      (rootId !== 'cs' ? '<button type="button" class="up" data-up>↑ Back out</button>' : '') + chain.map((a, i) => `${i ? '<span aria-hidden="true">›</span>' : ''}<button type="button" data-c="${esc(a)}">${esc(N[a].name)}</button>`).join('')
  }
  function pathStrip() {
    const el = q<HTMLDivElement>('.nxt-path')
    const list = Object.entries(ORDER).sort((a, b) => a[1] - b[1])
    if (!D.goal || !list.length) {
      el.hidden = true
      return
    }
    el.hidden = false
    const cur = list.find(([id]) => N['s:' + id] && stat('s:' + id).f < 1)
    const goal = D.routes.find((r) => r.id === D.goal)
    el.innerHTML =
      `<span class="lbl">${esc(goal?.name ?? 'Your goal')}, in order:</span>` +
      list
        .filter(([id]) => N['s:' + id])
        .map(([id, i], k) => {
          const f = stat('s:' + id).f
          return `${k ? '<span class="arr" aria-hidden="true">→</span>' : ''}<button type="button" class="step${f >= 1 ? ' done' : cur && cur[0] === id ? ' cur' : ''}" data-s="${esc(id)}"><i>${f >= 1 ? '✓' : i}</i>${esc(N['s:' + id].name)}</button>`
        })
        .join('')
  }

  /* ── details panel ── */
  function chipFor(id: string) {
    const n = N[id]
    if (!n) return ''
    const c = n.kind === 'top' ? (isDueKey(n.key) ? 'f' : learned(n.n!) ? 'm' : NEXT.has(id) ? 'n' : '') : stat(id).f >= 1 ? 'm' : ''
    const where = n.kind === 'top' && n.c && sel && N[sel]?.c?.id !== n.c.id ? ` <small>${esc(n.c.short || n.c.name)}</small>` : ''
    return `<button type="button" class="chip ${c}" data-go="${esc(id)}"><i></i>${esc(n.name)}${where}</button>`
  }
  function panel() {
    if (!sel) return
    const id = sel
    const n = N[id]
    if (!n) return
    const st = stat(id)
    const pct = Math.round(st.f * 100)
    const kind = { root: 'Everything', field: 'Field', sub: 'Subject', chap: 'Chapter', top: 'Topic' }[n.kind]
    let body = ''
    if (n.kind === 'top') {
      const t = n.n!
      const needs = [...t.req.map((r) => `t:${n.c!.id}:${r}`), ...(t.cx ?? []).map((k) => 't:' + k)].filter((x) => N[x])
      const opens = (opensOf.get(n.key!) ?? []).map((k) => 't:' + k).filter((x) => N[x])
      const status = isDueKey(n.key) ? 'Learned, and due for review' : learned(t) ? 'Learned' : t.s === 1 ? (t.p ? `Started: ${t.p}%` : 'Ready to learn') : 'Locked: learn what it needs first'
      body = `<p class="status">${status}${t.c ? ` · ${esc(t.c)}` : ''}</p>
        <div class="acts"><button type="button" class="pbtn main" data-lesson>${learned(t) ? (isDueKey(n.key) ? 'Review now' : 'Open lesson') : 'Start lesson'}</button><button type="button" class="pbtn" data-subject>Open ${esc(n.c!.short || 'subject')}</button></div>
        <h3>Needs first</h3><div class="chips">${needs.length ? needs.map(chipFor).join('') : '<span class="muted">Nothing. A starting topic.</span>'}</div>
        ${opens.length ? `<h3>Opens up</h3><div class="chips">${opens.map(chipFor).join('')}</div>` : ''}`
    } else {
      const ins = n.kind === 'sub' ? subIns.get(n.c!.id) ?? [] : []
      const outs = n.kind === 'sub' ? subOuts.get(n.c!.id) ?? [] : []
      body = `<div class="prog"><b>${pct}%</b><span>${st.m} of ${st.total} topics${st.d ? ` · <span class="due">${st.d} to review</span>` : ''}</span></div><div class="pbar"><i style="width:${pct}%"></i></div>
        <div class="acts">${n.kind === 'sub' ? '<button type="button" class="pbtn main" data-subject>Open subject</button>' : ''}${n.kind !== 'root' ? '<button type="button" class="pbtn" data-focus>Focus</button>' : ''}<button type="button" class="pbtn" data-openall>Open all</button>${n.kind === 'sub' && (ins.length || outs.length) ? `<button type="button" class="pbtn" data-links aria-pressed="${linksFor === id}">${linksFor === id ? 'Hide links' : 'Show links'}</button>` : ''}</div>
        ${ins.length ? `<h3>Learn these first</h3><div class="chips">${ins.map((x) => chipFor('s:' + x)).join('')}</div>` : ''}
        ${outs.length ? `<h3>This opens</h3><div class="chips">${outs.map((x) => chipFor('s:' + x)).join('')}</div>` : ''}
        <h3>${{ root: 'Fields', field: 'Subjects', sub: 'Chapters', chap: 'Topics', top: '' }[n.kind]}</h3>
        ${
          n.kind === 'chap'
            ? `<div class="chips">${n.kids.map(chipFor).join('')}</div>`
            : `<div class="rows">${n.kids
                .map((k) => {
                  const s = stat(k)
                  return `<div><button type="button" data-go="${esc(k)}">${esc(N[k].name)}</button><span class="pbar"><i style="width:${s.f * 100}%"></i></span><em>${s.m}/${s.total}</em></div>`
                })
                .join('')}</div>`
        }`
    }
    const keep = panelEl.querySelector('.pbody')?.scrollTop ?? 0
    const sameId = panelEl.dataset.id === id
    panelEl.innerHTML = `<div class="ph"><span class="kind">${kind}${n.c && n.kind !== 'sub' ? ' · ' + esc(n.c.name) : ''}</span><h2>${esc(n.name)}</h2><button type="button" class="x" aria-label="Close details">×</button></div><div class="pbody">${body}</div>`
    panelEl.dataset.id = id
    if (sameId) panelEl.querySelector('.pbody')!.scrollTop = keep
  }
  panelEl.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b || !sel) return
    const n = N[sel]
    if (b.classList.contains('x')) {
      panelEl.hidden = true
      linksFor = null
      render()
    } else if (b.dataset.go) select(b.dataset.go, { panel: true, flash: true })
    else if (b.dataset.lesson != null && n.key) cb.openTopic(n.key)
    else if (b.dataset.subject != null && n.c) cb.openSubject(n.c.id)
    else if (b.dataset.focus != null) focusRoot(sel)
    else if (b.dataset.links != null) {
      linksFor = linksFor === sel ? null : sel
      render()
      if (linksFor) toast('Amber: learn these first · green: what it opens')
    } else if (b.dataset.openall != null) {
      open.add(sel)
      for (const k of n.kids) open.add(k)
      save()
      render()
      reveal([sel])
    }
  })
  q<HTMLElement>('.nxt-crumbs').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b) return
    if (b.dataset.up != null) unfocus()
    else if (b.dataset.c) select(b.dataset.c, { panel: true })
  })
  q<HTMLElement>('.nxt-path').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-s]')
    if (b) select('s:' + b.dataset.s, { panel: true, center: true, flash: true })
  })

  /* ── pointer: pan, pinch, tap ── */
  const ptr = new Map<number, { x: number; y: number }>()
  let g: { x: number; y: number; moved: number; node: HTMLElement | null; tg: boolean; pinch?: undefined } | { pinch: true; d: number; k: number; cx: number; cy: number } | null = null
  board.addEventListener('pointerdown', (e) => {
    const t = e.target as HTMLElement
    if (t.closest('.nxt-panel,.nxt-zoom,.nxt-mini,.nxt-crumbs')) return
    board.setPointerCapture(e.pointerId)
    ptr.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (ptr.size === 2) {
      const [a, b] = [...ptr.values()]
      g = { pinch: true, d: Math.hypot(a.x - b.x, a.y - b.y), k: V.k, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }
      return
    }
    g = { x: e.clientX, y: e.clientY, moved: 0, node: t.closest('.nd'), tg: !!t.closest('[data-tg]') }
  })
  board.addEventListener('pointermove', (e) => {
    if (!ptr.has(e.pointerId)) {
      if (e.pointerType !== 'mouse') return
      const nd = (e.target as HTMLElement).closest<HTMLElement>('.nd')
      const id = nd ? nd.dataset.id! : null
      if (id !== hov) {
        hov = id
        board.classList.toggle('hv', !!id)
        EL.forEach((_, k) => paint(k))
        edges()
      }
      return
    }
    ptr.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (!g) return
    if (g.pinch) {
      if (ptr.size !== 2) return
      const [a, b] = [...ptr.values()]
      const r = board.getBoundingClientRect()
      const cx = (a.x + b.x) / 2
      const cy = (a.y + b.y) / 2
      V.x += cx - g.cx
      V.y += cy - g.cy
      g.cx = cx
      g.cy = cy
      zoomAt((g.k * Math.hypot(a.x - b.x, a.y - b.y)) / g.d, cx - r.left, cy - r.top)
      return
    }
    const dx = e.clientX - g.x
    const dy = e.clientY - g.y
    g.x = e.clientX
    g.y = e.clientY
    g.moved += Math.abs(dx) + Math.abs(dy)
    if (g.moved > 5) {
      board.classList.add('drag')
      V.x += dx
      V.y += dy
      cam = null
      kick()
    }
  })
  function up(e: PointerEvent) {
    if (!ptr.has(e.pointerId)) return
    ptr.delete(e.pointerId)
    board.classList.remove('drag')
    const gg = g
    if (ptr.size) {
      if (gg?.pinch) {
        const p = [...ptr.values()][0]
        g = { x: p.x, y: p.y, moved: 99, node: null, tg: false }
      }
      return
    }
    g = null
    if (!gg || gg.pinch || gg.moved > 5 || e.type !== 'pointerup' || !gg.node) return
    const id = gg.node.dataset.id!
    const n = N[id]
    if (gg.tg) return toggle(id)
    if (n.kind === 'top') return select(id, { panel: true })
    if (sel === id && open.has(id)) toggle(id, false)
    else {
      if (!open.has(id)) toggle(id, true)
      select(id, { panel: !panelEl.hidden })
    }
  }
  board.addEventListener('pointerup', up)
  board.addEventListener('pointercancel', up)
  board.addEventListener('pointerleave', () => {
    if (!hov) return
    hov = null
    board.classList.remove('hv')
    EL.forEach((_, k) => paint(k))
    edges()
  })
  board.addEventListener('dblclick', (e) => {
    const nd = (e.target as HTMLElement).closest<HTMLElement>('.nd')
    if (nd && N[nd.dataset.id!].kind !== 'top') focusRoot(nd.dataset.id!)
  })
  board.addEventListener(
    'wheel',
    (e) => {
      if ((e.target as HTMLElement).closest('.nxt-panel')) return
      e.preventDefault()
      const r = board.getBoundingClientRect()
      if (e.ctrlKey || e.metaKey) zoomAt(V.k * Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top)
      else {
        V.x -= e.shiftKey ? e.deltaY : e.deltaX
        V.y -= e.shiftKey ? 0 : e.deltaY
        cam = null
        kick()
      }
    },
    { passive: false },
  )
  board.addEventListener('scroll', () => {
    board.scrollTop = 0
    board.scrollLeft = 0
  })
  q<HTMLButtonElement>('[data-zi]').onclick = () => zoomAt(V.k * 1.25, board.clientWidth / 2, board.clientHeight / 2)
  q<HTMLButtonElement>('[data-zo]').onclick = () => zoomAt(V.k / 1.25, board.clientWidth / 2, board.clientHeight / 2)
  q<HTMLButtonElement>('[data-fit]').onclick = fit

  /* ── keyboard: like a file explorer ── */
  function order() {
    const out: string[] = []
    const walk = (id: string) => {
      if (!P[id]) return
      out.push(id)
      visKids(id).forEach(walk)
    }
    walk(rootId)
    return out
  }
  board.addEventListener('keydown', (e) => {
    const nd = (e.target as HTMLElement).closest<HTMLElement>('.nd')
    if (!nd) return
    const id = nd.dataset.id!
    const n = N[id]
    const go = (t?: string) => {
      if (!t) return
      focusId = t
      EL.forEach((o, k) => {
        o.el.tabIndex = k === t ? 0 : -1
      })
      EL.get(t)?.el.focus({ preventScroll: true })
      reveal([t])
      if (!panelEl.hidden) {
        sel = t
        render()
      }
    }
    const list = order()
    const i = list.indexOf(id)
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      go(list[i + 1])
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      go(list[i - 1])
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      if (n.kind !== 'top' && !open.has(id)) toggle(id, true)
      else go(visKids(id)[0])
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      if (open.has(id) && n.kind !== 'top') toggle(id, false)
      else if (n.parent && P[n.parent]) go(n.parent)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      select(id, { panel: true })
    } else if (e.key.toLowerCase() === 'f') focusRoot(id)
  })
  const onDocKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement
    if (t.closest('input,select,textarea,[contenteditable]')) {
      if (e.key === 'Escape' && t === input) input.blur()
      return
    }
    if (!host.isConnected) return
    if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault()
      input.focus()
    } else if (e.key === 'Escape' && host.contains(t)) {
      if (!panelEl.hidden) {
        panelEl.hidden = true
        linksFor = null
        render()
      } else unfocus()
    }
  }
  document.addEventListener('keydown', onDocKey)

  /* ── search ── */
  let hits: TNode[] = []
  let hi = 0
  function doSearch() {
    const v = input.value.trim().toLowerCase()
    if (!v) {
      res.hidden = true
      input.setAttribute('aria-expanded', 'false')
      return
    }
    const rank: Record<Kind, number> = { root: 9, field: 0, sub: 1, chap: 2, top: 3 }
    const score = (t: string) => (t === v ? 0 : t.startsWith(v) ? 1 : t.split(/[\s&(),/-]+/).some((w) => w.startsWith(v)) ? 2 : t.includes(v) ? 3 : 9)
    hits = Object.values(N)
      .filter((n) => n.kind !== 'root')
      .map((n) => ({ n, sc: score(n.name.toLowerCase()) }))
      .filter((x) => x.sc < 9)
      .sort((a, b) => a.sc - b.sc || rank[a.n.kind] - rank[b.n.kind] || a.n.name.length - b.n.name.length)
      .slice(0, 9)
      .map((x) => x.n)
    hi = 0
    res.hidden = false
    input.setAttribute('aria-expanded', 'true')
    res.innerHTML = hits.length
      ? hits
          .map(
            (h, i) =>
              `<button type="button" role="option" aria-selected="${i === hi}" data-i="${i}"><span class="k">${{ root: '', field: 'field', sub: 'subject', chap: 'chapter', top: 'topic' }[h.kind]}</span><b>${esc(h.name)}</b><small>${
                anc(h.id)
                  .slice(1)
                  .map((a) => esc(N[a].name))
                  .join(' › ') || 'Computer science'
              }</small></button>`,
          )
          .join('')
      : '<div class="none">Nothing found</div>'
  }
  function pick(i: number) {
    const h = hits[i]
    if (!h) return
    res.hidden = true
    input.value = ''
    input.blur()
    rootId = 'cs'
    select(h.id, { panel: true, center: true, flash: true, links: h.kind === 'top' })
  }
  input.addEventListener('input', doSearch)
  input.addEventListener('focus', doSearch)
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      hi = (hi + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % Math.max(1, hits.length)
      res.querySelectorAll('[role=option]').forEach((b, i) => b.setAttribute('aria-selected', String(i === hi)))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      pick(hi)
    } else if (e.key === 'Escape') res.hidden = true
  })
  res.addEventListener('pointerdown', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-i]')
    if (b) {
      e.preventDefault()
      pick(Number(b.dataset.i))
    }
  })
  input.addEventListener('blur', () =>
    setTimeout(() => {
      res.hidden = true
    }, 120),
  )

  /* ── toolbar ── */
  const goalSel = q<HTMLSelectElement>('[data-goal]')
  const fillGoals = () => {
    goalSel.innerHTML = `<option value="">Goal: everything</option>` + D.routes.map((r) => `<option value="${esc(r.id)}">Goal: ${esc(r.name)}</option>`).join('')
    goalSel.value = D.goal ?? ''
  }
  goalSel.onchange = () => {
    const v = goalSel.value || null
    if (v) for (const f of N.cs.kids) open.add(f)
    cb.setGoal(v)
    if (v) toast('Numbers show the order to learn the subjects in')
  }
  q<HTMLSelectElement>('[data-filter]').onchange = (e) => {
    filter = (e.target as HTMLSelectElement).value as typeof filter
    render()
  }
  const segBtns = host.querySelectorAll<HTMLButtonElement>('.nxt-seg button')
  const markView = () => segBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === view)))
  segBtns.forEach((b) => {
    b.onclick = () => {
      view = b.dataset.v as typeof view
      markView()
      EL.forEach((o) => o.el.remove())
      EL.clear()
      save()
      render(true)
      setTimeout(home, 0)
    }
  })
  q<HTMLButtonElement>('[data-here]').onclick = showHere
  let ti = 0
  q<HTMLButtonElement>('[data-today]').onclick = () => {
    if (!TODAY.length) return toast('Nothing is waiting today. Open any subject to start.')
    const t = TODAY[ti++ % TODAY.length]
    rootId = 'cs'
    select(t[1], { panel: true, center: true, flash: true })
    toast(`${((ti - 1) % TODAY.length) + 1} of ${TODAY.length}: ${t[0] === 'review' ? 'review' : 'learn'} ${N[t[1]].name}`)
  }
  q<HTMLButtonElement>('[data-collapse]').onclick = () => {
    open = new Set(['cs', ...N.cs.kids])
    rootId = 'cs'
    sel = null
    panelEl.hidden = true
    save()
    render()
    setTimeout(home, 0)
  }
  const ro = new ResizeObserver(() => {
    if (view === 'list') render(true)
    kick()
  })
  ro.observe(board)

  /* ── start ── */
  build()
  refresh()
  if (!saved.open) open = new Set(['cs', ...N.cs.kids, ...HERE.slice(0, -1)])
  open.add('cs')
  markView()
  fillGoals()
  render(true)
  V.k = homeK()
  V.x = view === 'tree' ? 36 : 18
  V.y = 58
  kick()

  return {
    update(d) {
      D = d
      build()
      fillGoals()
      render()
    },
    command(c) {
      const cmd = c.split('#')[0]
      if (cmd === 'next') showHere()
      else if (cmd === 'fit') fit()
      else if (cmd.startsWith('stream:') && N['f:' + cmd.slice(7)]) {
        rootId = 'cs'
        select('f:' + cmd.slice(7), { panel: true, center: true, flash: true })
      } else if (cmd.startsWith('subject:') && N['s:' + cmd.slice(8)]) {
        rootId = 'cs'
        select('s:' + cmd.slice(8), { panel: true, center: true, flash: true })
      }
    },
    destroy() {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      document.removeEventListener('keydown', onDocKey)
      host.innerHTML = ''
      host.classList.remove('nxt')
    },
  }
}
