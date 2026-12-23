import type { Checkpoint } from '../shape'

/** What three shops sold: item, pieces, price of one. */
const DAYS = [
  '5\ntea 3 10\nsamosa 4 15\ntea 2 10\npen 1 20\nsamosa 2 15\n',
  '6\nmilk 2 30\nbread 1 40\negg 12 6\nmilk 1 30\njam 1 85\nbread 2 40\n',
  '3\npen 2 20\nink 1 40\ncap 3 5\n',
]
const tests = (out: string[]) => DAYS.map((input, i) => ({ input, output: out[i] }))
/** Three outputs, one under the other. */
const under = (so: string[], more: string[]) => more.map((s, i) => so[i] + s)
const sums = ['5 sales, 160 rupees\n', '6 sales, 367 rupees\n', '3 sales, 95 rupees\n']
const biggest = under(sums, ['Biggest: samosa, 60\n', 'Biggest: jam, 85\n', 'Biggest: pen, 40\n'])
const items = under(biggest, ['tea 50\nsamosa 90\npen 20\n', 'milk 90\nbread 120\negg 72\njam 85\n', 'pen 40\nink 40\ncap 15\n'])

const checkpoint: Checkpoint = {
  stage: 'collections',
  use: 'Turns the notes of a shop’s day into what the owner wants to know.',
  run: [
    { in: '5' },
    { in: 'tea 3 10' },
    { in: 'samosa 4 15' },
    { in: 'tea 2 10' },
    { in: 'pen 1 20' },
    { in: 'samosa 2 15' },
    { out: [['5 sales, 160 rupees', 1]] },
    { out: [['Biggest: samosa, 60', 2]] },
    { out: [['tea 50', 3]] },
    { out: [['samosa 90', 3]] },
    { out: [['pen 20', 3]] },
    { out: [['1. samosa 90', 4]] },
    { out: [['2. tea 50', 4]] },
    { out: [['3. pen 20', 4]] },
  ],
  steps: [
    {
      id: 'sum',
      title: 'Count the money',
      task: 'The program reads how many sales there were. Each sale is a line: item, pieces, price of one piece. Print the number of sales and the money of the day.',
      tests: tests(sums),
      hints: ['One sale brings in its pieces times its price.', 'Read one line in every round of the loop.', 'Start a total at 0 before the loop, and print it after the loop.'],
      slips: [
        { id: 'one-each', out: ['5 sales, 70 rupees\n', '6 sales, 231 rupees\n', '3 sales, 65 rupees\n'], say: 'You add the price once per line. Three teas bring in three times the price.' },
        { id: 'pieces', out: ['12 sales, 160 rupees\n', '19 sales, 367 rupees\n', '6 sales, 95 rupees\n'], say: 'The money is right. But that is the number of pieces, and one line is one sale.' },
      ],
    },
    {
      id: 'biggest',
      title: 'The biggest sale',
      task: 'Under that, print the item and the money of the **biggest single sale**. If two are equally big, take the first.',
      tests: tests(biggest),
      hints: ['Keep the best money so far, and the name that belongs to it.', 'Both change together, when a sale brings in more.', 'More, not "as much": then the first one stays when two are equal.'],
      slips: [
        { id: 'price', out: under(sums, ['Biggest: pen, 20\n', 'Biggest: jam, 85\n', 'Biggest: ink, 40\n']), say: 'That is the dearest item. The biggest sale is about pieces times price.' },
        { id: 'last', out: under(sums, ['Biggest: samosa, 60\n', 'Biggest: jam, 85\n', 'Biggest: ink, 40\n']), say: 'When two are equal, the first one should win. Is your question "more", or "at least as much"?' },
      ],
    },
    {
      id: 'items',
      title: 'Item by item',
      task: 'Then print one line for each item with **all** the money it brought in. Take the items in the order in which they were first sold.',
      tests: tests(items),
      hints: ['When you meet an item again, its money grows. When it is new, it starts.', 'Which item is it, and how much so far? That is what a map is for.', 'Many maps forget the order. A list of the names, in the order they came, keeps it.'],
      slips: [
        { id: 'overwritten', out: under(biggest, ['tea 20\nsamosa 30\npen 20\n', 'milk 30\nbread 80\negg 72\njam 85\n', 'pen 40\nink 40\ncap 15\n']), say: 'Only the last sale of each item is left. Add to the old value instead of replacing it.' },
        { id: 'every-line', out: under(biggest, ['tea 30\nsamosa 60\ntea 20\npen 20\nsamosa 30\n', 'milk 60\nbread 40\negg 72\nmilk 30\njam 85\nbread 80\n', 'pen 40\nink 40\ncap 15\n']), say: 'Tea is there twice. Each item should get one line, with its sales added up.' },
        { id: 'alphabet', out: under(biggest, ['pen 20\nsamosa 90\ntea 50\n', 'bread 120\negg 72\njam 85\nmilk 90\n', 'cap 15\nink 40\npen 40\n']), say: 'The sums are right, but the items are sorted by name. Print them in the order they were first sold.' },
      ],
    },
    {
      id: 'top',
      title: 'The top three',
      task: 'At the end, print the best three items, the most money first, with their places: `1. samosa 90`. Equal ones stay in the order they were sold.',
      tests: tests(under(items, ['1. samosa 90\n2. tea 50\n3. pen 20\n', '1. bread 120\n2. milk 90\n3. jam 85\n', '1. pen 40\n2. ink 40\n3. cap 15\n'])),
      hints: ['Sort the names, but let the money decide the order.', 'Largest first is the other way round from the usual order.', 'Stop after three places.'],
      slips: [
        { id: 'smallest', out: under(items, ['1. pen 20\n2. tea 50\n3. samosa 90\n', '1. egg 72\n2. jam 85\n3. milk 90\n', '1. cap 15\n2. pen 40\n3. ink 40\n']), say: 'The weakest item has the first place. Turn the order around.' },
        { id: 'all', out: under(items, ['1. samosa 90\n2. tea 50\n3. pen 20\n', '1. bread 120\n2. milk 90\n3. jam 85\n4. egg 72\n', '1. pen 40\n2. ink 40\n3. cap 15\n']), say: 'The second shop sold four items. Only three get a place.' },
        { id: 'turned', out: under(items, ['1. samosa 90\n2. tea 50\n3. pen 20\n', '1. bread 120\n2. milk 90\n3. jam 85\n', '1. ink 40\n2. pen 40\n3. cap 15\n']), say: 'Pen and ink both made 40, and pen was sold first. Something swaps equal ones, such as a reverse at the end.' },
      ],
    },
  ],
  questions: [
    {
      id: 'places',
      stop: 'pl-arrays',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { a: 5, b: 7, c: 2, d: 9 }, out: '11', wrong: { '9': 'Places are counted from 0. Place 1 holds the second number.', '16': 'The second line puts a new number into place 1.' }, why: 'Place 1 takes the 2 from place 2. Place 3 holds the 9. Together 11.' },
        { with: { a: 4, b: 8, c: 3, d: 6 }, out: '9', wrong: { '11': 'Places are counted from 0. Place 1 holds the second number.', '14': 'The second line puts a new number into place 1.' }, why: 'Place 1 takes the 3 from place 2. Place 3 holds the 6. Together 9.' },
      ],
    },
    {
      id: 'fields',
      stop: 'pl-strings',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { s: 'a,b,,c' }, out: '4', wrong: { '3': 'Between two commas in a row there is an empty piece. It counts too.', '6': 'It counts the pieces between the commas, not the letters.' }, why: 'Three commas cut the text into four pieces. One of them is empty.' },
        { with: { s: '5,,8' }, out: '3', wrong: { '2': 'Between two commas in a row there is an empty piece. It counts too.', '4': 'It counts the pieces between the commas, not the letters.' }, why: 'Two commas cut the text into three pieces. The middle one is empty.' },
      ],
    },
    {
      id: 'all',
      stop: 'pl-arrays',
      kind: 'line',
      q: 'It should add up all the numbers. Tap the line that is wrong.',
      forms: [
        { with: { a: 6, b: 2, c: 5 }, want: '13' },
        { with: { a: 9, b: 1, c: 4 }, want: '14' },
      ],
    },
    {
      id: 'column',
      stop: 'pl-grids',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { c: 1 }, out: '7', wrong: { '5': 'Places are counted from 0, so 1 is the second place of a row.', '15': 'It takes one number from every row, not the whole second row.' }, why: 'The second place of each row: 2 and 5. That is a column of the grid.' },
        { with: { c: 2 }, out: '9', wrong: { '7': 'Places are counted from 0, so 2 is the third place of a row.', '15': 'It takes one number from every row, not a whole row.' }, why: 'The third place of each row: 3 and 6. That is a column of the grid.' },
      ],
    },
    {
      id: 'letters',
      stop: 'pl-maps-sets',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { w: 'banana', x: 'a' }, out: '3 3', wrong: { '3 6': 'The second number counts the different letters. Every letter is in there once.', '1 3': 'The count grows each time the letter comes.' }, why: 'There are three a, and three different letters: b, a and n.' },
        { with: { w: 'pepper', x: 'e' }, out: '2 3', wrong: { '2 6': 'The second number counts the different letters. Every letter is in there once.', '1 3': 'The count grows each time the letter comes.' }, why: 'There are two e, and three different letters: p, e and r.' },
      ],
    },
    {
      id: 'cheaper',
      stop: 'pl-iteration',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { a: 120, b: 80, c: 100 }, out: '200', wrong: { '270': '80 is below 100, so it is left out.', '220': 'Each price that stays loses 10 before it is added.', '110': '100 is not below 100, so it stays.' }, why: '80 is left out. 110 and 90 are added.' },
        { with: { a: 50, b: 200, c: 130 }, out: '310', wrong: { '350': '50 is below 100, so it is left out.', '330': 'Each price that stays loses 10 before it is added.' }, why: '50 is left out. 190 and 120 are added.' },
      ],
    },
    {
      id: 'tea',
      stop: 'pl-maps-sets',
      kind: 'line',
      q: 'It should print how many teas were sold in all. Tap the line that is wrong.',
      forms: [
        { with: { a: 3, b: 4, c: 2 }, want: '5' },
        { with: { a: 6, b: 1, c: 5 }, want: '11' },
      ],
    },
    {
      id: 'around',
      stop: 'pl-strings',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { w: 'desk' }, out: 'ksed', wrong: { desk: 'The last letter comes out first.', k: 'All the letters come out, not only the last one.' }, why: 'The letters come out from the last to the first.' },
        { with: { w: 'lamp' }, out: 'pmal', wrong: { lamp: 'The last letter comes out first.', p: 'All the letters come out, not only the last one.' }, why: 'The letters come out from the last to the first.' },
      ],
    },
    {
      id: 'marks',
      stop: 'pl-iteration',
      kind: 'line',
      q: 'It should print the marks with the best one first. Tap the line that is wrong.',
      forms: [
        { with: { a: 7, b: 9, c: 4 }, want: '9 7 4' },
        { with: { a: 5, b: 2, c: 8 }, want: '8 5 2' },
      ],
    },
    {
      id: 'different',
      stop: 'pl-maps-sets',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { a: 4, b: 4, c: 2, d: 7, e: 2 }, out: '3', wrong: { '5': 'A number that is already there is not counted again.', '1': '4 and 2 are counted as well, once each.' }, why: 'Only 4, 2 and 7 are different.' },
        { with: { a: 1, b: 1, c: 1, d: 5, e: 1 }, out: '2', wrong: { '5': 'A number that is already there is not counted again.', '1': '1 is counted as well, once.' }, why: 'Only 1 and 5 are different.' },
      ],
    },
  ],
  tasks: [
    {
      id: 'seats',
      title: 'Seats together',
      task: 'The program reads `rows`, `k`, and then the rows of a cinema: `.` is a free seat, `#` is taken. Print the number of the first row with `k` free seats **side by side**, or `none`. Rows are counted from 1.',
      tests: [
        { input: '3 3\n#..#.\n..#..\n#...#\n', output: '3\n' },
        { input: '2 2\n#.#.\n.#.#\n', output: 'none\n' },
        { input: '2 1\n##\n.#\n', output: '2\n' },
        { input: '2 2\n..##\n....\n', output: '1\n' },
      ],
      slips: [
        { id: 'apart', out: ['1\n', '1\n', '2\n', '1\n'], say: 'There are enough free seats in that row, but someone sits in between.' },
        { id: 'from-zero', out: ['2\n', 'none\n', '1\n', '0\n'], say: 'You are one row too far in front. Nobody finds row 0 in a cinema.' },
      ],
      stops: ['pl-grids', 'pl-strings'],
    },
    {
      id: 'both',
      title: 'On both lists',
      task: 'Two friends wrote shopping lists, and the program reads both. Print the things that are on **both** lists, each one once, in order of the alphabet, one on each line.',
      tests: [
        { input: 'rice tea milk rice\nmilk sugar rice rice\n', output: 'milk\nrice\n' },
        { input: 'tea milk\nmilk\n', output: 'milk\n' },
        { input: 'onion apple bread\nbread apple onion apple\n', output: 'apple\nbread\nonion\n' },
        { input: 'pen rice\npencil rice\n', output: 'rice\n' },
      ],
      slips: [
        { id: 'repeated', out: ['milk\nrice\nrice\n', 'milk\n', 'apple\nbread\nonion\n', 'rice\n'], say: 'Rice is on the first list twice, and you print it twice.' },
        { id: 'unsorted', out: ['rice\nmilk\n', 'milk\n', 'onion\napple\nbread\n', 'rice\n'], say: 'The right things, in the order of the list. The alphabet should decide.' },
      ],
      stops: ['pl-maps-sets', 'pl-iteration'],
    },
  ],
}
export default checkpoint
