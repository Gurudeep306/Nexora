#!/usr/bin/env node
/*
  Builds the Courses tree (docs/courses/PLAN.md §3.1) into content/courses/_tree.json:
  one graph in three levels, all from real files, laid out here so the browser never
  lays anything out.

    subjects  content/nexus/<id>.json (name, stream, colour, order)
    chapters  the written book's chapters (src/gate/notes/<id>.json) where a subject
              has one, then the subject's remaining zones; else its zones; DSA uses
              its course units (client/src/learn/content/dsa/syllabus.ts)
    lessons   written lessons; DSA topics; else the zone's concepts
    links     subject → subject from cross-subject `requires` ("coa:io-interrupts");
              chapter → chapter from concept `requires` across zones and lesson
              prerequisites; both cut down by transitive reduction (A→B→C drops A→C).
              A chapter nothing leads to (other than the first) follows the one before.
    layout    dagre (MIT), left to right: prerequisites on the left.

    node scripts/courses/build-tree.mjs           # write the file
    node scripts/courses/build-tree.mjs --check   # exit 1 when the file is out of date
*/
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dagre from '@dagrejs/dagre'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const OUT = path.join(root, 'content/courses/_tree.json')
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'))
const r1 = (n) => Math.round(n * 10) / 10

// Box sizes from the plan (§3.2): subject 248×112, chapter 204×82.
const SUBJECT = { w: 248, h: 112 }
const CHAPTER = { w: 204, h: 82 }

/* ── sources ─────────────────────────────────────────────────────────────── */

const streams = readJson('content/nexus/_streams.json').streams
const streamOf = Object.fromEntries(streams.map((s) => [s.id, s]))
const subjectFiles = fs
  .readdirSync(path.join(root, 'content/nexus'))
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .sort()
const subjects = subjectFiles.map((f) => readJson(`content/nexus/${f}`))

function notesOf(s) {
  const id = s.gate?.notesSubject
  if (!id) return null
  const p = `src/gate/notes/${id}.json`
  return fs.existsSync(path.join(root, p)) ? { id, book: readJson(p) } : null
}

