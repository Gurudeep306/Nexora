import type { Checkpoint } from '../shape'

const CHAI = 'Chai Point\n1250 4\n'
const UDUPI = 'Udupi Cafe\n999 5\n'
const MOMO = 'Momo\n300 7\n'
const read = ['Chai Point: 1250 rupees for 4 people\n', 'Udupi Cafe: 999 rupees for 5 people\n', 'Momo: 300 rupees for 7 people\n']
const share = ['Each: 312, left over: 2\n', 'Each: 199, left over: 4\n', 'Each: 42, left over: 6\n'].map((s, i) => read[i] + s)
const tip = ['With tip: 1375.00\n', 'With tip: 1048.95\n', 'With tip: 300.00\n'].map((s, i) => share[i] + s)
/** Each of the three outputs so far, with more under it. */
const after = (so: string[], more: string[]) => more.map((s, i) => so[i] + s)

const checkpoint: Checkpoint = {
  stage: 'values',
  use: 'Dinner with friends: who pays how much, with the tip.',
  run: [
    { in: 'Chai Point' },
    { in: '1250 4' },
    { in: '10' },
    { out: [['Chai Point: 1250 rupees for 4 people', 1]] },
    { out: [['Each: 312, left over: 2', 2]] },
    { out: [['With tip: 1375.00', 3]] },
    { out: [['Tip     125.00', 4]] },
    { out: [['Each    343.75', 4]] },
  ],
  steps: [
    {
      id: 'read',
      title: 'Read the bill',
      task: 'The program reads the name of the place. Read the bill and the number of people from the next line too, and print all three as shown.',
      tests: [
        { input: CHAI, output: read[0] },
        { input: UDUPI, output: read[1] },
        { input: MOMO, output: read[2] },
      ],
      hints: ['The second line holds two whole numbers with a space between them.', 'Give each of them a name, such as `bill` and `people`.', 'Print one text with three gaps: the place, the bill and the people.'],
      slips: [
        { id: 'swapped', out: ['Chai Point: 4 rupees for 1250 people\n', 'Udupi Cafe: 5 rupees for 999 people\n', 'Momo: 7 rupees for 300 people\n'], say: 'That is a very cheap dinner for a crowd. Which number comes first in the input?' },
        { id: 'glued', out: ['Chai Point:1250 rupees for4 people\n', 'Udupi Cafe:999 rupees for5 people\n', 'Momo:300 rupees for7 people\n'], say: 'The values are right, but two spaces are missing. A space inside the quotes is printed too.' },
      ],
    },
    {
      id: 'share',
      title: 'Whole rupees each',
      task: 'Under that, print how many whole rupees each person pays, and how many are left over.',
      tests: [
        { input: CHAI, output: share[0] },
        { input: UDUPI, output: share[1] },
        { input: MOMO, output: share[2] },
      ],
      hints: ['How many whole times does the number of people fit into the bill?', 'What is left over is the remainder, `%`.', 'Both answers come from the same two numbers: the bill first, then the people.'],
      slips: [
        { id: 'rest-flipped', out: after(read, ['Each: 312, left over: 4\n', 'Each: 199, left over: 5\n', 'Each: 42, left over: 7\n']), say: 'What is left over is always the number of people. In a remainder, the number being shared comes first.' },
        { id: 'both-flipped', out: after(read, ['Each: 0, left over: 2\n', 'Each: 0, left over: 4\n', 'Each: 0, left over: 6\n']), say: 'Nobody pays anything. You share the people among the rupees. Turn the division around.' },
        { id: 'fraction', langs: ['python', 'js'], out: after(read, ['Each: 312.5, left over: 2\n', 'Each: 199.8, left over: 4\n', 'Each: 42.857142857142854, left over: 6\n']), say: 'These are not whole rupees. A plain `/` keeps the fraction.' },
      ],
    },
    {
      id: 'tip',
      title: 'Add the tip',
      task: 'A third line gives the tip in percent. Print the bill with the tip, with two digits after the point.',
      tests: [
        { input: CHAI + '10\n', output: tip[0] },
        { input: UDUPI + '5\n', output: tip[1] },
        { input: MOMO + '0\n', output: tip[2] },
      ],
      hints: ['10 percent of the bill is the bill times 10, divided by 100.', 'The tip can have paise, so divide with decimals. Whole numbers would lose them.', 'Keep the tip in a variable. Add it to the bill, and print the sum with two digits.'],
      slips: [
        { id: 'no-paise', out: after(share, ['With tip: 1375.00\n', 'With tip: 1048.00\n', 'With tip: 300.00\n']), say: 'The paise are gone: 5 percent of 999 is 49.95. Where does a whole division cut them off?' },
        { id: 'only-tip', out: after(share, ['With tip: 125.00\n', 'With tip: 49.95\n', 'With tip: 0.00\n']), say: 'That is the tip alone. The line asks for the bill with the tip.' },
      ],
    },
    {
      id: 'tidy',
      title: 'A tidy end',
      task: 'Add two lines: the tip, and what each person pays now. Print the word in 4 places, then the amount in **10** places, with two digits after the point.',
      tests: [
        { input: CHAI + '10\n', output: tip[0] + 'Tip     125.00\nEach    343.75\n' },
        { input: UDUPI + '5\n', output: tip[1] + 'Tip      49.95\nEach    209.79\n' },
        { input: MOMO + '0\n', output: tip[2] + 'Tip       0.00\nEach     42.86\n' },
      ],
      hints: ['`Tip` has three letters, so it needs one space after it to fill 4 places.', 'Ask for a width of 10 and two digits together, in one gap.', 'Each person pays the bill **with** the tip, divided by the people.'],
      slips: [
        { id: 'without-tip', out: after(tip, ['Tip     125.00\nEach    312.50\n', 'Tip      49.95\nEach    199.80\n', 'Tip       0.00\nEach     42.86\n']), say: 'The last line shares the bill without the tip. The waiter would get nothing.' },
        { id: 'no-width', out: after(tip, ['Tip 125.00\nEach 343.75\n', 'Tip 49.95\nEach 209.79\n', 'Tip 0.00\nEach 42.86\n']), say: 'The amounts are right, but they do not line up. Give each of them 10 places.' },
      ],
    },
  ],
  questions: [
    {
      id: 'copy',
      stop: 'pl-variables',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { a: 5, c: 3 }, out: '5 8', wrong: { '8 8': 'That would need `b` to follow `a`. It does not.', '5 5': '`a` does change: the third line stores a new value in it.' }, why: '`b` takes the value `a` has at that moment, 5. Then `a` becomes 8, and `b` stays.' },
        { with: { a: 7, c: 2 }, out: '7 9', wrong: { '9 9': 'That would need `b` to follow `a`. It does not.', '7 7': '`a` does change: the third line stores a new value in it.' }, why: '`b` takes the value `a` has at that moment, 7. Then `a` becomes 9, and `b` stays.' },
      ],
    },
    {
      id: 'bits',
      stop: 'pl-bits',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { a: 12, b: 10 }, out: '8 14 6', wrong: { '8 22 6': '`|` is not plus. A bit that is on in both numbers is on once.', '8 6 14': 'The last two are the other way round: `^` is on only where the bits differ.' }, why: '12 is 1100 and 10 is 1010. Both: 1000. At least one: 1110. Exactly one: 0110.' },
        { with: { a: 13, b: 6 }, out: '4 15 11', wrong: { '4 19 11': '`|` is not plus. A bit that is on in both numbers is on once.', '4 11 15': 'The last two are the other way round: `^` is on only where the bits differ.' }, why: '13 is 1101 and 6 is 0110. Both: 0100. At least one: 1111. Exactly one: 1011.' },
      ],
    },
    {
      id: 'average',
      stop: 'pl-numbers',
      kind: 'line',
      q: 'It should print the average. Tap the line that is wrong.',
      forms: [
        { with: { a: 70, b: 85 }, want: '77.5' },
        { with: { a: 64, b: 81 }, want: '72.5' },
      ],
    },
    {
      id: 'join',
      stop: 'pl-text',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { a: '12', b: '3' }, out: '123', wrong: { '15': 'The quotes make them texts, and texts are not added up.', '12 3': 'Nothing in the program prints a space.' }, why: 'Both are texts, so the second is put right behind the first.' },
        { with: { a: '40', b: '2' }, out: '402', wrong: { '42': 'The quotes make them texts, and texts are not added up.', '40 2': 'Nothing in the program prints a space.' }, why: 'Both are texts, so the second is put right behind the first.' },
      ],
    },
    {
      id: 'update',
      stop: 'pl-variables',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { x: 4 }, out: '7 15', wrong: { '7 12': 'When `x` is added in the fourth line, it is already 7, not 4.', '4 12': 'The third line changes `x`.' }, why: '`y` becomes 8, `x` becomes 7, and then `y` becomes 8 + 7. Each line uses what the names hold right then.' },
        { with: { x: 3 }, out: '5 11', wrong: { '5 9': 'When `x` is added in the fourth line, it is already 5, not 3.', '3 9': 'The third line changes `x`.' }, why: '`y` becomes 6, `x` becomes 5, and then `y` becomes 6 + 5. Each line uses what the names hold right then.' },
      ],
    },
    {
      id: 'read-two',
      stop: 'pl-input-output',
      kind: 'line',
      q: 'It reads two numbers and should print their sum. Tap the line that is wrong.',
      forms: [
        { stdin: '4 5\n', want: '9' },
        { stdin: '20 7\n', want: '27' },
      ],
    },
    {
      id: 'divide',
      stop: 'pl-numbers',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { a: 17, b: 5 }, out: '3 2', wrong: { '3.4 2': 'The first one is a whole division: the fraction is cut off.', '2 3': 'The other way round: first how many times, then what is left.', '3 4': 'What is left is 17 minus 15, not the digit after the point.' }, why: '5 fits into 17 three times. That is 15, and 2 are left.' },
        { with: { a: 23, b: 4 }, out: '5 3', wrong: { '5.75 3': 'The first one is a whole division: the fraction is cut off.', '3 5': 'The other way round: first how many times, then what is left.', '6 3': 'A whole division never rounds up.' }, why: '4 fits into 23 five times. That is 20, and 3 are left.' },
      ],
    },
    {
      id: 'letter',
      stop: 'pl-text',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { a: 'C', k: 2 }, out: 'E', wrong: { C2: 'The 2 is added to the number behind the letter, not written after it.', D: 'Two on, not one: C, then D, then E.', '69': 'That is its code. The last step turns the code back into a letter.' }, why: 'Behind every letter is a number, and the letters stand in order. Two after C is E.' },
        { with: { a: 'M', k: 3 }, out: 'P', wrong: { M3: 'The 3 is added to the number behind the letter, not written after it.', O: 'Three on, not two: M, then N, O, P.', '80': 'That is its code. The last step turns the code back into a letter.' }, why: 'Behind every letter is a number, and the letters stand in order. Three after M is P.' },
      ],
    },
    {
      id: 'equal',
      stop: 'pl-numbers',
      kind: 'pick',
      q: 'What does it say about {=a} + {=b} and {=s}?',
      forms: [
        { with: { a: '0.1', b: '0.2', s: '0.3' }, options: ['They are equal', 'They are not equal', 'It stops with an error'], answer: 1, miss: ['On paper, yes. The computer keeps 0.1 and 0.2 only nearly.', '', 'Decimals can be compared. It is just rarely a good idea.'], why: '0.1 and 0.2 have no exact place in memory. Their sum ends up a tiny bit above 0.3.' },
        { with: { a: '0.5', b: '0.25', s: '0.75' }, options: ['It stops with an error', 'They are not equal', 'They are equal'], answer: 2, miss: ['Decimals can be compared. It is just rarely a good idea.', 'True for 0.1 and 0.2. A half and a quarter are kept exactly.', ''], why: 'Halves, quarters and eighths are kept exactly in memory, so nothing is lost here.' },
      ],
    },
    {
      id: 'shift',
      stop: 'pl-bits',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { n: 5, k: 2 }, out: '20 2', wrong: { '10 2': 'Every place doubles the number. Two places make it four times as big.', '20 2.5': 'The last bit falls off the row. There is no half a bit.', '7 4': 'A shift slides the bits. It does not add or subtract.' }, why: '101 slid two places left is 10100, or 20. One place right, the last bit falls off: 10, or 2.' },
        { with: { n: 7, k: 3 }, out: '56 3', wrong: { '21 3': 'Every place doubles the number. Three places make it eight times as big.', '56 3.5': 'The last bit falls off the row. There is no half a bit.', '10 6': 'A shift slides the bits. It does not add or subtract.' }, why: '111 slid three places left is 111000, or 56. One place right, the last bit falls off: 11, or 3.' },
      ],
    },
  ],
  tasks: [
    {
      id: 'notes',
      title: 'Out of the till',
      task: 'Read an amount in rupees. Pay it with as few notes of 500, 100 and 10 as you can, and the rest in coins of 1. Print the four numbers.',
      tests: [
        { input: '1789\n', output: '3 2 8 9\n' },
        { input: '500\n', output: '1 0 0 0\n' },
        { input: '99\n', output: '0 0 9 9\n' },
        { input: '2640\n', output: '5 1 4 0\n' },
      ],
      slips: [
        { id: 'whole', out: ['3 17 178 9\n', '1 5 50 0\n', '0 0 9 9\n', '5 26 264 0\n'], say: 'You pay the whole amount again with every kind of note. What is left after the 500s?' },
        { id: 'tens', out: ['3 2 28 9\n', '1 0 0 0\n', '0 0 9 9\n', '5 1 14 0\n'], say: 'The 10s still pay what the 100s have already paid.' },
      ],
      stops: ['pl-numbers', 'pl-variables'],
    },
    {
      id: 'secret',
      title: 'A secret letter',
      task: 'The program reads a capital letter and a number `k`. Print the letter `k` places later in the alphabet. After Z comes A again.',
      tests: [
        { input: 'X 3\n', output: 'A\n' },
        { input: 'A 1\n', output: 'B\n' },
        { input: 'M 25\n', output: 'L\n' },
      ],
      slips: [
        { id: 'past-z', out: ['[\n', 'B\n', 'f\n'], say: 'You ran past Z. A remainder can bring you back to the start.' },
        { id: 'from-zero', out: ['N\n', 'O\n', 'Y\n'], say: 'The remainder is taken from the letter’s code, and A has the code 65. Which number should A have?' },
      ],
      stops: ['pl-text', 'pl-numbers'],
    },
  ],
}
export default checkpoint
