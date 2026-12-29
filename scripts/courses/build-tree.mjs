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
    links     subject → subject from content/courses/prereqs.json (reviewed, with reasons);
              chapter → chapter from concept `requires` across zones and lesson
              prerequisites; both cut down by transitive reduction (A→B→C drops A→C).
              A chapter nothing leads to (other than the first) follows the one before.
    layout    dagre (MIT), left to right: prerequisites on the left.

    node scripts/courses/build-tree.mjs           # write the file
    node scripts/courses/build-tree.mjs --check   # exit 1 when a file is out of date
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
/** Room above a cluster's subjects for its name and line. */
const CLUSTER_HEAD = 104
const subjectFiles = fs
  .readdirSync(path.join(root, 'content/nexus'))
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .sort()
const subjects = subjectFiles.map((f) => readJson(`content/nexus/${f}`))

/*
  Nexora Engineering (docs/engineering/BLUEPRINT.md §5) is a subject here too,
  though it has no subject map: its chapters are the curriculum's modules in
  study order (docs/engineering/CURRICULUM.md), its lessons the published ones
  (content/engineering/<module>/<lesson>/lesson.json, titled by their en.md).
  Its addresses are /courses/engineering/…, which redirect to /engineering/….
*/
function engineeringCourse() {
  const curriculum = fs.readFileSync(path.join(root, 'docs/engineering/CURRICULUM.md'), 'utf8')
  const modules = [...curriculum.matchAll(/^## Module (\d+) — ([^(\n]+?)\s*(?:\(.*\))?$/gm)].map((m) => ({ n: Number(m[1]), title: m[2].trim() }))
  const dir = path.join(root, 'content/engineering')
  const lessons = []
  for (const mod of fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^\d{2}-[a-z]/.test(f)) : []) {
    for (const l of fs.readdirSync(path.join(dir, mod))) {
      const file = path.join(dir, mod, l, 'lesson.json')
      if (!fs.existsSync(file)) continue
      const lesson = JSON.parse(fs.readFileSync(file, 'utf8'))
      // a draft waits for the owner's approval (docs/engineering/LESSON-SPEC.md §7)
      if (lesson.draft) continue
      const en = fs.readFileSync(path.join(dir, mod, l, 'en.md'), 'utf8')
      const title = en.match(/^@@ title\s*\n+([^\n]+)/m)?.[1]?.trim() ?? lesson.slug
      lessons.push({ id: lesson.id, n: Number(lesson.id.slice(0, 2)), title, href: `/courses/engineering/${lesson.id}-${lesson.slug}`, minutes: lesson.minutes || undefined })
    }
  }
  lessons.sort((a, b) => a.id.localeCompare(b.id))
  return {
    id: 'engineering',
    name: 'How Software Works',
    short: 'From one request to designing whole systems',
    stream: 'software-engineering',
    color: '#0891b2',
    order: 42,
    engine: 'engineering',
    soon: lessons.length === 0 || undefined,
    modules: modules.map((m) => ({ id: `module-${m.n}`, title: m.title, lessons: lessons.filter((l) => l.n === m.n).map(({ n: _n, ...l }) => l) })),
  }
}
subjects.push(engineeringCourse())

function notesOf(s) {
  const id = s.gate?.notesSubject
  if (!id) return null
  const p = `src/gate/notes/${id}.json`
  return fs.existsSync(path.join(root, p)) ? { id, book: readJson(p) } : null
}

/** The written book of any notes subject, by its id. */
const bookOf = (id) => (fs.existsSync(path.join(root, `src/gate/notes/${id}.json`)) ? readJson(`src/gate/notes/${id}.json`) : null)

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
  g.setGraph({ rankdir: sep.dir ?? 'LR', nodesep: sep.node, ranksep: sep.rank, marginx: 24, marginy: 24 })
  g.setDefaultEdgeLabel(() => ({}))
  for (const id of ids) g.setNode(id, { width: box.w, height: box.h })
  for (const [a, b] of edges) g.setEdge(a, b)
  dagre.layout(g)
  const pos = Object.fromEntries(ids.map((id) => [id, [r1(g.node(id).x), r1(g.node(id).y)]]))
  const { width, height } = g.graph()
  return { pos, w: r1(width), h: r1(height) }
}

/**
 * Subjects grouped by stream into clusters (owner, 2026-12): each cluster lays
 * out its own subjects left to right by their links inside it, then the
 * clusters are packed in rows, foundations first (a cluster others depend on
 * comes before them). Returns subject centres and cluster boxes.
 */
