import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { typed, wholes } from '../own'
import { stories } from './stories'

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
  inputs: [{ name: 'p', label: 'Path', type: 'string', default: 'data/2026/may.csv', hint: 'two or three parts' }],
  random: () => ({ p: ['data/2026/may.csv', 'photos/goa.jpg', 'src/shop/main.py'][rint(0, 2)] }),
  code: {},
  run: (inp) => {
    const p = typed(inp.p, /^([\w-]{1,12}\/){1,2}[\w-]{1,8}\.\w{1,4}$/, 'Type one or two folders and a file, like data/2026/may.csv.').split('/')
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
    const m = typed(inp.m, /^[wa](\s+[wa]){0,3}$/, 'Type w or a, up to 4 of them, with spaces.').split(/\s+/)
    const texts = ['tea', 'bus', 'pen', 'egg']
    return trace((t) => {
      const G = t.grid('g', m.map((c) => [c, '']), { colLabels: ['mode', 'in the file'] })
      t.step('start', 'There is no file yet. Both w and a make one if it is missing.')
      const at = Math.max(m.indexOf('w', 1), 0)
      let f: string[] = []
      const show = (i: number, role: 'active' | 'removed') => {
        G.clear()
        G.role(i, 0, 'compare')
        G.set(i, 1, f.join(' ') || 'empty')
        G.role(i, 1, role)
      }
      m.forEach((c, i) => {
        if (i === at && i > 0) t.ask({ q: `The file has ${f.length} line${f.length === 1 ? '' : 's'}. After "w" and one line?`, answer: '1 line', wrong: [`${f.length + 1} lines`, `${f.length + 2} lines`], why: 'w empties the file at the moment of opening, even before you write.' })
        else if (at === 0 && i === m.length - 1 && i > 0) t.ask({ q: 'Open with "a" and write one line. How many now?', answer: `${f.length + 1} lines`, wrong: ['1 line'], why: 'a keeps what is there and writes behind it.' })
        if (c === 'w' && f.length) {
          const had = f.length
          f = []
          show(i, 'removed')
          t.step('wipe', `open(…, "w") wipes out ${had === 1 ? 'the old line' : `the ${had} old lines`} at once.`)
        }
        f.push(texts[i])
        show(i, 'active')
        t.step('write', c === 'w' ? `Then ${texts[i]} is written, as the first line.` : `"a" keeps the old text. ${texts[i]} goes to the end.`)
      })
      G.clear()
      f.forEach((x) => t.print(x))
      t.step('after', `What is left: ${f.join(', ')}. To keep a diary, use a.`)
    })
  },
}

/* ───────────── To JSON and back ───────────── */

export const json: Algorithm = {
  id: 'pl-py-fil-json',
  title: 'There and back again',
  blurb: 'JSON has fewer kinds of values than Python. Some come back changed.',
  legend: { active: 'turned now', compare: 'came from here', pick: 'came back changed' },
  inputs: [
    { name: 'w', label: 'Name', type: 'string', default: 'Asha', hint: 'up to 6 letters' },
    { name: 'a', label: 'Marks out of 10', type: 'array', default: '8 9', maxLen: 2 },
  ],
  random: () => ({ w: ['Asha', 'Ravi', 'Zoya'][rint(0, 2)], a: `${rint(1, 9)} ${rint(1, 9)}` }),
  code: {},
  run: (inp) => {
    const w = typed(inp.w, /^[a-z]{1,6}$/i, 'Type a name of 1 to 6 English letters.')
    const a = wholes(inp.a, 2, 2, 0, 10)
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
      G.role(3, 2, 'pick')
      t.step('load', 'Three came back as they were. The tuple came back as a list.')
    })
  },
}

/* ───────────── A comma inside quotes ───────────── */

export const quotes: Algorithm = {
  id: 'pl-py-fil-csv',
  title: 'Not every comma cuts',
  blurb: 'In a CSV file, a comma between quotes belongs to the text.',
  legend: { compare: 'the comma', window: 'inside quotes' },
  inputs: [{ name: 's', label: 'Line', type: 'string', default: 'Om,"Goa, IN",9', hint: 'up to 14 characters' }],
  random: () => ({ s: ['Om,"Goa, IN",9', 'pen,"A, B",5', 'a,b,"c,d"', 'tea,milk,20'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^(?=.{1,14}$)("[^"]+"|[^",]+)(,("[^"]+"|[^",]+))+$/, 'Type up to 14 characters: fields with commas between them, and quotes only around a whole field.')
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
      t.step('start', 'csv.reader goes through the line and looks for commas.')
      A.range(zones)
      let k = 0
      const inside = commas.find((i) => inq[i])
      for (const i of commas) {
        A.clear().role(i, 'compare')
        if (i === (inside ?? commas[0])) t.ask({ q: inside === undefined ? 'Does this comma cut?' : 'This comma stands between quotes. Does it cut?', answer: inside === undefined ? 'Yes' : 'No', wrong: [inside === undefined ? 'No' : 'Yes'], why: inside === undefined ? 'It stands outside of all quotes.' : 'Between quotes, a comma is part of the text.' })
        if (inq[i]) t.step('keep', 'This comma stands between quotes. It is part of the text, so no cut.')
        else {
          k++
          t.step('cut', `A comma outside of quotes. The field ${k === 1 ? 'before it' : 'since the last cut'} is ${fields[k - 1]}.`)
        }
      }
      A.clear()
      fields.forEach((x) => t.print(x))
      t.step('end', `${fields.length} fields.${naive === fields.length ? '' : ` split(",") would make ${naive} pieces.`}`)
    })
  },
}

export const algorithms: Algorithm[] = [...stories, parts, modes, json, quotes]
