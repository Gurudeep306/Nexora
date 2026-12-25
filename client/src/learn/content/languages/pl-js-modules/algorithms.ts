import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { oneOf, whole } from '../own'
import { stories } from './stories'

/*
 * Modules: a name that stays tied to its file, the walk up the folders, which
 * of the two systems a file uses, and the order in which files run.
 */

/* ───────────── A living name ───────────── */

export const live: Algorithm = {
  id: 'pl-js-mod-live',
  title: 'An imported name is a window',
  blurb: 'import copies nothing. It lets you look at a variable in another file.',
  legend: { active: 'changed now', compare: 'seen through the window' },
  inputs: [
    { name: 's', label: 'n at first', type: 'number', default: '0', min: 0, max: 50 },
    { name: 'k', label: 'add', type: 'number', default: '5', min: 1, max: 40 },
  ],
  random: () => ({ s: String(rint(0, 50)), k: String(rint(1, 40)) }),
  code: {},
  run: (inp) => {
    const s = whole(inp.s, 0, 50)
    const k = whole(inp.k, 1, 40)
    return trace((t) => {
      const G = t.grid('g', [[''], [''], ['']], { rowLabels: ['count.mjs: n', 'main.mjs: n', 'main.mjs: copy'], colLabels: ['value'], dense: true })
      G.set(0, 0, s)
      G.set(1, 0, s)
      G.role(1, 0, 'compare')
      t.step('open', 'main imports n. It gets no value of its own, but a view of the n over there.')
      G.clear()
      G.set(2, 0, s)
      G.role(2, 0, 'active')
      t.step('copy', `copy is a variable of main. It gets the ${s} that n has now.`)
      t.ask({ q: `add(${k}) raises n. What will be printed?`, answer: `${s + k} ${s}`, wrong: [`${s} ${s}`, `${s + k} ${s + k}`], why: 'The import follows the change, the copy does not.' })
      G.clear()
      G.set(0, 0, s + k)
      G.set(1, 0, s + k)
      G.role(0, 0, 'active')
      G.role(1, 0, 'compare')
      t.step('add', 'add runs in its own file and changes n there. main sees it at once.')
      G.clear()
      t.print(`${s + k} ${s}`)
      t.step('after', 'n = 7 in main would be an error. Through the window you may look, but not touch.')
    })
  },
}

/* ───────────── The walk up ───────────── */

const PLACES = ['/shop/src/app', '/shop/src', '/shop', 'nowhere'] as const

