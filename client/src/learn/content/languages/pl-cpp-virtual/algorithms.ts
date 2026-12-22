import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'

/*
 * Virtual functions: which function a call picks, the table behind it drawn
 * as memory, how a derived class fills its table, and why a base class needs
 * a virtual destructor.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── Who decides? ───────────── */

const KINDS = ['Circle', 'Square', 'Star']

export const which: Algorithm = {
  id: 'pl-cpp-vir-which',
  title: 'Who picks the function?',
  blurb: 'Without virtual, the type of the pointer decides. With virtual, the object behind it does.',
  legend: { active: 'used now' },
  inputs: [{ name: 's', label: 'Shapes', type: 'string', default: 'Circle Square', hint: 'Circle, Square, Star' }],
  random: () => ({ s: [KINDS[rint(0, 2)], KINDS[rint(0, 2)]].join(' ') }),
  code: {},
  run: (inp) => {
    let w = String(inp.s ?? '').split(/\s+/).map((x) => KINDS.find((k) => k.toLowerCase() === x.toLowerCase())).filter((x): x is string => !!x).slice(0, 3)
    if (!w.length) w = ['Circle', 'Square']
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      w.forEach((k, i) => S.object(`o${i}`, `a ${k}`, { size: 1 }))
      t.step('start', `${w.length === 1 ? 'One shape' : `${w.length} shapes`} in a list. The list knows only: these are pointers to Shape.`)
      w.forEach((k, i) => {
        S.clear().ref('s', `o${i}`).role('s', 'active')
        t.step('next', `s is a Shape*, and it points to a ${k}.`)
        S.clear().gives('Shape')
        t.print('Shape')
        t.step('plain', 'plain is not virtual. The compiler sees Shape* and takes the function of Shape.')
        if (i === 0) t.ask({ q: `kind is virtual. What does s->kind() give for this ${k}?`, answer: k, wrong: ['Shape', 'Nothing'], why: 'With virtual, the object itself is asked, while the program runs.' })
        S.gives(k)
        t.print(k)
        t.step('kind', `kind is virtual. The object is asked, and it is a ${k}.`)
        S.clear()
        S.gives(k, 'done')
      })
      t.step('after', 'The same line of code did something different for each object. That is polymorphism.')
    })
  },
}

/* ───────────── The table, drawn as memory ───────────── */

export const table: Algorithm = {
  id: 'pl-cpp-vir-table',
  title: 'What a virtual call really does',
  blurb: 'Every object carries the address of a table. The table says where its functions are.',
  legend: { active: 'followed now' },
  inputs: [
    { name: 'a', label: 'Circle: radius', type: 'number', default: '2', min: 1, max: 20 },
    { name: 'b', label: 'Square: side', type: 'number', default: '3', min: 1, max: 20 },
  ],
  random: () => ({ a: String(rint(1, 9)), b: String(rint(1, 9)) }),
  code: {},
  run: (inp) => {
    const r = num(inp.a, 2, 1, 20)
    const side = num(inp.b, 3, 1, 20)
    const val = { c: 3 * r * r, q: side * side }
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('c', 'a Circle', { vptr: '·', r }).object('q', 'a Square', { vptr: '·', side })
      S.object('tc', 'table of Circle', { area: 'Circle::area', name: 'Shape::name' }).far('tc')
      S.object('tq', 'table of Square', { area: 'Square::area', name: 'Shape::name' }).far('tq')
      t.step('tables', 'The compiler makes one table for each class. It lists the virtual functions of that class.')
      S.aim('c', 'vptr', 'tc', null).aim('q', 'vptr', 'tq', null)
      t.step('make', 'Each object gets a hidden pointer to the table of its class. The constructor sets it.')
      for (const [o, tb, k, label] of [['c', 'tc', val.c, 'Circle'], ['q', 'tq', val.q, 'Square']] as const) {
        S.clear().ref('s', o).role('s', 'active')
        t.step('call', `s->area(). s is a Shape*, and nobody knows yet what is behind it. First hop: to the object.`)
        S.clear().aim(o, 'vptr', tb, 'active')
        t.step('vptr', 'Second hop: read the hidden pointer, and go to the table.')
        if (o === 'c') t.ask({ q: 'What is read from the table?', answer: 'The address of Circle::area', wrong: ['The area itself', 'The name of the class', 'A copy of the object'], why: 'The table holds addresses of functions. The function then works out the area.' })
        S.clear().aim(o, 'vptr', tb, null).put(tb, 'area', `${label}::area`, 'active')
        t.step('slot', `Third: area is always the first slot. Here it says ${label}::area.`)
        S.clear().gives(k)
        t.print(String(k))
        t.step('jump', `${label}::area runs, and gives ${k}.`)
        S.clear()
        S.gives(k, 'done')
      }
      t.step('after', 'Two reads from memory, then the call. That is the whole price of virtual.')
    })
  },
}

/* ───────────── A derived class fills its table ───────────── */

