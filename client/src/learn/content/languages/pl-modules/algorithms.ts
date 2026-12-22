import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import type { PlLang } from '../langs'
import { rint } from '../../../algorithms/util'

/*
 * Modules: one long file splits; a module keeps something to itself; files
 * become a program; a circle of imports and how to open it. File and function
 * names are the reader's own (in/<language>.ts, `words`).
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── One long file splits ───────────── */

export const split: Algorithm = {
  id: 'pl-mod-split',
  title: 'One long file splits',
  blurb: 'Functions move to files of their own, and imports join the files again.',
  legend: { active: 'moving or running now' },
  inputs: [{ name: 'price', label: 'Price', type: 'number', default: '40', min: 1, max: 999 }],
  random: () => ({ price: String(rint(1, 50) * 20) }),
  code: {},
  run: (inp, _lang, words = {}) => {
    const price = num(inp.price, 40, 1, 999)
    const w: Record<string, string> = { main: 'main.py', prices: 'prices.py', report: 'report.py', start: 'main', total: 'total', tax: 'tax', show: 'show', ...words }
    return trace((t) => {
      const F = t.files('files', [{ id: 'main', name: w.main }, { id: 'prices', name: w.prices }, { id: 'report', name: w.report }])
      F.put('start', w.start, 'main').put('total', w.total, 'main').put('tax', w.tax, 'main').put('show', w.show, 'main')
      F.use('start', 'total').use('total', 'tax').use('start', 'show')
      t.step('start', 'Four functions in one file. Arrows show who calls whom.')
      F.move('total', 'prices').role('total', 'active')
      t.step('total', `${w.total} is about prices, so it moves to ${w.prices}.`)
      F.clear().move('tax', 'prices').role('tax', 'active')
      t.step('tax', `${w.tax} goes with it. Things that change together live together.`)
      F.clear().move('show', 'report').role('show', 'active')
      t.step('show', `${w.show} is about printing: ${w.report}.`)
      t.ask({ q: `How many names must ${w.main} import now?`, answer: '2', wrong: ['1', '3', '4'], why: `${w.start} itself calls ${w.total} and ${w.show}. ${w.tax} is used only inside ${w.prices}.` })
      F.clear().use('start', 'total', { role: 'active' }).use('start', 'show', { role: 'active' })
      t.step('join', `Two arrows now cross between files. ${w.main} has to import those two names.`)
      F.clear().role('total', 'active').use('start', 'total', { role: 'active' })
      const sum = price * 3
      t.step('call', `Three pieces at ${price}: ${sum}.`, { sum })
      F.clear().role('tax', 'active').use('total', 'tax', { role: 'active' })
      const all = sum + Math.trunc((sum * 5) / 100)
      t.step('add', `${w.tax} adds 5%. No import needed: it is in the same file.`, { sum, all })
      F.clear().role('show', 'active').use('start', 'show', { role: 'active' })
      t.print(`to pay: ${all}`)
      t.step('print', 'The same program as before, in three files.', { all })
      F.clear().role('tax', 'active')
      t.step('later', `The tax changes next year. One short file to open: ${w.prices}.`, { all })
    })
  },
}

/* ───────────── What a module shows, and what it keeps ───────────── */

