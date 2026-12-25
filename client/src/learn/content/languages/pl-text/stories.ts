import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/*
 * Text, before any code: the everyday problem of each page, played out. One
 * picture for every language, with the method in plain words beside it.
 */

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const caesar = story({
  id: 'pl-text-story-caesar',
  title: 'A secret letter',
  blurb: 'Every letter is moved the same number of places along the alphabet.',
  legend: { active: 'the letter now', found: 'its secret letter', done: 'written' },
  inputs: [{ name: 'word', label: 'Your word (1 to 5 letters)', type: 'string', default: 'HAT' }, num('places', 'Places to move', 3, 1, 5)],
  random: () => ({ word: ['BED', 'SKY', 'ROAD', 'ZOO'][rint(0, 3)], places: String(rint(1, 5)) }),
  plain: [
    ['start', 'write the word'],
    ['count', 'from the letter, count the places'],
    ['wrap', '    past Z? go on at A'],
    ['write', 'write the letter you land on'],
    ['done', 'the secret word is ready'],
  ],
  play: (t, v) => {
    const word = String(v.word ?? '').toUpperCase()
    if (!/^[A-Z]{1,5}$/.test(word)) throw new Error('Use 1 to 5 letters from A to Z.')
    const by = whole(v.places, 1, 5, 'a number of places')
    const G = t.grid('word', [[...word], [...word].map(() => '')], { rowLabels: ['word', 'secret'] })
    const A = t.array('row', [...ALPHABET.slice(0, by + 1)], { label: 'a piece of the alphabet', index: false })
    t.step('start', `The word is ${word}. Every letter moves ${by} place${by === 1 ? '' : 's'}.`)
    ;[...word].forEach((ch, i) => {
      const at = ALPHABET.indexOf(ch)
      for (let k = 0; k <= by; k++) A.set(k, ALPHABET[(at + k) % 26])
      A.clear()
      A.role(0, 'active').role(by, 'found')
      G.clear().role(0, i, 'active')
      for (let k = 0; k < i; k++) G.role(1, k, 'done')
      const to = ALPHABET[(at + by) % 26]
      if (at + by > 25) t.step('wrap', `Start at ${ch} and count ${by}. After Z the alphabet begins again at A: ${to}.`)
      else t.step('count', `Start at ${ch} and count ${by}: ${to}. No list is needed, because the letters have an order.`)
      G.set(1, i, to)
      G.role(1, i, 'found')
      t.step('write', `Write ${to} under ${ch}.`)
    })
    G.clear()
    A.clear()
    word.split('').forEach((_, k) => G.role(1, k, 'done'))
    t.step('done', `${word} became ${G.rows[1].join('')}. To read it, count the same way back.`)
  },
})

const ROOM = 1120
const sms = story({
  id: 'pl-text-story-sms',
  title: 'How much fits into one SMS?',
  blurb: `One message is a strip of ${ROOM} little squares. English letters take 7 each, Hindi letters 16.`,
  legend: { active: 'being counted', pick: 'it fits', removed: 'too long' },
  inputs: [num('n', 'Letters in your message', 100, 1, 200)],
  random: () => ({ n: String([40, 70, 71, 120, 160, 161][rint(0, 5)]) }),
  plain: [
    ['start', `one message: ${ROOM} squares`],
    ['english', 'in English: 7 squares a letter'],
    ['hindi', 'in Hindi: 16 squares a letter'],
    ['done', 'compare both with the strip'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 200, 'a number of letters')
    const G = t.grid('strip', [[n, '', ''], [n, '', '']], { rowLabels: ['English', 'Hindi'], colLabels: ['letters', 'squares', 'fits?'], dense: true })
    const line = (r: number, each: number) => {
      const need = n * each
      G.set(r, 1, need)
      G.set(r, 2, need <= ROOM ? 'yes' : 'no')
      G.clear().role(r, 1, 'active').role(r, 2, need <= ROOM ? 'pick' : 'removed')
      return need
    }
    t.step('start', `Your message has ${n} letter${n === 1 ? '' : 's'}. The strip is the same in every language.`)
    const e = line(0, 7)
    t.step('english', `In English, ${n} × 7 is ${e}. ${e <= ROOM ? 'It fits.' : 'That is more than the strip holds: 160 letters is the end.'}`)
    const h = line(1, 16)
    t.step('hindi', `In Hindi, ${n} × 16 is ${h}. ${h <= ROOM ? 'It fits.' : 'Too long: 70 letters is the end.'}`)
    G.clear()
    t.step('done', 'There are far more signs than the English ones, and 7 squares can’t tell them all apart. So a sign may need more room.')
  },
})

