import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-input-output',
  problems: [
    {
      id: 'price-tag',
      kind: 'like',
      title: 'On the price tag',
      task: 'The first line is an item, the second its price in rupees. Print one sentence: `Basmati rice costs 60 rupees`. The item is read already.',
      tests: [
        { input: 'Basmati rice\n60\n', output: 'Basmati rice costs 60 rupees\n' },
        { input: 'Tea\n240\n', output: 'Tea costs 240 rupees\n' },
        { input: 'Red chilli powder\n85\n', output: 'Red chilli powder costs 85 rupees\n' },
      ],
      hints: [
        'The first line is read for you. The next read takes the second line.',
        'You only print the price and do no sums with it. Reading it as a number or as text both work.',
        'Look at your output like a judge: are the spaces around "costs" right?',
      ],
      slips: [
        { id: 'no-price', out: ['Basmati rice costs rupees\n', 'Tea costs rupees\n', 'Red chilli powder costs rupees\n'], say: 'The price is missing. It stands on the second line of the input.' },
        { id: 'glued', out: ['Basmati ricecosts60 rupees\n', 'Teacosts240 rupees\n', 'Red chilli powdercosts85 rupees\n'], say: 'Somebody has to put the spaces around "costs". Your print doesn\'t.' },
      ],
    },
    {
      id: 'date',
      kind: 'like',
      title: "Today's date",
      task: 'Read three numbers from **one line**: day, month and year. Print them as a date with slashes: `5/8/2026`.',
      tests: [
        { input: '5 8 2026\n', output: '5/8/2026\n' },
        { input: '26 1 1950\n', output: '26/1/1950\n' },
        { input: '31 12 1999\n', output: '31/12/1999\n' },
      ],
      hints: [
        'Reading three numbers works like reading two, with one more.',
        'Nothing may stand between a number and its slash, not even a space.',
        'Printing with commas puts spaces in some languages. A text with gaps never does.',
      ],
      slips: [
        { id: 'spaces', out: ['5 / 8 / 2026\n', '26 / 1 / 1950\n', '31 / 12 / 1999\n'], say: 'A judge sees the spaces around the slashes. The date is written without them.' },
        { id: 'american', out: ['8/5/2026\n', '1/26/1950\n', '12/31/1999\n'], say: 'Month first is how it is written in America. Here the day comes first.' },
      ],
    },
    {
      id: 'plates',
      kind: 'mix',
      stop: 'pl-numbers',
      title: "The canteen's counter",
      task: 'The first line is a dish. The second has the price of one plate and the number of plates. Print the dish, a colon, a space and what it all costs, with **two** digits after the point.',
      tests: [
        { input: 'Masala dosa\n62.5 3\n', output: 'Masala dosa: 187.50\n' },
        { input: 'Idli\n30 2\n', output: 'Idli: 60.00\n' },
        { input: 'Lemon rice\n45.25 10\n', output: 'Lemon rice: 452.50\n' },
      ],
      hints: [
        'One read for the line with the dish, then one for the two numbers.',
        'A price such as 62.5 needs the decimal type. The number of plates can have it too.',
        'Print with a gap for the dish and a gap with two digits for the money.',
      ],
      slips: [
        { id: 'one', out: ['Masala dosa: 62.50\n', 'Idli: 30.00\n', 'Lemon rice: 45.25\n'], say: 'That is the price of one plate. How many were ordered?' },
        { id: 'digits', out: ['Masala dosa: 187.5\n', 'Idli: 60.0\n', 'Lemon rice: 452.5\n'], say: 'The sum is right. Money is printed with two digits after the point.' },
      ],
    },
    {
      id: 'tickets',
      kind: 'hard',
      title: 'Tickets for a family',
      task: 'The first line has how many tickets and the price of one. The second is a full name. Print the name. Below it print `Total:` and the total, pushed to the right in **7** places.',
      exact: true,
      tests: [
        { input: '3 180\nAsha Rao\n', output: 'Asha Rao\nTotal:    540\n' },
        { input: '12 250\nKabir Mehta\n', output: 'Kabir Mehta\nTotal:   3000\n' },
        { input: '1 95\nZoya\n', output: 'Zoya\nTotal:     95\n' },
      ],
      hints: [
        'Read the numbers first, then the name. In some languages the end of the first line is still waiting.',
        'The name can have two words, so read a whole line for it.',
        '`Total:` is followed directly by a number that is 7 places wide. The width makes the spaces.',
      ],
      slips: [
        { id: 'leftover', langs: ['c', 'cpp', 'java'], out: ['\nTotal:    540\n', '\nTotal:   3000\n', '\nTotal:     95\n'], say: 'The name is empty. After the numbers, the end of the first line was still there, and your read took that.' },
        { id: 'narrow', out: ['Asha Rao\nTotal: 540\n', 'Kabir Mehta\nTotal: 3000\n', 'Zoya\nTotal: 95\n'], say: 'The total should be pushed to the right. Give its number a width of 7.' },
        { id: 'one', out: ['Asha Rao\nTotal:    180\n', 'Kabir Mehta\nTotal:    250\n', 'Zoya\nTotal:     95\n'], say: 'That is the price of one ticket. How many are there?' },
      ],
    },
  ],
}
export default set
