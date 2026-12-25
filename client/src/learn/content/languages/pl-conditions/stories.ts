import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Conditions, before any code: the everyday problem of each page, played out.
 * One picture for every language, with the method in plain words beside it.
 */

const report = story({
  id: 'pl-cond-story-report',
  title: 'Did they pass?',
  blurb: 'Three people need the same answer. One of them asks, and writes a tick.',
  legend: { active: 'asking now', write: 'written down', found: 'copied from the tick' },
  inputs: [num('marks', 'Marks', 72, 0, 100), num('pass', 'Pass mark', 40, 1, 100)],
  random: () => ({ marks: String([39, 40, 44, 45, 72][rint(0, 4)]), pass: String([40, 45][rint(0, 1)]) }),
  plain: [
    ['start', 'three papers need a yes or a no'],
    ['ask', 'ask once: are the marks enough?'],
    ['tick', 'write the answer in the box “passed”'],
    ['use', 'the next paper reads the box'],
    ['done', 'one question, one place to change it'],
  ],
  play: (t, v) => {
    const marks = whole(v.marks, 0, 100, 'marks')
    const pass = whole(v.pass, 1, 100, 'a pass mark')
    const yes = marks >= pass
    const papers = ['report card', 'message', 'prize list']
    const B = t.array('box', [''], { label: 'the box “passed”', index: false })
    const G = t.grid('papers', papers.map(() => ['']), { rowLabels: papers })
    t.step('start', `${marks} marks. The report card, the message and the prize list all have to know: enough, or not?`)
    B.role(0, 'active')
    t.step('ask', `Is ${marks} at least ${pass}? ${yes ? 'Yes' : 'No'}. There is no third answer.`)
    B.set(0, yes ? 'yes' : 'no')
    B.clear()
    B.role(0, 'write')
    t.step('tick', `Write “${yes ? 'yes' : 'no'}” in the box. From now on nobody has to look at the marks.`)
    B.clear()
    papers.forEach((p, i) => {
      G.set(i, 0, yes ? 'yes' : 'no')
      G.clear().role(i, 0, 'found')
      t.step('use', `The ${p} reads the box: ${yes ? 'yes' : 'no'}.`)
    })
    G.clear()
    t.step('done', 'The three agree, because they share one answer. If the pass mark changes, one question changes.')
  },
})

const LOW = 13
const HIGH = 19
const tickets = story({
  id: 'pl-cond-story-tickets',
  title: 'The youth ticket',
  blurb: `From ${LOW} up to ${HIGH}, and both ends count. Two questions for each person.`,
  legend: { active: 'at the counter', done: 'gets the ticket', dim: 'pays the full price' },
  inputs: [{ name: 'ages', label: 'Ages in the queue (2 to 6 numbers)', type: 'array', default: '12 13 16 19 20', maxLen: 6 }],
  random: () => ({ ages: [rint(5, 12), 13, rint(14, 18), 19, rint(20, 60)].join(' ') }),
  plain: [
    ['start', 'from 13 up to 19'],
    ['low', '13 or more? a no ends it'],
    ['high', '19 or less?'],
    ['yes', 'both yes: the youth ticket'],
    ['done', 'look at the two edges'],
  ],
  play: (t, v) => {
    const ages = wholes(v.ages, 0, 110, 2, 6)
    const Q = t.array('queue', ages, { label: 'ages in the queue', index: false })
    const state: ('done' | 'dim')[] = []
    const paint = (i?: number) => {
      Q.clear()
      state.forEach((s, k) => Q.role(k, s))
      if (i !== undefined) Q.role(i, 'active')
    }
    t.step('start', `The sign says “ages ${LOW} to ${HIGH}”. Does it mean 13 and 19 as well? Yes: both edges are in.`)
    ages.forEach((a, i) => {
      paint(i)
      if (a < LOW) {
        t.step('low', `${a}: ${LOW} or more? No. The second question isn’t needed: full price.`)
        state.push('dim')
        return
      }
      t.step('low', `${a}: ${LOW} or more? Yes${a === LOW ? ', exactly on the edge' : ''}. But that is only one end.`)
      if (a > HIGH) {
        t.step('high', `${HIGH} or less? No. Full price.`)
        state.push('dim')
      } else {
        t.step('yes', `${HIGH} or less? Yes${a === HIGH ? ', on the other edge' : ''}. Both answers are yes: the youth ticket.`)
        state.push('done')
      }
    })
    paint()
    const n = state.filter((s) => s === 'done').length
    t.step('done', `${n} of ${ages.length} get it. “Older than ${LOW}” would have turned a 13-year-old away.`)
  },
})

