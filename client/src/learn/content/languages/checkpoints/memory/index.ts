import type { Checkpoint } from '../shape'

const A = '3\nAsha 3\nRavi 12\nMeena 5\n'
const B = '1\nZoya 7\n'
const C = '3\nIsha 4\nDev 9\nOmar 9\n'
/** The same with the numbers that were scanned. */
const SCANS = [A + '2 3 2\n', B + '1\n', C + '2 2 2 1 3\n']
/** Three outputs, one under the other. */
const under = (so: string[], more: string[]) => more.map((s, i) => so[i] + s)
const load = ['Total: 20 kg\nParcels: Asha Ravi Meena\n', 'Total: 7 kg\nParcels: Zoya\n', 'Total: 22 kg\nParcels: Isha Dev Omar\n']
const heavy = under(load, ['Heaviest: Ravi, 12 kg\n', 'Heaviest: Zoya, 7 kg\n', 'Heaviest: Dev, 9 kg\n'])
const scans = under(heavy, ['Waiting 1, on the way 1, delivered 1\n', 'Waiting 0, on the way 1, delivered 0\n', 'Waiting 0, on the way 2, delivered 1\n'])

const checkpoint: Checkpoint = {
  stage: 'memory',
  use: 'Runs a courier’s counter: what came in, where each parcel is, and what is left for tomorrow.',
  run: [
    { in: '3' },
    { in: 'Asha 3' },
    { in: 'Ravi 12' },
    { in: 'Meena 5' },
    { in: '2 3 2' },
    { out: [['Total: 20 kg', 1]] },
    { out: [['Parcels: Asha Ravi Meena', 1]] },
    { out: [['Heaviest: Ravi, 12 kg', 2]] },
    { out: [['Waiting 1, on the way 1, delivered 1', 3]] },
    { out: [['Tomorrow: Asha Meena', 4]] },
    { out: [['Waiting tomorrow 2, today 1', 4]] },
  ],
  steps: [
    {
      id: 'load',
      title: 'One record per parcel',
      task: 'Each line is a parcel: a name and its kilos. Describe a parcel as a **record** and keep all of them in a list. Print the total weight, then the names.',
      tests: [
        { input: A, output: load[0] },
        { input: B, output: load[1] },
        { input: C, output: load[2] },
      ],
      hints: ['A parcel has two things that belong together. Give them one name.', 'The total comes before the names, so all parcels have to be kept first.', 'Fill the list while reading. Then go through it once for the kilos and once for the names.'],
      slips: [
        { id: 'last-only', out: ['Total: 5 kg\nParcels: Asha Ravi Meena\n', load[1], 'Total: 9 kg\nParcels: Isha Dev Omar\n'], say: 'That is the weight of the last parcel only. Does each one get added?' },
        { id: 'counts', out: ['Total: 3 kg\nParcels: Asha Ravi Meena\n', 'Total: 1 kg\nParcels: Zoya\n', 'Total: 3 kg\nParcels: Isha Dev Omar\n'], say: 'That is how many parcels there are. The counter wants their kilos.' },
      ],
    },
    {
      id: 'heaviest',
      title: 'Who carries the heavy one?',
      task: 'Write a function that takes the list and hands back the heaviest **parcel**, not just a number. If two weigh the same, the first one counts. Print its name and kilos.',
      tests: [
        { input: A, output: heavy[0] },
        { input: B, output: heavy[1] },
        { input: C, output: heavy[2] },
      ],
      hints: ['One result can carry the name and the kilos: the record itself.', 'Begin with the first parcel as the best so far.', 'A later parcel takes its place only if it is really heavier.'],
      slips: [
        { id: 'last-tie', out: [heavy[0], heavy[1], load[2] + 'Heaviest: Omar, 9 kg\n'], say: 'Dev and Omar both have 9 kilos, and Dev came first. When may a new best take over?' },
        { id: 'lightest', out: under(load, ['Heaviest: Asha, 3 kg\n', 'Heaviest: Zoya, 7 kg\n', 'Heaviest: Isha, 4 kg\n']), say: 'That is the lightest one. Which way does your comparison point?' },
      ],
    },
    {
      id: 'scans',
      title: 'Where is it now?',
      task: 'The last line holds the numbers of scanned parcels, counted from 1. A scan moves a parcel on: waiting, on the way, delivered. Delivered stays delivered. Name the three states and count each.',
      tests: SCANS.map((input, i) => ({ input, output: scans[i] })),
      hints: ['There are exactly three states. Name them, and give each parcel one more field.', 'A new parcel is waiting. A scan looks at the state and sets the next one.', 'Change the parcel **in the list**, not a copy of it. Number 1 is at place 0.'],
      slips: [
        { id: 'at-once', out: under(heavy, ['Waiting 1, on the way 0, delivered 2\n', 'Waiting 0, on the way 0, delivered 1\n', 'Waiting 0, on the way 0, delivered 3\n']), say: 'One scan and it is delivered? The first scan only puts it on the way.' },
        { id: 'around', out: [scans[0], scans[1], heavy[2] + 'Waiting 1, on the way 2, delivered 0\n'], say: 'Dev’s parcel was scanned three times, and now it is waiting again. What comes after delivered?' },
        { id: 'copy', out: under(heavy, ['Waiting 3, on the way 0, delivered 0\n', 'Waiting 1, on the way 0, delivered 0\n', 'Waiting 3, on the way 0, delivered 0\n']), say: 'No parcel has moved. Something was scanned, but was it the parcel in the list, or a copy of it?', langs: ['c', 'cpp', 'go'] },
      ],
    },
    {
      id: 'tomorrow',
      title: 'What is left for tomorrow',
      task: 'Write a function that hands back a **new** list: every parcel not delivered yet, waiting again. Print its names. Then count the waiting ones in both lists. Today’s list must not change.',
      tests: SCANS.map((input, i) => ({ input, output: scans[i] + ['Tomorrow: Asha Meena\nWaiting tomorrow 2, today 1\n', 'Tomorrow: Zoya\nWaiting tomorrow 1, today 0\n', 'Tomorrow: Isha Omar\nWaiting tomorrow 2, today 0\n'][i] })),
      hints: ['Both lists are needed at the end, so there have to be two.', 'A new list alone is not enough if it holds the same parcels. Each one needs its own record.', 'For every parcel not delivered: make a record with its name and kilos, waiting, and add that.'],
      slips: [
        { id: 'shared', out: under(scans, ['Tomorrow: Asha Meena\nWaiting tomorrow 2, today 2\n', 'Tomorrow: Zoya\nWaiting tomorrow 1, today 1\n', 'Tomorrow: Isha Omar\nWaiting tomorrow 2, today 2\n']), say: 'Today’s parcels wait again too. The list is new, but whose parcels are in it?', langs: ['java', 'python', 'js'] },
        { id: 'everyone', out: under(scans, ['Tomorrow: Asha Ravi Meena\nWaiting tomorrow 3, today 1\n', 'Tomorrow: Zoya\nWaiting tomorrow 1, today 0\n', 'Tomorrow: Isha Dev Omar\nWaiting tomorrow 3, today 0\n']), say: 'Ravi has his parcel already. Nobody should bring it again tomorrow.' },
        { id: 'only-waiting', out: under(scans, ['Tomorrow: Asha\nWaiting tomorrow 1, today 1\n', 'Tomorrow:\nWaiting tomorrow 0, today 0\n', 'Tomorrow:\nWaiting tomorrow 0, today 0\n']), say: 'Parcels still on the way in the evening come back to the counter. They are missing here.' },
      ],
    },
  ],
  questions: [
    {
      id: 'names',
      stop: 'pl-memory',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { p: 1, q: 2, k: 9 }, out: '10', wrong: { '3': '`b` is no second list. What is written through `b` shows up in `a`.', '59': '`c` is a list of its own. The 50 stays there.' }, why: '`b` leads to the same list as `a`, so the 9 lands in it. `c` is a copy, so the 50 does not.' },
        { with: { p: 4, q: 3, k: 5 }, out: '9', wrong: { '7': '`b` is no second list. What is written through `b` shows up in `a`.', '55': '`c` is a list of its own. The 50 stays there.' }, why: '`b` leads to the same list as `a`, so the 5 lands in it. `c` is a copy, so the 50 does not.' },
      ],
    },
    {
      id: 'turn',
      stop: 'pl-structs',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { w: 5, h: 2 }, out: '2 5', wrong: { '2 2': '`turn` makes a new record. `r` stays as it was.', '5 5': 'The new record has the two sides changed over.', '5 2': 'First comes the width of the turned one, then the width of `r`.' }, why: '`turn` hands back a new record, 2 wide. `r` is still 5 wide.' },
        { with: { w: 7, h: 3 }, out: '3 7', wrong: { '3 3': '`turn` makes a new record. `r` stays as it was.', '7 7': 'The new record has the two sides changed over.', '7 3': 'First comes the width of the turned one, then the width of `r`.' }, why: '`turn` hands back a new record, 3 wide. `r` is still 7 wide.' },
      ],
    },
    {
      id: 'order',
      stop: 'pl-memory',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { n: 3 }, out: '1 2 3', wrong: { '3 2 1': 'Printing comes after the inner call, so {=n} has to wait.', '3': 'The inner calls print too.', '0 1 2 3': 'At 0 the function returns before it prints.' }, why: 'Every call waits on the stack for the one inside it. The last one in is the first to go on.' },
        { with: { n: 4 }, out: '1 2 3 4', wrong: { '4 3 2 1': 'Printing comes after the inner call, so {=n} has to wait.', '4': 'The inner calls print too.', '0 1 2 3 4': 'At 0 the function returns before it prints.' }, why: 'Every call waits on the stack for the one inside it. The last one in is the first to go on.' },
      ],
    },
    {
      id: 'bigger',
      stop: 'pl-structs',
      kind: 'line',
      q: 'It should print the sides of the room with the larger area. Tap the line that is wrong.',
      forms: [
        { with: { aw: 2, ah: 6, bw: 3, bh: 3 }, want: '2 6' },
        { with: { aw: 1, ah: 8, bw: 2, bh: 3 }, want: '1 8' },
      ],
    },
    {
      id: 'kept',
      stop: 'pl-memory',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { n: 5, k: 2 }, out: '4 5', wrong: { '1 2': 'The first one is let go each time, so the oldest leave.', '1 2 3 4 5': 'As soon as more than 2 are kept, one is let go.' }, why: 'From the third on, every new one pushes the oldest out. Only the last 2 stay.' },
        { with: { n: 6, k: 3 }, out: '4 5 6', wrong: { '1 2 3': 'The first one is let go each time, so the oldest leave.', '1 2 3 4 5 6': 'As soon as more than 3 are kept, one is let go.' }, why: 'From the fourth on, every new one pushes the oldest out. Only the last 3 stay.' },
      ],
    },
    {
      id: 'light',
      stop: 'pl-structs',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { r: 30, g: 25, y: 5 }, out: '65', wrong: { '35': 'Red is in the list twice, and it counts twice.', '85': 'Yellow is neither red nor green. Which case is left for it?' }, why: 'Red 30, yellow 5, red 30. Yellow falls into the last case.' },
        { with: { r: 40, g: 20, y: 10 }, out: '90', wrong: { '50': 'Red is in the list twice, and it counts twice.', '100': 'Yellow is neither red nor green. Which case is left for it?' }, why: 'Red 40, yellow 10, red 40. Yellow falls into the last case.' },
      ],
    },
    {
      id: 'untouched',
      stop: 'pl-memory',
      kind: 'line',
      q: '`b` should be a copy, so that `a` keeps its {=p}. Tap the line that is wrong.',
      forms: [
        { with: { p: 5 }, want: '5' },
        { with: { p: 8 }, want: '8' },
      ],
    },
    {
      id: 'good',
      stop: 'pl-structs',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { m: 80 }, out: 'Meena', wrong: { 'Asha Meena': 'Asha has exactly 80. Is 80 more than 80?', '91': 'It looks at the marks, but prints another field.' }, why: 'Only Meena’s 91 is more than 80. Printed is the name.' },
        { with: { m: 74 }, out: 'Asha Meena', wrong: { 'Asha Ravi Meena': 'Ravi has exactly 74. Is 74 more than 74?', '80 91': 'It looks at the marks, but prints another field.' }, why: '80 and 91 are more than 74. Ravi’s 74 is not. Printed are the names.' },
      ],
    },
    {
      id: 'blocks',
      stop: 'pl-memory',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { a: 4, k: 9 }, out: '13', wrong: { '18': 'Each call makes a list of its own. The 9 is only in `s`.', '8': 'The 9 takes the place of the first 4 in `s`.' }, why: 'Two calls, two lists. `s` begins with 9 now, and `t` still with 4.' },
        { with: { a: 3, k: 7 }, out: '10', wrong: { '14': 'Each call makes a list of its own. The 7 is only in `s`.', '6': 'The 7 takes the place of the first 3 in `s`.' }, why: 'Two calls, two lists. `s` begins with 7 now, and `t` still with 3.' },
      ],
    },
    {
      id: 'again',
      stop: 'pl-structs',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { m: 82, k: 95 }, out: '95', wrong: { '82': 'No second student was made. `t` and `s` are the same one.', '177': 'The 95 takes the place of the 82. Nothing is added.' }, why: '`t = s` gives the same record a second name. There is one mark, and it is 95 now.' },
        { with: { m: 60, k: 75 }, out: '75', wrong: { '60': 'No second student was made. `t` and `s` are the same one.', '135': 'The 75 takes the place of the 60. Nothing is added.' }, why: '`t = s` gives the same record a second name. There is one mark, and it is 75 now.' },
      ],
    },
  ],
  tasks: [
    {
      id: 'rises',
      title: 'Warmer or colder?',
      task: 'One line holds the temperatures of some days. Print them. Below, print how much each day differs from **the day before it**. The first day gets 0.',
      tests: [
        { input: '20 23 21 30\n', output: '20 23 21 30\n0 3 -2 9\n' },
        { input: '5\n', output: '5\n0\n' },
        { input: '9 9 4\n', output: '9 9 4\n0 0 -5\n' },
      ],
      slips: [
        { id: 'in-place', out: ['20 23 21 30\n0 3 18 12\n', '5\n0\n', '9 9 4\n0 0 4\n'], say: 'You write over a day that is still needed for the next one. The results need a place of their own.' },
        { id: 'old-too', out: ['0 3 -2 9\n0 3 -2 9\n', '0\n0\n', '0 0 -5\n0 0 -5\n'], say: 'The first line should show the temperatures. They were changed before they were printed.' },
      ],
      stops: ['pl-memory'],
    },
    {
      id: 'credit',
      title: 'Who still owes?',
      task: 'A shop writes down credit: a name and an amount, below 0 when something is paid back. Print each person **once**, in the order they first appear, with what they owe. Leave out those who owe 0. Nobody pays back more than they owe.',
      tests: [
        { input: '4\nAsha 50\nRavi 20\nAsha -30\nMeena 10\n', output: 'Asha 20\nRavi 20\nMeena 10\n' },
        { input: '3\nAsha 50\nRavi 20\nAsha -50\n', output: 'Ravi 20\n' },
        { input: '2\nZoya 15\nZoya 15\n', output: 'Zoya 30\n' },
        { input: '4\nAsha 50\nRavi 20\nAsha -50\nAsha 10\n', output: 'Asha 10\nRavi 20\n' },
      ],
      slips: [
        { id: 'zero-too', out: ['Asha 20\nRavi 20\nMeena 10\n', 'Asha 0\nRavi 20\n', 'Zoya 30\n', 'Asha 10\nRavi 20\n'], say: 'Asha has paid everything back. She should not be on the list any more.' },
        { id: 'every-line', out: ['Asha 50\nRavi 20\nAsha -30\nMeena 10\n', 'Asha 50\nRavi 20\nAsha -50\n', 'Zoya 15\nZoya 15\n', 'Asha 50\nRavi 20\nAsha -50\nAsha 10\n'], say: 'Asha is there twice. Before you add someone, look whether they are in the book already.' },
      ],
      stops: ['pl-structs'],
    },
  ],
}
export default checkpoint