export const door: Algorithm = {
  id: 'pl-mod-door',
  title: 'A module has a front door',
  blurb: 'Some names are for everyone. The others are for the module itself.',
  legend: { active: 'being used', removed: 'not for others', dim: 'kept inside' },
  inputs: [{ name: 'price', label: 'Price', type: 'number', default: '200', min: 20, max: 999 }],
  random: () => ({ price: String(rint(1, 49) * 20) }),
  code: {},
  run: (inp, lang, words = {}) => {
    const price = num(inp.price, 200, 20, 999)
    const w: Record<string, string> = { main: 'main.py', prices: 'prices.py', start: 'main', total: 'total', tax: '_tax', ...words }
    return trace((t) => {
      const F = t.files('files', [{ id: 'main', name: w.main }, { id: 'prices', name: w.prices }])
      F.put('start', w.start, 'main').put('total', w.total, 'prices').put('tax', w.tax, 'prices', 'dim').use('total', 'tax')
      t.step('start', `${w.prices} has two functions. ${w.total} is for everyone, ${w.tax} is a helper.`)
      F.use('start', 'total', { role: 'active' }).role('total', 'active')
      t.step('open', `${w.main} calls ${w.total}. That name is open to it.`, { price })
      F.clear().role('tax', 'active').use('total', 'tax', { role: 'active' })
      const tax = Math.trunc((price * 5) / 100)
      t.step('inner', `Inside the module, ${w.total} may use ${w.tax}.`, { price, tax })
      F.clear().role('tax', 'dim').role('start', 'active').use('start', 'total', { role: 'active' })
      t.print(String(price + tax))
      t.step('back', `${w.main} gets ${price + tax}, and never sees how.`, { price, tax })
      const free = lang === 'python'
      t.ask({ q: `What happens if ${w.main} uses ${w.tax} directly?`, answer: free ? 'It works' : 'It is refused', wrong: [free ? 'It is refused' : 'It works', 'It gives 0'] })
      F.clear().unuse('start', 'total').role('tax', 'removed').use('start', 'tax')
      if (lang === 'python') t.step('closed', `What if ${w.main} uses ${w.tax} directly? Python lets it. The _ only asks: please don't.`)
      else t.step('closed', `What if ${w.main} uses ${w.tax} directly? Refused, before the program does anything.`)
      F.clear().unuse('start', 'tax').use('start', 'total').text('tax', w.newTax ?? 'vat').role('tax', 'active')
      t.step('free', `Because nobody outside uses it, the helper can be renamed. ${w.main} does not notice.`)
    })
  },
}

/* ───────────── From files to a running program ───────────── */

const LOADED: PlLang[] = ['python', 'js']

export const build: Algorithm = {
  id: 'pl-mod-build',
  title: 'From files to one program',
  blurb: 'What happens to each file before, or while, the program runs.',
  legend: { active: 'happening now', done: 'ready, kept' },
  inputs: [],
  code: {},
  run: (_inp, lang = 'python', words = {}) => {
    const w: Record<string, string> = { main: 'main.py', prices: 'prices.py', report: 'report.py', ...words }
    if (LOADED.includes(lang))
      return trace((t) => {
        const F = t.files('files', [{ id: 'run', name: 'Your files' }, { id: 'kept', name: 'Loaded modules' }])
        F.put('main', w.main, 'run', 'active').put('report', w.report, 'run').put('prices', w.prices, 'run')
        t.step('start', `You start ${w.main}. Its first line imports ${w.report}.`)
        F.clear().role('report', 'active').use('main', 'report', { role: 'active' })
        t.step('report', `So ${w.report} runs first, from its top line. It imports ${w.prices}.`)
        F.clear().role('prices', 'active').use('report', 'prices', { role: 'active' })
        t.print('prices ready')
        t.step('prices', `Now ${w.prices} runs, top to bottom, and prints its line.`)
        F.clear().move('prices', 'kept').role('prices', 'done')
        t.step('keep', 'It is done, and it is kept under its name.')
        F.clear().move('report', 'kept').role('report', 'done')
        t.step('keep2', `${w.report} is finished too, and kept.`)
        t.ask({ q: `${w.main} imports ${w.prices} too. Does ${w.prices} run again?`, answer: 'No', wrong: ['Yes, from its first line', 'Yes, but without printing'] })
        F.clear().role('main', 'active').use('main', 'prices', { role: 'active' })
        t.step('again', `Back in ${w.main}: it imports ${w.prices} as well. Already loaded, so nothing runs again.`)
        F.clear().role('main', 'active')
        t.print('to pay: 126')
        t.step('go', `Every name is ready. The rest of ${w.main} runs.`)
      })
    const whole = lang === 'rust'
    return trace((t) => {
      const F = t.files('files', [{ id: 'src', name: 'Files you write' }, { id: 'made', name: 'Files the compiler makes' }, { id: 'exe', name: lang === 'java' ? 'The running program' : 'The program' }])
      F.put('main', w.main, 'src').put('prices', w.prices, 'src')
      t.step('start', whole ? 'Two files, one crate. The compiler starts at main.rs.' : 'Two files. The compiler takes them separately.')
      if (whole) {
        F.role('prices', 'active').use('main', 'prices', { role: 'active' })
        t.step('one', '`mod prices;` in main.rs sends it to prices.rs.')
        F.clear().put('lib', w.mainOut, 'made', 'active').use('main', 'lib', { role: 'active' }).use('prices', 'lib', { role: 'active' })
        t.step('two', 'Both are compiled together, as one unit.')
        F.clear().put('exe', w.exe, 'exe', 'active').use('lib', 'exe', { role: 'active' })
        t.step('join', 'The linker adds the standard library and writes the program.')
        F.clear().role('prices', 'active')
        t.step('change', 'You change prices.rs and build again.')
        t.ask({ q: 'What is compiled again?', answer: 'Both files', wrong: ['Only prices.rs', 'Nothing'] })
        F.clear().role('lib', 'active').use('main', 'lib', { role: 'active' }).use('prices', 'lib', { role: 'active' })
        t.step('again', 'The crate is the unit, so the crate is compiled again. Other crates are not.')
        F.clear().role('exe', 'done')
        t.step('done', 'That is why big Rust projects are split into several crates.')
        return
      }
      const one = () => {
        F.clear().put('mainOut', w.mainOut, 'made', 'active').use('main', 'mainOut', { role: 'active' })
        t.step('one', `${w.main} becomes ${w.mainOut}. ${w.hole}`)
      }
      const two = () => {
        F.clear().put('pricesOut', w.pricesOut, 'made', 'active').use('prices', 'pricesOut', { role: 'active' })
        t.step('two', `${w.prices} becomes ${w.pricesOut}, with the code of ${w.total} in it.`)
      }
      // Go compiles what a package needs before the package itself.
      const steps = lang === 'go' ? [two, one] : [one, two]
      steps.forEach((s) => s())
      F.clear().put('exe', w.exe, 'exe', 'active').use('mainOut', 'exe', { role: 'active' }).use('pricesOut', 'exe', { role: 'active' })
      t.step('join', w.join)
      F.clear().role('prices', 'active')
      t.step('change', `You change ${w.prices} and build again.`)
      t.ask({ q: 'What is compiled again?', answer: w.again ? 'Both files' : `Only ${w.prices}`, wrong: [w.again ? `Only ${w.prices}` : 'Both files', 'Nothing'] })
      F.clear().role('pricesOut', 'active').use('prices', 'pricesOut', { role: 'active' })
      if (!w.again) F.role('mainOut', 'done')
      t.step('again', w.again ?? `Only ${w.pricesOut}. ${w.mainOut} is still good.`)
      F.clear().role('exe', 'done')
      t.step('done', 'In a project of 1,000 files, that is the difference between seconds and minutes.')
    })
  },
}

