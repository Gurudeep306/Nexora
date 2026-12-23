import type { Checkpoint } from '../shape'

const A = 'june 4\nAsha 120\nRavi ten\nTara -5\nMeena 90\n'
const B = 'july 2\nZoya 40\nIsha 60\n'
const C = 'may 4\nDev 0\nOmar 70\nTara 2o0\nIsha 200\n'
/** Three outputs, one under the other. */
const under = (so: string[], more: string[]) => more.map((s, i) => so[i] + s)
const check = ['Line 2: not a number\nLine 3: not above 0\nGood lines: 2\n', 'Good lines: 2\n', 'Line 1: not above 0\nLine 3: not a number\nGood lines: 2\n']
const save = under(check, ['june.txt: lines 2, sum 210\n', 'july.txt: lines 2, sum 100\n', 'may.txt: lines 2, sum 270\n'])

const checkpoint: Checkpoint = {
  stage: 'errors',
  use: 'Keeps the hostel’s mess money: checks what was typed, saves the month, and finds it again.',
  run: [
    { in: 'june 4' },
    { in: 'Asha 120' },
    { in: 'Ravi ten' },
    { in: 'Tara -5' },
    { in: 'Meena 90' },
    { in: 'june' },
    { out: [['Line 2: not a number', 1]] },
    { out: [['Line 3: not above 0', 2]] },
    { out: [['Good lines: 2', 1]] },
    { out: [['june.txt: lines 2, sum 210', 3]] },
    { out: [['june: most from Asha, 120', 4]] },
  ],
  steps: [
    {
      id: 'read',
      title: 'Survive a bad line',
      task: 'First comes the month and how many lines follow, then a name and an amount on each. If an amount is no number, print which line it is and go on. At the end, print how many were good.',
      tests: [
        { input: 'june 3\nAsha 120\nRavi ten\nMeena 90\n', output: 'Line 2: not a number\nGood lines: 2\n' },
        { input: B, output: check[1] },
        { input: 'may 3\nDev x\nOmar 70\nTara 1o0\n', output: 'Line 1: not a number\nLine 3: not a number\nGood lines: 1\n' },
      ],
      hints: ['Turning a word into a number can fail. Plan for it at that place.', 'Deal with the failure inside the loop. Then the next line still gets its turn.', 'Count a line as good only after its number has worked. The first line is line 1.'],
      slips: [
        { id: 'stops', out: ['Line 2: not a number\nGood lines: 1\n', check[1], 'Line 1: not a number\nGood lines: 0\n'], say: 'It ends at the first bad line. Meena typed hers correctly, and nobody reads it.' },
        { id: 'from-zero', out: ['Line 1: not a number\nGood lines: 2\n', check[1], 'Line 0: not a number\nLine 2: not a number\nGood lines: 1\n'], say: 'The wrong line is blamed. People count from 1.' },
        { id: 'begins', out: ['Line 2: not a number\nGood lines: 2\n', check[1], 'Line 1: not a number\nGood lines: 2\n'], say: 'Tara typed `1o0`, with a letter in it. It begins like a number, but the whole text has to be one.', langs: ['c', 'cpp', 'js'] },
      ],
    },
    {
      id: 'check',
      title: 'Say what is wrong',
      task: 'Nobody pays 0 or less. Write a function that turns the text into an amount, and **fails with a reason** if it can’t: `not a number` or `not above 0`. The loop prints that reason.',
      tests: [
        { input: A, output: check[0] },
        { input: B, output: check[1] },
        { input: C, output: check[2] },
      ],
      hints: ['There are two ways to fail now, and one place that reports them.', 'The function does not print. It hands the reason to whoever called it.', 'First try to make a number. Only then can you ask whether it is above 0.'],
      slips: [
        { id: 'zero-ok', out: [check[0], check[1], 'Line 3: not a number\nGood lines: 3\n'], say: 'Dev pays 0, and that line counts as good. Which amounts are above 0?' },
        { id: 'one-reason', out: ['Line 2: not a number\nLine 3: not a number\nGood lines: 2\n', check[1], 'Line 1: not a number\nLine 3: not a number\nGood lines: 2\n'], say: 'Tara typed −5, and that is a number. Someone who gets the wrong reason looks in the wrong place.' },
        { id: 'begins', out: [check[0], check[1], 'Line 1: not above 0\nGood lines: 3\n'], say: 'Tara typed `2o0`, with a letter in it. It begins like a number, but the whole text has to be one.', langs: ['c', 'cpp', 'js'] },
      ],
    },
    {
      id: 'save',
      title: 'Keep the month',
      task: 'Write the good lines into a file named after the month, such as `june.txt`. Close it. Then open it again and count and add up **what is in the file**.',
      tests: [
        { input: A, output: save[0] },
        { input: B, output: save[1] },
        { input: C, output: save[2] },
      ],
      hints: ['Opening a file for writing empties it. So open it once, before the first line is written.', 'Each good line goes into the file with a line end after it.', 'Close it before you read. Then go through it line by line: the amount is the second word.'],
      slips: [
        { id: 'overwrites', out: under(check, ['june.txt: lines 1, sum 90\n', 'july.txt: lines 1, sum 60\n', 'may.txt: lines 1, sum 200\n']), say: 'Only the last line is left in the file. How often do you open it for writing?' },
        { id: 'first-line', out: under(check, ['june.txt: lines 1, sum 120\n', 'july.txt: lines 1, sum 40\n', 'may.txt: lines 1, sum 70\n']), say: 'You read one line and stop. A file has to be read until nothing is left.' },
      ],
    },
    {
      id: 'find',
      title: 'Look a month up',
      task: 'The last word is a month to look up. Open its file and print who paid most, and how much. If there is no such file, say so: `august: no file`.',
      tests: [
        { input: A + 'june\n', output: save[0] + 'june: most from Asha, 120\n' },
        { input: B + 'august\n', output: save[1] + 'august: no file\n' },
        { input: C + 'may\n', output: save[2] + 'may: most from Isha, 200\n' },
      ],
      hints: ['The name of the file comes from the last word, not from the month above.', 'Opening can fail. That is no crash, it is one of the two answers.', 'If it opens: go through the lines and keep the name and amount of the best so far.'],
      slips: [
        { id: 'made-up', out: [save[0] + 'june: most from Asha, 120\n', save[1] + 'august: most from nobody, 0\n', save[2] + 'may: most from Isha, 200\n'], say: 'Nobody has written anything down for August. That is different from “nobody paid”.' },
        { id: 'same-month', out: [save[0] + 'june: most from Asha, 120\n', save[1] + 'august: most from Isha, 60\n', save[2] + 'may: most from Isha, 200\n'], say: 'Isha paid 60 in July. Which file did you open for August?' },
      ],
    },
  ],
  questions: [
    {
      id: 'way',
      stop: 'pl-errors',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { n: -5 }, out: '1 3 4', wrong: { '1 2 3 4': 'When `work` fails, it leaves at once. The 2 comes after that.', '1 3': 'The failure has been dealt with, so the program goes on.', '1 2 4': '−5 is below 0. This time `work` fails.' }, why: 'It fails after the 1, so the 2 is skipped. The 3 deals with it, and then the program goes on.' },
        { with: { n: 5 }, out: '1 2 4', wrong: { '1 2 3 4': 'The 3 is only for a failure. Nothing fails here.', '1 3 4': '5 is not below 0. This time nothing fails.', '1 2': 'The last line runs in both cases.' }, why: 'Nothing fails, so `work` gets to its end and the 3 is skipped. The 4 always comes.' },
      ],
    },
    {
      id: 'modes',
      stop: 'pl-files',
      kind: 'type',
      q: 'What is in the file at the end? Type its words in order.',
      forms: [
        { with: { a: 'tea', b: 'milk', c: 'rice' }, out: 'milk rice', wrong: { 'tea milk rice': 'The second time it is opened for writing again, and that empties it.', rice: 'The last time something is added at the end. What is there stays.', milk: 'The rice is added at the end.' }, why: 'Writing begins with an empty file, so the tea is gone. Adding keeps the milk and puts the rice below it.' },
        { with: { a: 'pen', b: 'ink', c: 'book' }, out: 'ink book', wrong: { 'pen ink book': 'The second time it is opened for writing again, and that empties it.', book: 'The last time something is added at the end. What is there stays.', ink: 'The book is added at the end.' }, why: 'Writing begins with an empty file, so the pen is gone. Adding keeps the ink and puts the book below it.' },
      ],
    },
    {
      id: 'trace',
      stop: 'pl-debugging',
      kind: 'type',
      q: 'Someone put a print into the loop to look inside. What does it show?',
      forms: [
        { with: { a: 4, b: 9, c: 2, d: 7 }, out: '4 9 9 9', wrong: { '4 9 2 7': 'It prints `best`, not `x`.', '9': 'The print is inside the loop, so it runs in every round.', '4 9': 'It prints in every round, also when `best` stays the same.' }, why: '`best` starts at 4 and becomes 9 in the second round. After that nothing is larger.' },
        { with: { a: 5, b: 3, c: 8, d: 6 }, out: '5 5 8 8', wrong: { '5 3 8 6': 'It prints `best`, not `x`.', '8': 'The print is inside the loop, so it runs in every round.', '5 8': 'It prints in every round, also when `best` stays the same.' }, why: '`best` starts at 5 and becomes 8 in the third round. The other rounds change nothing.' },
      ],
    },
    {
      id: 'menu',
      stop: 'pl-errors',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { x: 'pen' }, out: 'no bill', wrong: { '50': 'The pen is not left out in silence. `total` ends there and hands the failure on.', '20': '`total` hands back no number at all when an item is missing.', '0': '`total` hands back no number at all when an item is missing.' }, why: 'There is no price for a pen. The failure goes up through `total`, past the milk, to where it is dealt with.' },
        { with: { x: 'milk' }, out: '80', wrong: { 'no bill': 'Everything in this order is on the menu.', '50': 'The milk is there twice, and it counts twice.' }, why: 'Nothing fails: 20 for the tea and two times 30 for the milk.' },
      ],
    },
    {
      id: 'warmer',
      stop: 'pl-debugging',
      kind: 'line',
      q: 'It should count the days that were warmer than the day before, but it prints 3. Tap the line that is wrong.',
      forms: [
        { with: { a: 20, b: 23, c: 21, d: 25 }, want: '2' },
        { with: { a: 20, b: 24, c: 23, d: 22 }, want: '1' },
      ],
    },
    {
      id: 'blank',
      stop: 'pl-files',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { text: 'tea\\n\\nmilk\\nrice\\n' }, out: '1 3 4', wrong: { '1 2 3': 'The empty line is counted before it is skipped.', '1 2 3 4': 'For the empty line nothing is printed.' }, why: 'The file has four lines, and the second is empty. It counts, but it is not printed.' },
        { with: { text: '\\ntea\\n\\nmilk\\n' }, out: '2 4', wrong: { '1 2': 'The empty lines are counted before they are skipped.', '1 2 3 4': 'For an empty line nothing is printed.' }, why: 'The file has four lines, and the first and third are empty. They count, but they are not printed.' },
      ],
    },
    {
      id: 'refuse',
      stop: 'pl-errors',
      kind: 'line',
      q: 'Nobody can take out −5. It should print `refused {=b}`. Tap the line that is wrong.',
      forms: [
        { with: { b: 100 }, want: 'refused 100' },
        { with: { b: 250 }, want: 'refused 250' },
      ],
    },
    {
      id: 'missing',
      stop: 'pl-files',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { f: 'bets.txt' }, out: '5', wrong: { '70': 'Look at the two file names, letter by letter.', '0': 'Look at what is taken when the file is not there.' }, why: 'The 70 is in `best.txt`. There is no `bets.txt`, so the 5 is taken.' },
        { with: { f: 'best.txt' }, out: '70', wrong: { '5': 'The 5 is only for a missing file. Is this one missing?', '75': 'It is one or the other. Nothing is added.' }, why: 'The file is there, so its 70 is read. The 5 is not needed.' },
      ],
    },
    {
      id: 'broken',
      stop: 'pl-debugging',
      kind: 'pick',
      q: 'A bill has three steps: 3 cups at 20 rupees, then 10 percent off, then 20 rupees for delivery. You print the amount after each step: {=seen}. Which step is broken?',
      forms: [
        { with: { seen: '60, 54, 34' }, options: ['The cups', 'The 10 percent', 'The delivery', 'None of them'], answer: 2, miss: ['3 times 20 is 60. The first look is right.', '10 percent of 60 is 6, and 54 is left. That is right.', '', '54 and 20 more should be 74.'], why: 'The first two are right. The third should be 74: delivery is taken off instead of added.' },
        { with: { seen: '60, 6, 26' }, options: ['The cups', 'The 10 percent', 'The delivery', 'None of them'], answer: 1, miss: ['3 times 20 is 60. The first look is right.', '', '6 and 20 more is 26. This step works, but it got a wrong number.', '60 less 10 percent should be 54.'], why: 'The first wrong number shows where to look. Only the 6 is left of 60, not the 54.' },
      ],
    },
    {
      id: 'hidden',
      stop: 'pl-errors',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { a: 70, b: 50 }, out: '40', wrong: { '60': 'The `x` is not left out. It goes in as a 0, and it is counted.', '120': 'The sum is divided by the number of words.' }, why: 'The `x` turns into a 0 without a word: 120 divided by 3. That is how a hidden failure becomes a wrong answer.' },
        { with: { a: 90, b: 60 }, out: '50', wrong: { '75': 'The `x` is not left out. It goes in as a 0, and it is counted.', '150': 'The sum is divided by the number of words.' }, why: 'The `x` turns into a 0 without a word: 150 divided by 3. That is how a hidden failure becomes a wrong answer.' },
      ],
    },
  ],
  tasks: [
    {
      id: 'second',
      title: 'Right for some lists',
      task: 'This program should print the second-highest mark. Equal marks count once. It is right for some lists and wrong for others. Find out why, and repair it.',
      tests: [
        { input: '90 70 50\n', output: '70\n' },
        { input: '50 70 90\n', output: '70\n' },
        { input: '90 90 60\n', output: '60\n' },
        { input: '40 80 60 80\n', output: '60\n' },
      ],
      slips: [
        { id: 'order', out: ['70\n', '0\n', '60\n', '60\n'], say: 'With 50, 70, 90 it still says 0. What happens to the old best when a better one comes?' },
        { id: 'twice', out: ['70\n', '70\n', '90\n', '80\n'], say: 'With 90, 90, 60 it says 90. The same mark got both places.' },
      ],
      stops: ['pl-debugging'],
    },
    {
      id: 'warmest',
      title: 'The thermometer’s file',
      task: '`room.txt` has one reading per line. Some lines are empty, and some say `error`. Print the warmest reading and how many lines say `error`. If there is no reading at all, print `no readings`.',
      tests: [
        { input: '21\nerror\n24\n', output: '24 1\n' },
        { input: 'error\nerror\n', output: 'no readings\n' },
        { input: '-3\n\n-7\n', output: '-3 0\n' },
        { input: '30\n31\n29\n', output: '31 0\n' },
      ],
      slips: [
        { id: 'from-zero', out: ['24 1\n', 'no readings\n', '0 0\n', '31 0\n'], say: 'It was never 0 degrees in this room. What did your best start with?' },
        { id: 'zero-if-none', out: ['24 1\n', '0 2\n', '-3 0\n', '31 0\n'], say: 'Only errors, and it still says 0 degrees. Nobody measured that.' },
        { id: 'blank-too', out: ['24 1\n', 'no readings\n', '-3 1\n', '31 0\n'], say: 'An empty line is no error. It is just empty.' },
      ],
      stops: ['pl-files', 'pl-errors'],
    },
  ],
}
export default checkpoint
