import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Files, JSON and CSV: a path in its parts, what each way of opening does to
 * the old text, a value on its way to JSON and back, and a comma that does not cut.
 */

/* ───────────── A path in its parts ───────────── */

export const parts: Algorithm = {
  id: 'pl-py-fil-path',
  title: 'A path is more than a text',
  blurb: 'A Path knows its parts: the folder, the name, the ending.',
  legend: { window: 'asked for', active: 'joined on' },
  inputs: [{ name: 'p', label: 'Path', type: 'string', default: 'data/2026/marks.csv', hint: 'two or three parts' }],
  random: () => ({ p: ['data/2026/marks.csv', 'photos/goa.jpg', 'src/shop/main.py'][rint(0, 2)] }),
  code: {},
  run: (inp) => {
    let p = String(inp.p ?? '').split('/').map((x) => x.replace(/[^\w.-]/g, '').slice(0, 12)).filter((x) => x && x !== '.' && x !== '..').slice(-3)
    if (p.length < 2 || !/^[^.]+.*\.\w+$/.test(p[p.length - 1])) p = ['data', '2026', 'marks.csv']
    const file = p[p.length - 1]
    const dot = file.lastIndexOf('.')
    const n = p.length
    return trace((t) => {
      const A = t.array('p', [p[0]], { label: 'the path', index: false, capacity: n })
      t.step('start', `One folder: ${p[0]}.`)
      for (let i = 1; i < n; i++) {
        A.clear()
        A.push(p[i])
        A.role(i, 'active')
        t.step('join', `/ joins ${p[i]} on. Python puts in the right separator for this computer.`)
      }
      A.clear()
      A.range([{ from: n - 1, to: n - 1, role: 'window', label: 'name' }])
      t.print(file)
      t.step('name', `.name is the last part: ${file}.`)
      t.ask({ q: '.suffix is the ending. What exactly?', answer: file.slice(dot), wrong: [file.slice(dot + 1), file.slice(0, dot)], why: 'The point belongs to the ending.' })
      t.print(`${file.slice(0, dot)} ${file.slice(dot)}`)
      t.step('ending', `.stem is ${file.slice(0, dot)}, and .suffix is ${file.slice(dot)}, with its point.`)
      A.range([{ from: 0, to: n - 2, role: 'window', label: 'parent' }])
      t.print(p.slice(0, -1).join('/'))
      t.step('parent', `.parent is everything in front: ${p.slice(0, -1).join('/')}. It is a Path again.`)
      A.range([])
      t.step('after', 'All this only looked at the name. The file does not have to exist.')
    })
  },
}

/* ───────────── What opening does ───────────── */

