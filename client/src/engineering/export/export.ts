/*
  Export (ENGINES.md §9): a learner's product as a normal folder that runs
  under Node on their own computer.

    public/…            the pages, as written
    server.js, …        the server, with `nexora:server` pointed at a plain file
    nexora-server.js    the course's framework (the Sandbox's server.js, unchanged)
    main.js             serves public/ first, everything else to the server
    schema.json         the stores the server uses
    tests/smoke.test.js the server starts and serves the first page
    package.json        `npm start`, `npm test`; no dependencies
    README.md           how to run it and put it online

  The README is English for now (IDEAS.md). `zip()` packs the files as a ZIP
  archive with no compression (the "stored" method of the ZIP format), which
  every unzip tool opens.
*/
import type { Project } from '../engines/preview/bridge.ts'
import { TEMPLATE_FILES } from './template.ts'

/** the stores a server's code opens with store('name') */
export function storesOf(files: Record<string, string>): string[] {
  const names = new Set<string>()
  for (const [path, src] of Object.entries(files)) {
    if (path.startsWith('public/') || !path.endsWith('.js')) continue
    for (const m of src.matchAll(/\bstore\s*\(\s*(['"`])([^'"`]+)\1\s*\)/g)) names.add(m[2])
  }
  return [...names].sort()
}

/** the folder's files, by path */
export function exportProject(project: Project, opts: { name: string; date: string; frameworkSource: string }): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [path, src] of Object.entries(project.files)) {
    if (path.includes('..') || path.startsWith('/')) throw new Error(`export: "${path}" is not a path inside the project`)
    out[path] = path.endsWith('.js') && !path.startsWith('public/') ? src.replace(/(['"])nexora:server\1/g, "'./nexora-server.js'") : src
  }
  if (!('server.js' in out)) throw new Error('export: the project has no server.js')
  out['nexora-server.js'] = opts.frameworkSource
  for (const [path, src] of Object.entries(TEMPLATE_FILES)) out[path] = src.replace(/\{\{name\}\}/g, opts.name).replace(/\{\{date\}\}/g, opts.date)
  out['schema.json'] = JSON.stringify({ stores: storesOf(project.files).map((name) => ({ name, key: 'id' })) }, null, 2) + '\n'
  const slug = opts.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-app'
  out['package.json'] = JSON.stringify({ name: slug, version: '1.0.0', private: true, type: 'module', scripts: { start: 'node main.js', test: 'node --test tests/' }, engines: { node: '>=22' } }, null, 2) + '\n'
  return out
}

// ---------------------------------------------------------------- ZIP (stored)

const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

/** CRC-32 as ZIP uses it (the IEEE polynomial, reflected) */
export function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

/** a ZIP archive of text files, in path order, under one folder; stored (no compression), UTF-8 names */
export function zip(files: Record<string, string>, folder: string, date = { y: 2026, m: 1, d: 1 }): Uint8Array {
  const enc = new TextEncoder()
  const parts: Uint8Array[] = []
  const central: Uint8Array[] = []
  let offset = 0
  // MS-DOS date and time (the time is 00:00)
  const dosDate = ((date.y - 1980) << 9) | (date.m << 5) | date.d
  const u16 = (v: DataView, at: number, n: number) => v.setUint16(at, n, true)
  const u32 = (v: DataView, at: number, n: number) => v.setUint32(at, n, true)
  for (const path of Object.keys(files).sort()) {
    const name = enc.encode(`${folder}/${path}`)
    const data = enc.encode(files[path])
    const crc = crc32(data)
    const local = new Uint8Array(30 + name.length)
    const lv = new DataView(local.buffer)
    u32(lv, 0, 0x04034b50)
    u16(lv, 4, 20) // version needed: 2.0
    u16(lv, 6, 0x0800) // flags: UTF-8 names
    u16(lv, 8, 0) // method: stored
    u16(lv, 10, 0)
    u16(lv, 12, dosDate)
    u32(lv, 14, crc)
    u32(lv, 18, data.length)
    u32(lv, 22, data.length)
    u16(lv, 26, name.length)
    u16(lv, 28, 0)
    local.set(name, 30)
    const entry = new Uint8Array(46 + name.length)
    const cv = new DataView(entry.buffer)
    u32(cv, 0, 0x02014b50)
    u16(cv, 4, 20)
    u16(cv, 6, 20)
    u16(cv, 8, 0x0800)
    u16(cv, 10, 0)
    u16(cv, 12, 0)
    u16(cv, 14, dosDate)
    u32(cv, 16, crc)
    u32(cv, 20, data.length)
    u32(cv, 24, data.length)
    u16(cv, 28, name.length)
    u32(cv, 42, offset)
    entry.set(name, 46)
    parts.push(local, data)
    central.push(entry)
    offset += local.length + data.length
  }
  const cdSize = central.reduce((s, x) => s + x.length, 0)
  const end = new Uint8Array(22)
  const ev = new DataView(end.buffer)
  u32(ev, 0, 0x06054b50)
  u16(ev, 8, central.length)
  u16(ev, 10, central.length)
  u32(ev, 12, cdSize)
  u32(ev, 16, offset)
  const all = [...parts, ...central, end]
  const out = new Uint8Array(all.reduce((s, x) => s + x.length, 0))
  let at = 0
  for (const x of all) {
    out.set(x, at)
    at += x.length
  }
  return out
}