/** The DSA course units and topics, read from the syllabus source. */
function dsaCourse() {
  const src = fs.readFileSync(path.join(root, 'client/src/learn/content/dsa/syllabus.ts'), 'utf8')
  const units = [...src.matchAll(/\{ id: '([^']+)', title: '([^']+)', blurb:/g)].map((m) => ({ id: m[1], title: m[2] }))
  const topics = [...src.matchAll(/\{ id: '([^']+)', unit: '([^']+)', title: '([^']+)'/g)].map((m) => ({ id: m[1], unit: m[2], title: m[3] }))
  const pages = {}
  for (const t of topics) {
    const meta = path.join(root, `client/src/learn/content/dsa/${t.id}/meta.ts`)
    const m = fs.existsSync(meta) ? /pages:\s*(\d+)/.exec(fs.readFileSync(meta, 'utf8')) : null
    pages[t.id] = m ? Number(m[1]) : 0
  }
  return { units, topics, pages }
}

/* ── graph helpers ───────────────────────────────────────────────────────── */

/** Drop every edge a→c that is also reachable a→…→c through other edges. */
function transitiveReduction(nodes, edges) {
  const out = new Map(nodes.map((n) => [n, new Set()]))
  for (const [a, b] of edges) out.get(a)?.add(b)
  const reach = (from, to, skip) => {
    const seen = new Set([from])
    const stack = [...out.get(from)].filter((x) => !(from === skip[0] && x === skip[1]))
    while (stack.length) {
      const n = stack.pop()
      if (n === to) return true
      if (seen.has(n)) continue
      seen.add(n)
      for (const m of out.get(n) ?? []) stack.push(m)
    }
    return false
  }
  return edges.filter(([a, b]) => !reach(a, b, [a, b]))
}

const uniqEdges = (edges) => [...new Map(edges.map((e) => [e.join('→'), e])).values()].sort((x, y) => x.join().localeCompare(y.join()))

/** Left-to-right layout; returns centre points and the drawing's size. */
function layout(ids, edges, box, sep) {
  const g = new dagre.graphlib.Graph()
  g.setGraph({ rankdir: 'LR', nodesep: sep.node, ranksep: sep.rank, marginx: 24, marginy: 24 })
  g.setDefaultEdgeLabel(() => ({}))
  for (const id of ids) g.setNode(id, { width: box.w, height: box.h })
  for (const [a, b] of edges) g.setEdge(a, b)
  dagre.layout(g)
  const pos = Object.fromEntries(ids.map((id) => [id, [r1(g.node(id).x), r1(g.node(id).y)]]))
  const { width, height } = g.graph()
  return { pos, w: r1(width), h: r1(height) }
}

/* ── chapters per subject ────────────────────────────────────────────────── */

function zoneOfNode(s) {
  return Object.fromEntries((s.nodes ?? []).map((n) => [n.id, n.zone]))
}

const words = (t) => new Set(String(t).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !['and', 'the', 'with'].includes(w)))

/** Which zone a written chapter teaches: its title first, then shared GATE topics, then its position. */
function zoneForChapter(s, book, ch, index) {
  const topics = new Set(ch.lessons.flatMap((l) => book.lessons[l]?.pyq_topics ?? []))
  const title = words(ch.title)
  let best = null
  let score = 0
  for (const z of s.zones ?? []) {
    const zt = new Set((s.nodes ?? []).filter((n) => n.zone === z.level).flatMap((n) => n.pyqTopics ?? []))
    const shared = [...zt].filter((t) => topics.has(t)).length
    const named = [...words(z.name)].filter((w) => title.has(w)).length
    const sc = named * 10 + shared + ((s.zones ?? [])[index]?.level === z.level ? 0.5 : 0)
    if (sc > score) {
      best = z.level
      score = sc
    }
  }
  if (best != null) return best
  const z = (s.zones ?? [])[index]
  return z ? z.level : Math.max(0, ...(s.zones ?? []).map((x) => x.level)) + 1
}

function buildSubject(s, dsa) {
  const chapters = []
  const chEdges = []
  if (s.engine === 'dsa') {
    for (const u of dsa.units) {
      const lessons = dsa.topics
        .filter((t) => t.unit === u.id)
        .map((t) => ({ id: t.id, title: t.title, href: `/courses/dsa/${t.id}`, pages: dsa.pages[t.id] || undefined }))
      chapters.push({ id: u.id, title: u.title, written: true, lessons })
    }
  } else {
    const notes = notesOf(s)
    const zones = [...(s.zones ?? [])].sort((a, b) => a.level - b.level)
    const nodesByZone = (lv) => (s.nodes ?? []).filter((n) => n.zone === lv)
    const conceptLessons = (lv) => nodesByZone(lv).map((n) => ({ id: n.id, title: n.name, href: `/courses/${s.id}/skill/${n.id}` }))
    const zoneChapters = new Map() // zone level → chapter ids (in order)
    const items = []
    if (notes) {
      notes.book.chapters.forEach((ch, i) => {
        const zone = zoneForChapter(s, notes.book, ch, i)
        items.push({
          zone,
          order: i,
          chapter: {
            id: ch.id,
            title: ch.title,
            written: true,
            lessons: ch.lessons
              .map((lid) => notes.book.lessons[lid])
              .filter(Boolean)
              .map((l) => ({
                id: l.id,
                title: l.title,
                href: `/courses/${notes.id}/${l.id}`,
                minutes: l.est_minutes || undefined,
                pyq: l.pyq_topics?.length ? l.pyq_topics : undefined,
                // Past GATE questions this lesson covers (its "Past questions" section).
                pyqs: (l.pyqLinks || l.pyqs || []).length || undefined,
              })),
          },
        })
      })
    }
    const covered = new Set(items.map((x) => x.zone))
    for (const z of zones) {
      if (covered.has(z.level)) continue
      items.push({ zone: z.level, order: 1000 + z.level, chapter: { id: `z${z.level}`, title: z.name, written: false, lessons: conceptLessons(z.level) } })
    }
    items.sort((a, b) => a.zone - b.zone || a.order - b.order)
    for (const it of items) {
      // The zone it teaches: progress for unwritten chapters comes from the zone's concepts.
      if ((s.zones ?? []).some((z) => z.level === it.zone)) it.chapter.zone = it.zone
      chapters.push(it.chapter)
      zoneChapters.set(it.zone, [...(zoneChapters.get(it.zone) ?? []), it.chapter.id])
    }
    // Concept requires across zones → chapter links (last chapter of one zone → first of the next).
    const zoneOf = zoneOfNode(s)
    for (const n of s.nodes ?? []) {
      for (const req of n.requires ?? []) {
        if (req.includes(':')) continue
        const za = zoneOf[req]
        const zb = n.zone
        if (za == null || za === zb || !zoneChapters.has(za) || !zoneChapters.has(zb)) continue
        const from = zoneChapters.get(za).at(-1)
        const to = zoneChapters.get(zb)[0]
        chEdges.push([from, to])
      }
    }
    // Chapters of one zone follow each other.
    for (const ids of zoneChapters.values()) for (let i = 1; i < ids.length; i++) chEdges.push([ids[i - 1], ids[i]])
    // Written lessons' own prerequisites.
    if (notes) {
      const chapterOfLesson = Object.fromEntries(chapters.flatMap((c) => c.lessons.map((l) => [l.id, c.id])))
      for (const c of chapters)
        for (const l of c.lessons) {
          const pre = notes.book.lessons[l.id]?.prerequisites ?? []
          for (const p of pre) if (chapterOfLesson[p] && chapterOfLesson[p] !== c.id) chEdges.push([chapterOfLesson[p], c.id])
        }
    }
  }
  // Only links that point forward in reading order (the book's order breaks any cycle).
  const idx = Object.fromEntries(chapters.map((c, i) => [c.id, i]))
  let edges = uniqEdges(chEdges.filter(([a, b]) => idx[a] < idx[b]))
  // A chapter nothing leads to follows the one before it.
  const hasIn = new Set(edges.map((e) => e[1]))
  chapters.forEach((c, i) => {
    if (i && !hasIn.has(c.id)) edges.push([chapters[i - 1].id, c.id])
  })
  edges = uniqEdges(transitiveReduction(chapters.map((c) => c.id), uniqEdges(edges)))
  return { chapters, edges }
}

/* ── build ───────────────────────────────────────────────────────────────── */

function build() {
  const dsa = dsaCourse()
  const ids = new Set(subjects.map((s) => s.id))

  // Subject links from cross-subject requires; a pair linked both ways keeps its stronger side.
  const count = new Map()
  for (const s of subjects)
    for (const n of s.nodes ?? [])
      for (const req of n.requires ?? []) {
        const [other] = req.split(':')
        if (!req.includes(':') || other === s.id || !ids.has(other)) continue
        const k = `${other}→${s.id}`
        count.set(k, (count.get(k) ?? 0) + 1)
      }
  const order = Object.fromEntries(subjects.map((s) => [s.id, s.order ?? 999]))
  let sEdges = []
  for (const [k, n] of count) {
    const [a, b] = k.split('→')
    const back = count.get(`${b}→${a}`) ?? 0
    if (back > n || (back === n && order[a] > order[b])) continue
    sEdges.push([a, b])
  }
  // Break any remaining cycle by dropping links that point back in course order.
  sEdges = sEdges.filter(([a, b]) => order[a] < order[b] || (order[a] === order[b] && a < b))
  sEdges = uniqEdges(transitiveReduction([...ids], uniqEdges(sEdges)))

  const big = layout([...ids], sEdges, SUBJECT, { node: 40, rank: 90 })
  const out = {
    version: 1,
    note: 'Generated by scripts/courses/build-tree.mjs — do not edit by hand.',
    box: { subject: SUBJECT, chapter: CHAPTER },
    size: { w: big.w, h: big.h },
    links: sEdges,
    streams: streams.map((s) => ({ id: s.id, name: s.name, hue: s.hue })),
    subjects: [],
  }
  for (const s of [...subjects].sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.id.localeCompare(b.id))) {
    const { chapters, edges } = buildSubject(s, dsa)
    const web = layout(
      chapters.map((c) => c.id),
      edges,
      CHAPTER,
      { node: 28, rank: 70 },
    )
    out.subjects.push({
      id: s.id,
      name: s.name,
      short: s.short,
      stream: s.stream,
      color: s.color,
      gate: s.gate?.syllabus ? true : undefined,
      at: big.pos[s.id],
      lessons: chapters.reduce((n, c) => n + c.lessons.length, 0),
      pyqs: chapters.reduce((n, c) => n + c.lessons.reduce((m, l) => m + (l.pyqs || 0), 0), 0) || undefined,
      written: chapters.filter((c) => c.written).length,
      size: { w: web.w, h: web.h },
      links: edges,
      chapters: chapters.map((c) => ({ ...c, at: web.pos[c.id] })),
    })
  }
  return out
}

const json = JSON.stringify(build(), null, 1) + '\n'
if (process.argv.includes('--check')) {
  const now = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : ''
  if (now !== json) {
    console.error('content/courses/_tree.json is out of date: run node scripts/courses/build-tree.mjs')
    process.exit(1)
  }
  console.log('courses tree is current')
} else {
  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  fs.writeFileSync(OUT, json)
  const t = JSON.parse(json)
  console.log(`wrote ${path.relative(root, OUT)}: ${t.subjects.length} subjects, ${t.links.length} subject links, ${t.subjects.reduce((n, s) => n + s.chapters.length, 0)} chapters, ${t.subjects.reduce((n, s) => n + s.lessons, 0)} lessons, ${(json.length / 1024).toFixed(0)} KB`)
}