export const fill: Algorithm = {
  id: 'pl-cpp-vir-abstract',
  title: 'Fill every slot, and you may make objects',
  blurb: 'The table of a derived class starts as a copy. override replaces a slot; `= 0` leaves one empty.',
  legend: { active: 'filled now', removed: 'empty' },
  inputs: [{ name: 's', label: 'Square overrides', type: 'string', default: 'area name', hint: 'area, name, both or none' }],
  random: () => ({ s: ['area', 'name', 'area name'][rint(0, 2)] }),
  code: {},
  run: (inp) => {
    const s = String(inp.s ?? '').toLowerCase()
    const area = s.includes('area')
    const name = s.includes('name')
    return trace((t) => {
      const S = t.calls('s')
      S.object('b', 'table of Shape', { area: 'empty', name: 'Shape::name' }).put('b', 'area', 'empty', 'removed')
      t.step('base', 'Shape promises an area, but has none itself: `= 0`. Its slot is empty, so there can be no plain Shape.')
      S.clear()
      S.object('d', 'table of Square', { area: 'empty', name: 'Shape::name' })
      t.step('copy', 'The table of Square starts out just like the one of Shape.')
      t.ask({ q: `Square overrides ${area && name ? 'area and name' : area ? 'only area' : name ? 'only name' : 'nothing'}. Can you make a Square?`, answer: area ? 'Yes' : 'No', wrong: [area ? 'No' : 'Yes', 'Only with new'], why: area ? 'No slot is left empty.' : 'The slot of area stays empty, so Square is abstract too.' })
      S.clear()
      if (area) S.put('d', 'area', 'Square::area', 'active')
      t.step('area', area ? 'area is overridden. The empty slot gets a function.' : 'area is not overridden. The slot stays empty.')
      S.clear()
      if (name) S.put('d', 'name', 'Square::name', 'active')
      t.step('name', name ? 'name is overridden as well. Its slot now points to the new one.' : 'name is not overridden. The one of Shape is good enough.')
      S.clear()
      if (!area) S.put('d', 'area', 'empty', 'removed')
      t.step('after', area ? 'Every slot is filled. Square is a complete class.' : 'One slot is empty. The compiler refuses to make a Square.')
    })
  },
}

/* ───────────── The virtual destructor ───────────── */

export const destroy: Algorithm = {
  id: 'pl-cpp-vir-destroy',
  title: 'Deleting through the base',
  blurb: 'delete has to find the right destructor too. It can only do that if the destructor is virtual.',
  legend: { active: 'now', removed: 'left behind' },
  inputs: [{ name: 'a', label: 'Pixels', type: 'array', default: '8 3 5', maxLen: 4 }],
  random: () => ({ a: rarr(rint(2, 4), 1, 9).join(' ') }),
  code: {},
  run: (inp) => {
    const a = (Array.isArray(inp.a) && inp.a.length ? (inp.a as number[]) : [8, 3, 5]).slice(0, 4)
    return trace((t) => {
      const round = (virt: boolean, tag: string) => {
        const S = t.calls(tag)
        S.push('main')
        S.object('o', 'an Image', { pixels: '·' }).object('h', 'its pixels', a).aim('o', 0, 'h', null)
        S.ref('s', 'o')
        t.step(virt ? 'again' : 'start', virt ? 'Now the same once more, and the destructor of Shape is virtual.' : 'An Image owns a block of pixels. s knows it only as a Shape. The destructor is not virtual.')
        if (!virt) {
          t.ask({ q: 'delete s runs. Which destructor is called?', answer: 'Only the one of Shape', wrong: ['Only the one of Image', 'Both of them'], why: 'Not virtual: the type of the pointer decides, and that is Shape*.' })
          S.push('~Shape()').ref('this', 'o').role('this', 'active')
          t.print('Shape gone')
          t.step('shape', 'The pointer says Shape, so only ~Shape runs.')
          S.pop()
          S.clear()
          S.drop('o').set('s', 'gone')
          a.forEach((v, i) => S.put('h', i, v, i ? 'dim' : 'removed'))
          t.step('leak', 'The Image is gone. Its pixels are still there, and nobody has their address: a leak.')
        } else {
          S.push('~Image()').ref('this', 'o').role('this', 'active')
          t.print('pixels freed')
          t.step('image', 'The table is asked, and it says ~Image. It frees the pixels.')
          S.pop()
          S.clear().put('o', 0, 'freed').drop('h')
          S.push('~Shape()').ref('this', 'o').role('this', 'active')
          S.put('o', 0, 'freed', 'dim')
          t.print('Shape gone')
          t.step('base', 'Then ~Shape, by itself. Derived first, base last.')
          S.pop()
          S.clear()
          S.drop('o').set('s', 'gone')
          t.step('after', 'Nothing is left behind.')
        }
        return S
      }
      const first = round(false, 's')
      t.drop(first)
      round(true, 'v')
    })
  },
}

export const algorithms: Algorithm[] = [which, table, fill, destroy]
