import type { Checkpoint } from '../shape'

const HOME = '350\nhome\n'
const SHOP = '80\nshop\n'
const FLAT = '250\nhome\n'
/** Three outputs, one under the other. */
const under = (so: string[], more: string[]) => more.map((s, i) => so[i] + s)
const energy = ['Energy: 1700\n', 'Energy: 240\n', 'Energy: 1050\n']
const total = under(energy, ['Fixed: 50\nTotal: 1750\n', 'Fixed: 120\nTotal: 360\n', 'Fixed: 50\nTotal: 1100\n'])
const late = under(total, ['After 3 months: 1856\n', 'After 0 months: 360\n', 'After 2 months: 1144\n'])

const checkpoint: Checkpoint = {
  stage: 'functions',
  use: 'Checks the bill on your door: units, fixed charge, late fee, best offer.',
  run: [
    { in: '350' },
    { in: 'home' },
    { in: '3' },
    { out: [['Energy: 1700', 1]] },
    { out: [['Fixed: 50', 2]] },
    { out: [['Total: 1750', 2]] },
    { out: [['After 3 months: 1856', 3]] },
    { out: [['To pay: 1671', 4]] },
  ],
  steps: [
    {
      id: 'energy',
      title: 'The price of the units',
      task: 'Finish `energy`. The first 100 units cost 3 rupees each, the next 200 cost 5 each, and all units above that cost 8 each.',
      tests: [
        { input: '350\n', output: energy[0] },
        { input: '80\n', output: energy[1] },
        { input: '250\n', output: energy[2] },
      ],
      hints: ['There are three cases: up to 100 units, up to 300, and more.', 'The first 100 always cost 300, also for someone who uses 250.', 'For 250 units: 300 for the first 100, and 150 more at 5 each.'],
      slips: [
        { id: 'one-price', out: ['Energy: 2800\n', 'Energy: 240\n', 'Energy: 1250\n'], say: 'You charge all units at the highest price. The first 100 stay cheap for everyone.' },
        { id: 'forgot-first', out: ['Energy: 1400\n', 'Energy: 240\n', 'Energy: 750\n'], say: 'The first 100 units are free as soon as someone uses more. Where did their 300 rupees go?' },
      ],
    },
    {
      id: 'total',
      title: 'Home or shop',
      task: 'The second line says `home` or `shop`. Write a function for the fixed charge: 50 for a home, 120 for a shop. Print the charge, then the total.',
      tests: [
        { input: HOME, output: total[0] },
        { input: SHOP, output: total[1] },
        { input: FLAT, output: total[2] },
      ],
      hints: ['The new function takes the word and hands back a number.', 'Call it once and keep the result. You need it for two lines.', 'The total is what `energy` hands back plus the fixed charge.'],
      slips: [
        { id: 'always-home', out: under(energy, ['Fixed: 50\nTotal: 1750\n', 'Fixed: 50\nTotal: 290\n', 'Fixed: 50\nTotal: 1100\n']), say: 'The shop pays like a home. Does your function look at the word?' },
        { id: 'mixed-up', out: under(energy, ['Fixed: 120\nTotal: 1820\n', 'Fixed: 50\nTotal: 290\n', 'Fixed: 120\nTotal: 1170\n']), say: 'Home and shop have changed places.' },
      ],
    },
    {
      id: 'late',
      title: 'Paid late',
      task: 'The third line says how many months late it is paid. Every month adds 2 percent of the amount **so far**, without the paise. Write a function for it.',
      tests: [
        { input: HOME + '3\n', output: late[0] },
        { input: SHOP + '0\n', output: late[1] },
        { input: FLAT + '2\n', output: late[2] },
      ],
      hints: ['After no months, the amount is still the same. That is the simplest case.', 'After one month the amount has grown, and one month less is left. The same question again.', 'One month: `amount * 2 / 100` as a whole number, added to the amount.'],
      slips: [
        { id: 'first-amount', out: under(total, ['After 3 months: 1855\n', 'After 0 months: 360\n', 'After 2 months: 1144\n']), say: 'Nearly. Each month takes 2 percent of what is owed by then, not of the first amount.' },
        { id: 'one-month', out: under(total, ['After 3 months: 1785\n', 'After 0 months: 367\n', 'After 2 months: 1122\n']), say: 'Everyone pays for exactly one month, even those who are not late.' },
      ],
    },
    {
      id: 'offer',
      title: 'The best offer',
      task: 'There are two offers: 100 rupees off, or 10 percent off. The discount is in whole rupees, without the paise. Make each a function, and hand **both** to a function that gives back the smaller amount.',
      tests: [
        { input: HOME + '3\n', output: late[0] + 'To pay: 1671\n' },
        { input: SHOP + '0\n', output: late[1] + 'To pay: 260\n' },
        { input: FLAT + '2\n', output: late[2] + 'To pay: 1030\n' },
      ],
      hints: ['An offer takes an amount and hands back the new one.', 'The last function takes the amount and two functions. It calls both and compares.', 'Hand the offers over by name, without brackets behind them.'],
      slips: [
        { id: 'dearer', out: under(late, ['To pay: 1756\n', 'To pay: 324\n', 'To pay: 1044\n']), say: 'That is the offer the power company would pick. Take the smaller amount.' },
        { id: 'both', out: under(late, ['To pay: 1581\n', 'To pay: 234\n', 'To pay: 940\n']), say: 'Both offers at once would be nice. Each has to start from the full amount.' },
        { id: 'rounded', out: under(late, ['To pay: 1670\n', 'To pay: 260\n', 'To pay: 1029\n']), say: 'One rupee too little. Drop the paise from the discount first, and then take it off.' },
      ],
    },
  ],
  questions: [
    {
      id: 'inner',
      stop: 'pl-functions',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { f: 'twice', g: 'more', n: 3 }, out: '8', wrong: { '7': 'The inner call goes first: `more(3)`, and then `twice` of that.', '6': '`more` counts too: it makes a 4 out of the 3.' }, why: '`more(3)` hands back 4, and `twice(4)` hands back 8.' },
        { with: { f: 'more', g: 'twice', n: 5 }, out: '11', wrong: { '12': 'The inner call goes first: `twice(5)`, and then `more` of that.', '10': '`more` counts too: it adds 1 to the 10.' }, why: '`twice(5)` hands back 10, and `more(10)` hands back 11.' },
      ],
    },
    {
      id: 'fresh',
      stop: 'pl-scope',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { a: 4, b: 3 }, out: '3', wrong: { '7': '`total` does not live on between two calls. Each call makes a new one.', '4': 'The result of the first call is not printed.' }, why: 'Every call starts with a new `total` of 0. The 4 of the first call is gone.' },
        { with: { a: 10, b: 6 }, out: '6', wrong: { '16': '`total` does not live on between two calls. Each call makes a new one.', '10': 'The result of the first call is not printed.' }, why: 'Every call starts with a new `total` of 0. The 10 of the first call is gone.' },
      ],
    },
    {
      id: 'steps',
      stop: 'pl-recursion',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { n: 6 }, out: '12', wrong: { '21': 'It goes down in steps of 2: 6, 4, 2, 0.', '6': 'The function calls itself: the smaller sum is added too.', '10': 'The 2 counts as well. Only 0 ends it.' }, why: '6 + 4 + 2 + 0. Each call waits for the smaller one, and then adds its own number.' },
        { with: { n: 8 }, out: '20', wrong: { '36': 'It goes down in steps of 2: 8, 6, 4, 2, 0.', '8': 'The function calls itself: the smaller sum is added too.', '18': 'The 2 counts as well. Only 0 ends it.' }, why: '8 + 6 + 4 + 2 + 0. Each call waits for the smaller one, and then adds its own number.' },
      ],
    },
    {
      id: 'lost',
      stop: 'pl-passing',
      kind: 'line',
      q: 'It should print the price with 18 added. Tap the line that is wrong.',
      forms: [
        { with: { p: 100 }, want: '118' },
        { with: { p: 250 }, want: '268' },
      ],
    },
    {
      id: 'twice',
      stop: 'pl-closures',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { n: 3 }, out: '12', wrong: { '6': 'Look inside `again`: it calls `f` two times.', '9': 'The second call doubles too. It does not add 3 again.' }, why: '`f` is `double_it`. It makes 6 out of 3, and then 12 out of 6.' },
        { with: { n: 5 }, out: '20', wrong: { '10': 'Look inside `again`: it calls `f` two times.', '15': 'The second call doubles too. It does not add 5 again.' }, why: '`f` is `double_it`. It makes 10 out of 5, and then 20 out of 10.' },
      ],
    },
    {
      id: 'leave',
      stop: 'pl-functions',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { a: 12, b: 7 }, out: '3', wrong: { '6': 'A `return` leaves the function at once. The lines below it do not run.', '1 2': 'The two results are added before anything is printed.', '12': 'That is `1 2` without the space. The two numbers are added.' }, why: 'For 12 the first `return` runs: 1. For 7 it is the second: 2. Together 3.' },
        { with: { a: 11, b: 4 }, out: '4', wrong: { '6': 'A `return` leaves the function at once. The lines below it do not run.', '1 3': 'The two results are added before anything is printed.', '13': 'That is `1 3` without the space. The two numbers are added.' }, why: 'For 11 the first `return` runs: 1. For 4 it is the last: 3. Together 4.' },
      ],
    },
    {
      id: 'shared',
      stop: 'pl-passing',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { a: 1, b: 2, k: 9 }, out: '11', wrong: { '3': 'The function works on the caller’s own list here, not on a copy.', '12': 'The 9 takes the place of the 1. It is not one more number.' }, why: 'The function changes the first place of the caller’s list. It is 9 and 2 now.' },
        { with: { a: 4, b: 3, k: 7 }, out: '10', wrong: { '7': 'The function works on the caller’s own list here, not on a copy.', '14': 'The 7 takes the place of the 4. It is not one more number.' }, why: 'The function changes the first place of the caller’s list. It is 7 and 3 now.' },
      ],
    },
    {
      id: 'end',
      stop: 'pl-recursion',
      kind: 'line',
      q: 'It should add 1 + 2 + … up to {=n}. Tap the line that is wrong.',
      forms: [
        { with: { n: 4 }, want: '10' },
        { with: { n: 5 }, want: '15' },
      ],
    },
    {
      id: 'same-name',
      stop: 'pl-scope',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { x: 5, a: 3 }, out: '11', wrong: { '9': 'The function has an `x` of its own. The one outside is still 5.', '15': 'Inside the function, `x` is what was handed over: 3.' }, why: 'Two variables with one name. Inside, `x` is 3, so 6 comes back. Outside, it is still 5.' },
        { with: { x: 4, a: 6 }, out: '16', wrong: { '18': 'The function has an `x` of its own. The one outside is still 4.', '12': 'Inside the function, `x` is what was handed over: 6.' }, why: 'Two variables with one name. Inside, `x` is 6, so 12 comes back. Outside, it is still 4.' },
      ],
    },
    {
      id: 'counters',
      stop: 'pl-closures',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { k: 1 }, out: '3 1', wrong: { '3 4': '`a` and `b` were made one by one. Each has a count of its own.', '1 1': 'The count is remembered from call to call.' }, why: '`a` is at 3 after its third call. `b` counts for itself, and this is its first.' },
        { with: { k: 2 }, out: '6 2', wrong: { '6 8': '`a` and `b` were made one by one. Each has a count of its own.', '2 2': 'The count is remembered from call to call.' }, why: '`a` is at 6 after its third call. `b` counts for itself, and this is its first.' },
      ],
    },
  ],
  tasks: [
    {
      id: 'tiles',
      title: 'Square tiles',
      task: 'A floor is `w` by `h` centimetres. Square tiles of one size should cover it, and none may be cut. Read `w` and `h`. Print the side of the **largest** tile that fits.',
      tests: [
        { input: '360 240\n', output: '120\n' },
        { input: '7 5\n', output: '1\n' },
        { input: '48 48\n', output: '48\n' },
        { input: '100 75\n', output: '25\n' },
      ],
      slips: [
        { id: 'short-side', out: ['240\n', '5\n', '48\n', '75\n'], say: 'It fits one side. Along the other side, a tile would have to be cut.' },
        { id: 'smallest', out: ['1\n', '1\n', '1\n', '1\n'], say: 'Tiles of 1 centimetre always fit. The owner wants the largest.' },
      ],
      stops: ['pl-recursion', 'pl-functions'],
    },
    {
      id: 'repair',
      title: 'A broken meter',
      task: 'The program reads a list of readings. −1 means the meter was silent. Write a function that changes **the caller’s list**: every −1 becomes the reading before it. The first is never −1.',
      tests: [
        { input: '5 -1 7\n', output: '5 5 7\n' },
        { input: '3 -1 -1 9\n', output: '3 3 3 9\n' },
        { input: '4 6 8\n', output: '4 6 8\n' },
      ],
      slips: [
        { id: 'untouched', out: ['5 -1 7\n', '3 -1 -1 9\n', '4 6 8\n'], say: 'The caller’s list is still the same. Your function changed something of its own.' },
        { id: 'one-gap', out: ['5 5 7\n', '3 3 -1 9\n', '4 6 8\n'], say: 'Two silent readings in a row: the second one takes over a −1.' },
      ],
      stops: ['pl-passing', 'pl-functions'],
    },
  ],
}
export default checkpoint