function clusteredLayout(ids, edges, box) {
  const byId = Object.fromEntries(subjects.map((s) => [s.id, s]))
  const streamIdOf = (id) => (streamOf[byId[id]?.stream] ? byId[id].stream : streams[0].id)
  const PAD = 24
  const GAP = 56
  const ROW_W = 3000
  // 1. Each cluster's own layout.
  const inner = []
  for (const st of streams) {
    const members = ids.filter((id) => streamIdOf(id) === st.id)
    if (!members.length) continue
    const own = edges.filter(([a, b]) => members.includes(a) && members.includes(b))
    const l = layout(members, own, box, { node: 22, rank: 56 })
    inner.push({ st, members, l, w: l.w + 2 * PAD - 48, h: l.h + CLUSTER_HEAD + PAD - 48 })
  }
  // 2. Foundations first: rank clusters by the longest chain of cluster-to-cluster links.
  const cEdges = new Set(edges.map(([a, b]) => [streamIdOf(a), streamIdOf(b)]).filter(([a, b]) => a !== b).map(([a, b]) => `${a}>${b}`))
  const rank = {}
  const rankOf = (c, seen = new Set()) => {
    if (rank[c] !== undefined) return rank[c]
    if (seen.has(c)) return 0
    seen.add(c)
    let r = 0
    for (const k of cEdges) {
      const [a, b] = k.split('>')
      if (b === c) r = Math.max(r, rankOf(a, seen) + 1)
    }
    return (rank[c] = r)
  }
  inner.sort((a, b) => rankOf(a.st.id) - rankOf(b.st.id) || (a.st.order ?? 99) - (b.st.order ?? 99))
  // 3. Shelf packing into rows.
  const pos = {}
  const clusters = []
  let x = 40
  let y = 40
  let rowH = 0
  let width = 0
  for (const c of inner) {
    if (x > 40 && x + c.w > ROW_W) {
      x = 40
      y += rowH + GAP
      rowH = 0
    }
    const ox = x + PAD - 24
    const oy = y + CLUSTER_HEAD - 24
    for (const id of c.members) pos[id] = [r1(c.l.pos[id][0] + ox), r1(c.l.pos[id][1] + oy)]
    clusters.push({ id: c.st.id, name: c.st.name, line: c.st.line ?? '', hue: c.st.hue, x: r1(x), y: r1(y), w: r1(c.w), h: r1(c.h), members: c.members.length })
    x += c.w + GAP
    rowH = Math.max(rowH, c.h)
    width = Math.max(width, x)
  }
  return { pos, w: r1(width), h: r1(y + rowH + 40), clusters }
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

/**
 * True when every concept of the map names the written lessons that teach it (`lessons` on the
 * node). The book is then the whole subject: its own chapter order holds and no zone is left over.
 */
function bookTeachesMap(s, book) {
  const nodes = s.nodes ?? []
  return nodes.length > 0 && nodes.every((n) => n.lessons?.length && n.lessons.every((l) => lessonAt(book, l)))
}
/** A lesson named on the map: of the subject's own book, or "sql/having" of another one. */
const lessonAt = (book, l) => (l.includes('/') ? bookOf(l.split('/')[0])?.lessons[l.split('/')[1]] : book.lessons[l])

/** The zone most of a chapter's concepts sit in (the earlier one on a tie), from those named lessons. */
function zoneTaughtBy(s, ch) {
  const count = new Map()
  for (const n of s.nodes ?? []) if (n.lessons.some((l) => ch.lessons.includes(l) || ch.shared?.includes(l))) count.set(n.zone, (count.get(n.zone) ?? 0) + 1)
  return [...count].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0]
}