export const modes: Algorithm = {
  id: 'pl-py-fil-modes',
  title: 'w starts again, a goes on',
  blurb: 'The letter in open decides what happens to the text that is already there.',
  legend: { active: 'written now', removed: 'wiped out' },
  inputs: [{ name: 'm', label: 'Open with', type: 'string', default: 'w a w', hint: 'w or a, up to 4' }],
  random: () => ({ m: ['w a w', 'a a w', 'w w a', 'w a a'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    let m = [...String(inp.m ?? '').toLowerCase()].filter((c) => c === 'w' || c === 'a').slice(0, 4)
    if (!m.length) m = ['w', 'a', 'w']
    const texts = ['tea', 'bus', 'pen', 'egg']
    return trace((t) => {
      const M = t.array('m', m, { label: 'mode', index: false })
      const F = t.array('f', [], { label: 'lines in the file', index: false, capacity: m.length })
      t.step('start', 'There is no file yet. Both w and a make one if it is missing.')
      const at = Math.max(m.indexOf('w', 1), 0)
      m.forEach((c, i) => {
        M.clear().role(i, 'compare')
        F.clear()
        if (i === at && i > 0) t.ask({ q: `The file has ${F.length} line${F.length === 1 ? '' : 's'}. After "w" and one line?`, answer: '1 line', wrong: [`${F.length + 1} lines`, `${F.length + 2} lines`], why: 'w empties the file at the moment of opening, even before you write.' })
        else if (at === 0 && i === m.length - 1 && i > 0) t.ask({ q: 'Open with "a" and write one line. How many now?', answer: `${F.length + 1} lines`, wrong: ['1 line'], why: 'a keeps what is there and writes behind it.' })
        if (c === 'w' && F.length) {
          const had = F.length
          while (F.length) F.remove(0)
          t.step('wipe', `open(…, "w") wipes out ${had === 1 ? 'the old line' : `the ${had} old lines`} at once.`)
        }
        F.push(texts[i])
        F.role(F.length - 1, 'active')
        t.step('write', c === 'w' ? `Then ${texts[i]} is written, as the first line.` : `"a" keeps the old text. ${texts[i]} goes to the end.`)
      })
      M.clear()
      F.clear()
      t.print(F.values().join(' '))
      t.step('after', `What is left: ${F.values().join(', ')}. To keep a diary, use a.`)
    })
  },
}

/* ───────────── To JSON and back ───────────── */

export const json: Algorithm = {
  id: 'pl-py-fil-json',
  title: 'There and back again',
  blurb: 'JSON has fewer kinds of values than Python. Some come back changed.',
  legend: { active: 'turned now', compare: 'came from here', found: 'came back changed' },
  inputs: [
    { name: 'w', label: 'Name', type: 'string', default: 'Asha', hint: 'up to 6 letters' },
    { name: 'a', label: 'Marks, a tuple', type: 'array', default: '80 91', maxLen: 2 },
  ],
  random: () => ({ w: ['Asha', 'Ravi', 'Zoya'][rint(0, 2)], a: `${rint(40, 99)} ${rint(40, 99)}` }),
  code: {},
  run: (inp) => {
    const w = String(inp.w ?? '').replace(/[^a-z]/gi, '').slice(0, 6) || 'Asha'
    const got = Array.isArray(inp.a) && inp.a.length ? (inp.a as number[]).slice(0, 2) : [80, 91]
    const a = got.length === 2 ? got : [got[0], 91]
    const rows = [
      { k: 'name', py: `'${w}'`, js: `"${w}"`, back: `'${w}'`, say: 'Text gets double quotes. JSON knows no others.' },
      { k: 'ok', py: 'True', js: 'true', back: 'True', say: 'True is written small.' },
      { k: 'note', py: 'None', js: 'null', back: 'None', say: 'None is called null.' },
      { k: 'marks', py: `(${a.join(', ')})`, js: `[${a.join(', ')}]`, back: `[${a.join(', ')}]`, say: 'JSON has no tuples, so it becomes a list.' },
    ]
    return trace((t) => {
      const G = t.grid('g', rows.map((r) => [r.py, '', '']), { rowLabels: rows.map((r) => r.k), colLabels: ['Python', 'JSON', 'back'] })
      t.step('start', 'A dict with four values. dumps goes through them one by one.')
      rows.forEach((r, i) => {
        G.clear().set(i, 1, r.js)
        G.role(i, 0, 'compare').role(i, 1, 'active')
        t.step('dump', r.say)
      })
      t.ask({ q: 'loads reads it back. What is marks now?', answer: 'A list', wrong: ['A tuple', 'A text'], why: 'The JSON says [ ], and nobody wrote down that it was a tuple once.' })
      G.clear()
      rows.forEach((r, i) => G.set(i, 2, r.back))
      G.role(3, 2, 'found')
      t.step('load', 'Three came back as they were. The tuple came back as a list.')
    })
  },
}

/* ───────────── A comma inside quotes ───────────── */

export const quotes: Algorithm = {
  id: 'pl-py-fil-csv',
  title: 'Not every comma cuts',
  blurb: 'In a CSV file, a comma between quotes belongs to the text.',
  legend: { compare: 'the comma', active: 'one field', window: 'inside quotes' },
  inputs: [{ name: 's', label: 'Line', type: 'string', default: 'Om,"Goa, IN",9', hint: 'up to 14 characters' }],
  random: () => ({ s: ['Om,"Goa, IN",9', 'pen,"A, B",5', 'a,b,"c,d"', 'tea,milk,20'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    let s = String(inp.s ?? '').replace(/[\\']/g, '').slice(0, 14)
    if (!s.includes(',') || (s.match(/"/g) ?? []).length % 2) s = 'Om,"Goa, IN",9'
    const c = [...s]
    const inq: boolean[] = []
    let q = false
    c.forEach((x) => {
      if (x === '"') q = !q
      inq.push(q || x === '"')
    })
    const zones: { from: number; to: number; role: 'window' }[] = []
    c.forEach((_, i) => inq[i] && (i && inq[i - 1] && zones.length ? (zones[zones.length - 1].to = i) : zones.push({ from: i, to: i, role: 'window' })))
    const fields: string[] = ['']
    c.forEach((x, i) => (x === ',' && !inq[i] ? fields.push('') : x !== '"' && (fields[fields.length - 1] += x)))
    const naive = s.split(',').length
    const commas = c.flatMap((x, i) => (x === ',' ? [i] : []))
    return trace((t) => {
      const A = t.array('s', c.map((x) => (x === ' ' ? '␣' : x)), { label: 'one line of the file', dense: true, index: false })
      const F = t.array('f', [], { label: 'fields', index: false, capacity: fields.length })
      t.step('start', 'csv.reader goes through the line and looks for commas.')
      A.range(zones)
      let k = 0
      const inside = commas.find((i) => inq[i])
      for (const i of commas) {
        A.clear().role(i, 'compare')
        F.clear()
        if (i === (inside ?? commas[0])) t.ask({ q: inside === undefined ? 'Does this comma cut?' : 'This comma stands between quotes. Does it cut?', answer: inside === undefined ? 'Yes' : 'No', wrong: [inside === undefined ? 'No' : 'Yes'], why: inside === undefined ? 'It stands outside of all quotes.' : 'Between quotes, a comma is part of the text.' })
        if (inq[i]) t.step('keep', 'This comma stands between quotes. It is part of the text, so no cut.')
        else {
          F.push(fields[k++].trim() || '␣')
          F.role(k - 1, 'active')
          t.step('cut', `A comma outside of quotes. The field ${k === 1 ? 'before it' : 'since the last cut'} is ${fields[k - 1] || 'empty'}.`)
        }
      }
      A.clear()
      F.clear()
      F.push(fields[k].trim() || '␣')
      F.role(k, 'active')
      t.print(String(fields.length))
      t.step('end', `The line is over: ${fields.length} fields.${naive === fields.length ? '' : ` split(",") would make ${naive} pieces out of it.`}`)
    })
  },
}

export const algorithms: Algorithm[] = [parts, modes, json, quotes]