/* ───────────── A circle of imports ───────────── */

export const circle: Algorithm = {
  id: 'pl-mod-circle',
  title: 'Two files that need each other',
  blurb: 'A circle has no first file. Moving the shared piece out opens it.',
  legend: { active: 'the piece to look at', removed: 'stuck: part of the circle' },
  inputs: [],
  code: {},
  run: (_inp, _lang, words = {}) => {
    const w: Record<string, string> = { main: 'main.py', cart: 'cart.py', offers: 'offers.py', prices: 'prices.py', start: 'main', sum: 'pay', offer: 'offer', price: 'price', ...words }
    return trace((t) => {
      const F = t.files('files', [{ id: 'main', name: w.main }, { id: 'cart', name: w.cart }, { id: 'offers', name: w.offers }, { id: 'prices', name: w.prices }])
      F.put('start', w.start, 'main').put('sum', w.sum, 'cart').put('price', w.price, 'cart').put('offer', w.offer, 'offers').use('start', 'sum')
      t.step('start', `${w.start} asks the cart what to pay.`)
      F.use('sum', 'offer', { role: 'active' })
      t.step('there', `${w.sum} needs ${w.offer}, so ${w.cart} imports ${w.offers}.`)
      F.clear().use('offer', 'price', { role: 'active' })
      t.step('back', `${w.offer} needs ${w.price}, so ${w.offers} imports ${w.cart}. A circle.`)
      F.clear().role('offer', 'removed').use('sum', 'offer').use('offer', 'price')
      t.step('stuck', w.stuck ?? 'Which file is loaded first? Each one waits for the other.')
      t.ask({ q: 'Which function should move out, to open the circle?', answer: w.price, wrong: [w.sum, w.offer] })
      F.clear().role('price', 'active')
      t.step('look', `Look at what is shared: only ${w.price}. It needs neither of the two.`)
      F.clear().move('price', 'prices').role('price', 'active').use('sum', 'price')
      t.step('move', `Move it to a file of its own, ${w.prices}.`)
      F.clear()
      t.step('done', 'Now every arrow goes down. The bottom file is ready first, then the one above.')
    })
  },
}

export const algorithms: Algorithm[] = [split, door, build, circle]