function buildSubject(s, dsa) {
  const chapters = []
  const chEdges = []
  if (s.engine === 'engineering') {
    // The modules in study order, each leading to the next.
    for (const m of s.modules) chapters.push({ id: m.id, title: m.title, written: m.lessons.length > 0, lessons: m.lessons })
    for (let i = 1; i < chapters.length; i++) chEdges.push([chapters[i - 1].id, chapters[i].id])
  } else if (s.engine === 'dsa') {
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
    const whole = Boolean(notes) && bookTeachesMap(s, notes.book)
    if (notes) {
      notes.book.chapters.forEach((ch, i) => {
        // A chapter past the syllabus, with no concept on the map, belongs to no zone: it follows the chapter before it.
        const extra = whole && ch.lessons.every((l) => notes.book.lessons[l]?.scope === 'beyond') && zoneTaughtBy(s, ch) === undefined
        const zone = extra ? 2000 + i : ((whole ? zoneTaughtBy(s, ch) : undefined) ?? zoneForChapter(s, notes.book, ch, i))
        items.push({
          zone,
          order: i,
          chapter: {
            id: ch.id,
            title: ch.title,
            written: true,
            lessons: [...ch.lessons.map((lid) => [notes.id, lid]), ...(ch.shared ?? []).map((ref) => ref.split('/'))]
              .map(([sub, lid]) => ({ sub, ...bookOf(sub)?.lessons[lid] }))
              .filter((l) => l.id)
              .map((l) => ({
                id: l.id,
                title: l.title,
                // A lesson of another subject shown in this chapter keeps its own address and progress.
                href: `/courses/${l.sub}/${l.id}${l.sub === notes.id ? '' : `?in=${notes.id}`}`,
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
      if (whole || covered.has(z.level)) continue
      items.push({ zone: z.level, order: 1000 + z.level, chapter: { id: `z${z.level}`, title: z.name, written: false, lessons: conceptLessons(z.level) } })
    }
    items.sort((a, b) => (whole ? 0 : a.zone - b.zone) || a.order - b.order)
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

  // Subject links: the reviewed prerequisites (content/courses/prereqs.json),
  // each with its reason. Concept-level cross references are too loose for the
  // map (they linked e.g. DSA to Discrete Maths); owner's rule, 2026-12.
  const prereqs = JSON.parse(fs.readFileSync(path.join(root, 'content/courses/prereqs.json'), 'utf8')).links
  let sEdges = []
  for (const [a, b] of prereqs) {
    if (!ids.has(a) || !ids.has(b)) throw new Error(`prereqs.json: unknown subject in ${a} → ${b}`)
    sEdges.push([a, b])
  }
  sEdges = uniqEdges(transitiveReduction([...ids], uniqEdges(sEdges)))

  // Subjects sit in clusters of related subjects (their streams), each drawn as
  // an outlined area with its name and a line (owner, 2026-12). dagre lays the
  // clusters out as compound nodes, so related subjects really sit together.
  const big = clusteredLayout([...ids], sEdges, SUBJECT)
  const out = {
    version: 1,
    note: 'Generated by scripts/courses/build-tree.mjs — do not edit by hand.',
    box: { subject: SUBJECT, chapter: CHAPTER },
    size: { w: big.w, h: big.h },
    links: sEdges,
    streams: streams.map((s) => ({ id: s.id, name: s.name, hue: s.hue, line: s.line ?? '' })),
    clusters: big.clusters,
    // Course tracks (content/courses/tracks.json): the GATE papers' subjects.
    tracks: readJson('content/courses/tracks.json').tracks.map((t) => {
      for (const id of t.subjects) if (!ids.has(id)) throw new Error(`tracks.json: unknown subject ${id} in ${t.id}`)
      return { id: t.id, name: t.name, line: t.line, subjects: t.subjects }
    }),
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
      soon: s.soon,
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

const tree = build()
const json = JSON.stringify(tree, null, 1) + '\n'
/** The site sidebar's list under Courses: every subject with written lessons (How Software Works has its own row, nav.ts). */
const MENU = path.join(root, 'client/src/components/shell/courses.gen.ts')
const menu = `/* Made by scripts/courses/build-tree.mjs (npm run courses:tree): do not edit. */
export const WRITTEN_COURSES: readonly { id: string; label: string }[] = [
${tree.subjects
  .filter((s) => s.written > 0 && s.id !== 'engineering')
  .map((s) => `  { id: '${s.id}', label: ${JSON.stringify(s.id === 'dsa' ? 'DSA' : s.name)} },`)
  .join('\n')}
]
`
if (process.argv.includes('--check')) {
  const now = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : ''
  if (now !== json || !fs.existsSync(MENU) || fs.readFileSync(MENU, 'utf8') !== menu) {
    console.error('content/courses/_tree.json or client/src/components/shell/courses.gen.ts is out of date: run node scripts/courses/build-tree.mjs')
    process.exit(1)
  }
  console.log('courses tree is current')
} else {
  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  fs.writeFileSync(OUT, json)
  fs.writeFileSync(MENU, menu)
  const t = JSON.parse(json)
  console.log(`wrote ${path.relative(root, OUT)}: ${t.subjects.length} subjects, ${t.links.length} subject links, ${t.subjects.reduce((n, s) => n + s.chapters.length, 0)} chapters, ${t.subjects.reduce((n, s) => n + s.lessons, 0)} lessons, ${(json.length / 1024).toFixed(0)} KB`)
}