const years = story({
  id: 'pl-cond-story-years',
  title: 'Printing calendars',
  blurb: 'Does February get a 29th day? Three small questions, and often one is enough.',
  legend: { active: 'the question now', found: '29 days', done: '28 days' },
  inputs: [{ name: 'years', label: 'Years (1 to 4 numbers)', type: 'array', default: '2023 2024 2100 2000', maxLen: 4 }],
  random: () => ({ years: [2020 + rint(0, 9), 1900, 2000].join(' ') }),
  plain: [
    ['start', 'take the list of years'],
    ['four', 'does it divide by 4? no: 28 days'],
    ['century', 'is it a century? no: 29 days'],
    ['four-hundred', 'does it divide by 400? that decides'],
    ['done', 'every year has one answer'],
  ],
  play: (t, v) => {
    const list = wholes(v.years, 1, 9999, 1, 4)
    const G = t.grid('years', list.map((y) => [y, '', '', '', '']), { colLabels: ['year', 'by 4', 'century', 'by 400', 'days'], dense: true })
    t.step('start', 'One rule for all of them: every fourth year, but not a century, unless it divides by 400.')
    const say = (r: number, c: number, yes: boolean) => {
      G.set(r, c, yes ? 'yes' : 'no')
      G.clear().role(r, c, 'active')
    }
    list.forEach((y, r) => {
      const by4 = y % 4 === 0
      say(r, 1, by4)
      if (!by4) {
        G.set(r, 4, 28)
        G.role(r, 4, 'done')
        t.step('four', `${y}: does it divide by 4? No. So 28 days, and the other questions don’t matter.`)
        return
      }
      t.step('four', `${y}: does it divide by 4? Yes. It may be a leap year.`)
      const century = y % 100 === 0
      say(r, 2, century)
      if (!century) {
        G.set(r, 4, 29)
        G.role(r, 4, 'found')
        t.step('century', 'Is it a century? No. So nothing stands in the way: 29 days.')
        return
      }
      t.step('century', 'Is it a century? Yes. That takes the day away again, unless the last question says yes.')
      const by400 = y % 400 === 0
      say(r, 3, by400)
      G.set(r, 4, by400 ? 29 : 28)
      G.role(r, 4, by400 ? 'found' : 'done')
      t.step('four-hundred', `Does it divide by 400? ${by400 ? 'Yes: 29 days after all.' : 'No: 28 days.'}`)
    })
    G.clear()
    t.step('done', 'Nobody needed a list of leap years. Three small questions, joined the right way, answer for every year.')
  },
})

const party = story({
  id: 'pl-cond-story-party',
  title: 'Sweets at the party',
  blurb: 'Two questions, and the second makes sense only after a yes to the first.',
  legend: { active: 'asked now', dim: 'never asked', found: 'the answer' },
  inputs: [num('children', 'Children who came', 0, 0, 10), num('sweets', 'Sweets', 10, 0, 30)],
  random: () => ({ children: String([0, 0, 3, 5, 6][rint(0, 4)]), sweets: String(rint(5, 20)) }),
  plain: [
    ['start', 'will each child get at least two?'],
    ['came', 'first: did any children come?'],
    ['skip', '    no: stop, don’t share at all'],
    ['share', '    yes: share, and look at the pile'],
    ['done', 'say yes or no'],
  ],
  play: (t, v) => {
    const c = whole(v.children, 0, 10, 'a number of children')
    const s = whole(v.sweets, 0, 30, 'a number of sweets')
    const G = t.grid('questions', [['did anyone come?', ''], ['two for each?', '']])
    t.step('start', `${s} sweets and ${c} ${c === 1 ? 'child' : 'children'}. Can everyone have at least two?`)
    G.set(0, 1, c ? 'yes' : 'no')
    G.role(0, 1, 'active')
    t.step('came', `Did any children come? ${c ? `Yes, ${c}.` : 'No.'}`)
    if (!c) {
      G.clear().role(1, 0, 'dim').role(1, 1, 'dim')
      t.step('skip', 'Then don’t share. Ten sweets among nobody: how many each? That question has no answer, so it is never asked.')
      G.role(0, 1, 'found')
      t.step('done', 'The answer is no, and the first question alone decided it.')
      return
    }
    const each = Math.floor(s / c)
    const yes = each >= 2
    G.set(1, 1, yes ? 'yes' : 'no')
    G.clear().role(1, 1, 'active')
    t.step('share', `Now sharing makes sense: ${s} among ${c} is ${each} each. At least two? ${yes ? 'Yes' : 'No'}.`)
    G.clear().role(1, 1, 'found')
    t.step('done', `The answer is ${yes ? 'yes' : 'no'}. This time the second question had the last word.`)
  },
})

const field = story({
  id: 'pl-cond-story-form',
  title: 'What is in the name field?',
  blurb: 'A clerk looks at three forms. “Is something written there?” is not the same as “what does it say?”',
  legend: { active: 'being read', found: 'something is there', removed: 'nothing is there' },
  inputs: [{ name: 'word', label: 'The name on the last form (up to 8 letters)', type: 'string', default: 'Asha' }],
  random: () => ({ word: ['Ravi', '0', 'none', 'Meena'][rint(0, 3)] }),
  plain: [
    ['start', 'three forms, one question'],
    ['blank', 'nothing written: no'],
    ['ink', 'something written: yes, whatever it says'],
    ['done', 'to know what it says, read it'],
  ],
  play: (t, v) => {
    const word = String(v.word ?? '').trim()
    if (!word || word.length > 8) throw new Error('Use 1 to 8 letters.')
    const forms = ['', 'no', word]
    const G = t.grid('forms', forms.map((f) => [f, '']), { colLabels: ['name field', 'filled in?'], rowLabels: ['form 1', 'form 2', 'form 3'] })
    t.step('start', 'The clerk asks only one thing of each form: has the field been filled in?')
    forms.forEach((f, i) => {
      G.set(i, 1, f ? 'yes' : 'no')
      G.clear().role(i, 0, 'active').role(i, 1, f ? 'found' : 'removed')
      if (!f) t.step('blank', 'The field is empty. Filled in? No.')
      else if (i === 1) t.step('ink', 'Someone wrote the word “no”. Filled in? Yes: there is ink on the paper.')
      else t.step('ink', `“${f}”. Filled in? Yes.`)
    })
    G.clear()
    t.step('done', 'Form 2 says “no”, and still counts as a yes. If the word matters, ask about the word.')
  },
})

export const stories: Algorithm[] = [report, tickets, years, party, field]