export const walk: Algorithm = {
  id: 'pl-js-mod-walk',
  title: 'Where does Node find "tea"?',
  blurb: 'A bare name is looked for in node_modules, folder by folder, upwards.',
  legend: { active: 'found', compare: 'looking here', dim: 'not here' },
  inputs: [{ name: 'at', label: 'tea is installed in', type: 'string', default: '/shop', hint: '/shop/src/app, /shop/src, /shop or nowhere' }],
  random: () => ({ at: PLACES[rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const at = oneOf(inp.at, PLACES)
    const dirs = PLACES.slice(0, 3)
    return trace((t) => {
      const G = t.grid('g', dirs.map(() => ['']), { rowLabels: [...dirs], colLabels: ['tea?'], dense: true })
      t.step('start', 'A file in /shop/src/app says: import "tea". There is no path in front, so it is a package.')
      const want = at === 'nowhere' ? 'Nowhere' : `In ${at}`
      t.ask({ q: `tea is ${at === 'nowhere' ? 'not installed' : `in ${at}`}. How many folders are looked at?`, answer: String(at === 'nowhere' ? 3 : dirs.indexOf(at) + 1), wrong: ['1', '2', '3'].filter((x) => x !== String(at === 'nowhere' ? 3 : dirs.indexOf(at) + 1)), why: `It starts beside the file and goes up. ${want === 'Nowhere' ? 'It is in none of them.' : 'The first find counts.'}` })
      for (const [i, d] of dirs.entries()) {
        G.clear()
        if (d === at) {
          G.set(i, 0, 'yes')
          G.role(i, 0, 'active')
          t.print(`${d}/node_modules/tea`)
          t.step('found', `${d} has a node_modules with tea in it. The search is over.`)
          return
        }
        G.set(i, 0, 'no')
        G.role(i, 0, 'compare')
        t.step('up', `${d}/node_modules/tea does not exist. One folder up.`)
      }
      G.clear()
      t.print('not found')
      t.step('found', 'There is nothing left above. ERR_MODULE_NOT_FOUND: did you run npm install?')
    })
  },
}

/* ───────────── Which system? ───────────── */

const NAMES = ['cart.js', 'cart.mjs', 'cart.cjs'] as const
const TYPES = ['module', 'commonjs'] as const

export const which: Algorithm = {
  id: 'pl-js-mod-which',
  title: 'import or require?',
  blurb: 'Node decides by the ending. For .js it asks package.json.',
  legend: { active: 'decides', compare: 'asked' },
  inputs: [
    { name: 'name', label: 'File', type: 'string', default: 'cart.js', hint: 'cart.js, cart.mjs or cart.cjs' },
    { name: 'type', label: '"type"', type: 'string', default: 'module', hint: 'module or commonjs' },
  ],
  random: () => ({ name: NAMES[rint(0, 2)], type: TYPES[rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const name = oneOf(inp.name, NAMES)
    const type = oneOf(inp.type, TYPES)
    const mode = name === 'cart.mjs' || (name === 'cart.js' && type === 'module') ? 'import' : 'require'
    return trace((t) => {
      const G = t.grid('g', [['', ''], ['', ''], ['', '']], { rowLabels: ['.mjs?', '.cjs?', '"type"?'], colLabels: ['answer', 'use'], dense: true })
      t.step('start', `The file is ${name}, and package.json says "type": "${type}".`)
      t.ask({ q: `What does ${name} have to use?`, answer: mode, wrong: [mode === 'import' ? 'require' : 'import', 'Both work'], why: name === 'cart.js' ? 'For .js, the type in package.json decides.' : 'This ending says it all. package.json is not even asked.' })
      const row = (i: number, tag: string, answer: string, use: string, note: string) => {
        G.clear()
        G.set(i, 0, answer)
        G.set(i, 1, use)
        G.role(i, 0, use ? 'active' : 'compare')
        if (use) t.print(use)
        t.step(tag, note)
      }
      if (name === 'cart.mjs') return row(0, 'mjs', 'yes', 'import', 'm is for module. This file uses import and export, wherever it lies.')
      row(0, 'mjs', 'no', '', 'The ending is not .mjs. Next question.')
      if (name === 'cart.cjs') return row(1, 'cjs', 'yes', 'require', 'c is for CommonJS, the older system. This file uses require.')
      row(1, 'cjs', 'no', '', 'Not .cjs either. So the ending says nothing.')
      row(2, type === 'module' ? 'type' : 'old', type, mode, type === 'module' ? '"type": "module" makes every .js file here a module with import.' : 'Without "type": "module", a .js file is meant for require.')
    })
  },
}

/* ───────────── Who runs first ───────────── */

export const order: Algorithm = {
  id: 'pl-js-mod-order',
  title: 'Who runs first?',
  blurb: 'A file runs only when all the files it needs have run.',
  legend: { active: 'runs now', compare: 'has to wait' },
  inputs: [{ name: 'x', label: 'a needs', type: 'string', default: 'c', hint: 'b or c' }],
  random: () => ({ x: ['b', 'c'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const x = oneOf(inp.x, ['b', 'c'] as const)
    const done = x === 'c' ? ['c', 'a', 'b', 'main'] : ['b', 'a', 'main']
    return trace((t) => {
      const rows = ['main', 'a', 'b', 'c']
      const needs: Record<string, string> = { main: 'a b', a: x, b: '', c: '' }
      const G = t.grid('g', rows.map((r) => [needs[r], '']), { rowLabels: rows, colLabels: ['needs', 'ran'], dense: true })
      t.step('start', 'Before anything runs, all files are read. Now it is known who needs whom.')
      t.ask({ q: 'What is printed first?', answer: done[0], wrong: ['main', 'a'], why: `main needs a, and a needs ${x}. So ${x} has to run first.` })
      G.role(0, 0, 'compare')
      t.step('line', 'The first line of main prints. But it has to wait: imports always come first, wherever they stand.')
      done.forEach((m, i) => {
        G.clear()
        G.set(rows.indexOf(m), 1, i + 1)
        G.role(rows.indexOf(m), 1, 'active')
        t.print(m)
        t.step(m === 'main' ? 'line' : m, i === 0 ? `${m} needs nobody. It runs first.` : m === 'main' ? `All it needs is ready. main runs last.${x === 'b' ? ' Nobody needs c, so it is never read.' : ''}` : m === 'a' ? `${x} has run, so a can run.${x === 'b' ? ' b is not run again.' : ''}` : 'Next in the list of main: b.')
      })
    })
  },
}

export const algorithms: Algorithm[] = [...stories, live, walk, which, order]
