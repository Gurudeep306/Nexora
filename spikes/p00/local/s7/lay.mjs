// S7: lay each graph out with dagre and with ELK (layered), then score both the same way:
// edge crossings, bends, drawing area, total edge length, layout time. Writes svg pairs for screenshots.
import fs from 'node:fs'
import dagre from '@dagrejs/dagre'
import ELK from 'elkjs/lib/elk.bundled.js'
const elk = new ELK()
const W = 120, H = 36
const graphs = Object.entries(JSON.parse(fs.readFileSync('designs.json', 'utf8'))).map(([name, edges]) => ({ name, edges, nodes: [...new Set(edges.flat())] }))
const p = JSON.parse(fs.readFileSync('project.json', 'utf8'))
const short = (f) => f.replace(/^src\//, '')
graphs.push({ name: 'Project map (40 real files of src/, 176 imports)', edges: p.edges.map(([a, b]) => [short(a), short(b)]), nodes: p.files.map(short), wide: true })
const now = () => Number(process.hrtime.bigint()) / 1e6
function viaDagre(g) {
  const w = g.wide ? 170 : W, t0 = now()
  const d = new dagre.graphlib.Graph({ multigraph: true }); d.setGraph({ rankdir: 'LR', nodesep: 24, ranksep: 64, marginx: 16, marginy: 16 }); d.setDefaultEdgeLabel(() => ({}))
  for (const n of g.nodes) d.setNode(n, { width: w, height: H })
  g.edges.forEach(([a, b], i) => d.setEdge(a, b, {}, 'e' + i))
  dagre.layout(d)
  const ms = now() - t0
  const nodes = g.nodes.map((n) => { const v = d.node(n); return { id: n, x: v.x - w / 2, y: v.y - H / 2, w, h: H } })
  const edges = d.edges().map((e) => d.edge(e).points.map((q) => [q.x, q.y]))
  return { ms, nodes, edges, W: d.graph().width, H: d.graph().height }
}
async function viaElk(g) {
  const w = g.wide ? 170 : W, t0 = now()
  const r = await elk.layout({ id: 'root', layoutOptions: { 'elk.algorithm': 'layered', 'elk.direction': 'RIGHT', 'elk.edgeRouting': 'ORTHOGONAL', 'elk.spacing.nodeNode': '24', 'elk.layered.spacing.nodeNodeBetweenLayers': '64', 'elk.padding': '[top=16,left=16,bottom=16,right=16]', ...(process.env.ORDER ? { 'elk.layered.cycleBreaking.strategy': 'MODEL_ORDER', 'elk.layered.considerModelOrder.strategy': 'NODES_AND_EDGES' } : {}) },
    children: g.nodes.map((n) => ({ id: n, width: w, height: H })), edges: g.edges.map(([a, b], i) => ({ id: 'e' + i, sources: [a], targets: [b] })) })
  const ms = now() - t0
  const nodes = r.children.map((c) => ({ id: c.id, x: c.x, y: c.y, w, h: H }))
  const edges = r.edges.flatMap((e) => (e.sections || []).map((s) => [[s.startPoint.x, s.startPoint.y], ...(s.bendPoints || []).map((q) => [q.x, q.y]), [s.endPoint.x, s.endPoint.y]]))
  return { ms, nodes, edges, W: r.width, H: r.height }
}
function cross(a, b, c, d) { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0 }
function score(L) {
  const segs = L.edges.map((pl) => pl.slice(1).map((q, i) => [pl[i], q]))
  let crossings = 0
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) for (const s of segs[i]) for (const t of segs[j]) if (cross(s[0], s[1], t[0], t[1])) crossings++
  // edges passing through a box that is not their end (the worst thing for reading a diagram)
  let through = 0
  const hits = (s, n) => { for (let k = 1; k < 20; k++) { const x = s[0][0] + (s[1][0] - s[0][0]) * k / 20, y = s[0][1] + (s[1][1] - s[0][1]) * k / 20; if (x > n.x + 2 && x < n.x + n.w - 2 && y > n.y + 2 && y < n.y + n.h - 2) return true } return false }
  for (const ss of segs) { const ends = [ss[0][0], ss[ss.length - 1][1]]; for (const n of L.nodes) { const own = ends.some((e) => e[0] >= n.x - 1 && e[0] <= n.x + n.w + 1 && e[1] >= n.y - 1 && e[1] <= n.y + n.h + 1); if (!own && ss.some((s) => hits(s, n))) through++ } }
  const bends = L.edges.reduce((k, pl) => k + Math.max(0, pl.length - 2), 0)
  const length = Math.round(segs.flat().reduce((k, [a, b]) => k + Math.hypot(b[0] - a[0], b[1] - a[1]), 0))
  return { crossings, edgeThroughBox: through, bends, area: `${Math.round(L.W)}×${Math.round(L.H)}`, edgeLength: length, layoutMs: +L.ms.toFixed(1) }
}
function svg(L, title) {
  const s = [`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(L.W)}" height="${Math.ceil(L.H) + 24}" viewBox="0 -24 ${Math.ceil(L.W)} ${Math.ceil(L.H) + 24}" font-family="system-ui" font-size="11"><rect x="0" y="-24" width="100%" height="100%" fill="#fff"/><text x="8" y="-8" font-size="13" font-weight="600">${title}</text>`]
  for (const pl of L.edges) s.push(`<polyline points="${pl.map((q) => q.join(',')).join(' ')}" fill="none" stroke="#7b84a3" stroke-width="1.2" marker-end="url(#a)"/>`)
  for (const n of L.nodes) s.push(`<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="6" fill="#eef0f7" stroke="#c5cadb"/><text x="${n.x + n.w / 2}" y="${n.y + n.h / 2 + 4}" text-anchor="middle">${n.id.length > 26 ? '…' + n.id.slice(-25) : n.id}</text>`)
  s.splice(1, 0, '<defs><marker id="a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="#7b84a3"/></marker></defs>')
  return s.join('') + '</svg>'
}
const out = []; let html = '<!doctype html><body style="margin:0;font-family:system-ui;background:#fff">'
for (const g of graphs) {
  await viaElk(g) // warm the JIT once so timing is fair to both
  const a = viaDagre(g), b = await viaElk(g)
  const row = { graph: g.name, nodes: g.nodes.length, edges: g.edges.length, dagre: score(a), elk: score(b) }
  out.push(row); console.log(JSON.stringify(row))
  html += `<section style="display:flex;gap:24px;align-items:flex-start;padding:16px;border-bottom:1px solid #ddd">${svg(a, 'dagre — ' + g.name)}${svg(b, 'ELK layered — ' + g.name)}</section>`
}
fs.writeFileSync(process.env.ORDER ? 'results-order.json' : 'results.json', JSON.stringify(out, null, 1)); fs.writeFileSync(process.env.ORDER ? 'compare-order.html' : 'compare.html', html + '</body>')