const dictation = story({
  id: 'pl-text-story-dictation',
  title: 'Writing down what someone says',
  blurb: 'You read: She said “Hi”. Your friend writes. How do they know when you mean the sign?',
  legend: { active: 'you say', write: 'they write', removed: 'not what you meant' },
  inputs: [num('knock', 'Knock before a sign? 1 yes, 0 no', 1, 0, 1)],
  random: () => ({ knock: String(rint(0, 1)) }),
  plain: [
    ['start', 'agree: a knock changes the next word'],
    ['word', 'an ordinary word: write it'],
    ['sign', 'a knock, then “quote”: make the sign'],
    ['wrong', 'no knock: the word is written out'],
    ['done', 'read the page'],
  ],
  play: (t, v) => {
    const knock = whole(v.knock, 0, 1, '1 or 0') === 1
    const say = ['She', 'said', 'quote', 'Hi', 'quote']
    const G = t.grid('pages', say.map(() => ['', '']), { colLabels: ['you say', 'on the page'], dense: true })
    t.step('start', knock ? 'You agree on one thing: after a knock on the table, the next word is meant as a sign.' : 'You agree on nothing. Your friend writes down every word they hear.')
    say.forEach((w, i) => {
      const sign = w === 'quote'
      G.clear()
      G.set(i, 0, sign && knock ? 'knock, quote' : w)
      G.set(i, 1, sign && knock ? '"' : w)
      G.role(i, 0, 'active').role(i, 1, sign && !knock ? 'removed' : 'write')
      if (!sign) t.step('word', `“${w}” is an ordinary word. It is written as it sounds.`)
      else if (knock) t.step('sign', 'A knock, then “quote”. Your friend makes one sign, and writes down neither the knock nor the word.')
      else t.step('wrong', '“quote” is a word like the others for your friend, so it is written out.')
    })
    G.clear()
    t.step('done', knock ? 'The page says: She said "Hi". Two sounds made one sign, twice.' : 'The page says: She said quote Hi quote. Without a mark, nobody can tell a word from a sign.')
  },
})

const PEOPLE: [string, number][] = [['Asha', 92], ['Ravi', 78], ['Meena', 85]]
const forms = story({
  id: 'pl-text-story-forms',
  title: 'One printed line, many names',
  blurb: 'The school prints the sentence once, with two gaps. Only the gaps are filled by hand.',
  legend: { active: 'the gaps', write: 'filled in', done: 'ready' },
  inputs: [num('out', 'Marks are out of', 100, 100, 200)],
  random: () => ({ out: String([100, 120, 150, 200][rint(0, 3)]) }),
  plain: [
    ['form', 'print the sentence with two gaps'],
    ['name', 'the next student: write the name'],
    ['marks', 'write the marks'],
    ['done', 'the words between were never typed again'],
  ],
  play: (t, v) => {
    const out = whole(v.out, 100, 200, 'a number')
    const G = t.grid('forms', PEOPLE.map(() => ['', 'scored', '', `of ${out}`]), { label: 'the printed forms', dense: true })
    PEOPLE.forEach((_, r) => G.role(r, 0, 'active').role(r, 2, 'active'))
    t.step('form', `“… scored … of ${out}.” Three copies, all alike. Every space is already in its place.`)
    PEOPLE.forEach(([name, marks], r) => {
      G.clear()
      for (let k = 0; k < r; k++) G.role(k, 0, 'done').role(k, 2, 'done')
      G.set(r, 0, name)
      G.role(r, 0, 'write')
      t.step('name', `The first gap takes the name: ${name}.`)
      G.set(r, 2, marks)
      G.role(r, 2, 'write')
      t.step('marks', `The second takes the marks: ${marks}. “${name} scored ${marks} of ${out}.”`)
    })
    G.clear()
    t.step('done', 'Three sentences, and only six things were written. For 300 students it is still one sentence.')
  },
})

const wedding = story({
  id: 'pl-text-story-card',
  title: 'One wrong letter on the card',
  blurb: 'The printed card stays as it is. A new one is made from it.',
  legend: { removed: 'the wrong letter', done: 'copied as it was', write: 'the new letter', dim: 'the old card' },
  inputs: [num('at', 'The wrong letter is number', 3, 1, 5)],
  random: () => ({ at: String(rint(1, 5)) }),
  plain: [
    ['old', 'the card is printed, with a mistake'],
    ['front', 'copy the letters before it'],
    ['fix', 'put the right letter in its place'],
    ['back', 'copy the letters after it'],
    ['done', 'send the new card'],
  ],
  play: (t, v) => {
    const at = whole(v.at, 1, 5, 'a place') - 1
    const right = [...'MEENA']
    const wrong = right.map((c, i) => (i === at ? 'X' : c))
    const G = t.grid('cards', [wrong, right.map(() => '')], { rowLabels: ['old', 'new'], dense: true })
    G.role(0, at, 'removed')
    t.step('old', `The card says ${wrong.join('')}. The ink is dry, so scratching at it only makes it worse.`)
    for (let i = 0; i < at; i++) {
      G.set(1, i, right[i])
      G.role(1, i, 'done')
    }
    t.step('front', at ? `Take a new card. Copy the ${at === 1 ? 'letter' : `${at} letters`} before the mistake.` : 'Take a new card. There is nothing before the mistake.')
    G.set(1, at, right[at])
    G.role(1, at, 'write')
    t.step('fix', `Now the right letter: ${right[at]}, not X.`)
    for (let i = at + 1; i < 5; i++) {
      G.set(1, i, right[i])
      G.role(1, i, 'done')
    }
    t.step('back', at < 4 ? `Copy the rest as it was.` : 'Nothing comes after it.')
    G.clear()
    for (let i = 0; i < 5; i++) G.role(0, i, 'dim')
    t.step('done', 'Two cards now. Whoever still holds the first one reads the old name, so send the new one.')
  },
})

export const stories: Algorithm[] = [caesar, sms, dictation, forms, wedding]
