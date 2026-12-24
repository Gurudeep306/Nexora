import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-numbers',
  problems: [
    {
      id: 'clock',
      kind: 'like',
      title: 'What time will it be?',
      task: 'A clock shows full hours, 0 to 23. Read the hour now and how many hours pass. Print the hour it shows then.',
      tests: [
        { input: '22 5\n', output: '3\n' },
        { input: '10 4\n', output: '14\n' },
        { input: '23 1\n', output: '0\n' },
        { input: '6 50\n', output: '8\n' },
      ],
      hints: [
        'Add the hours first. For 22 and 5 that is 27, but the clock shows 3.',
        'After 24 hours the clock starts again. What is left of 27 when every full 24 is taken away?',
        'The remainder of a division does exactly this.',
      ],
      slips: [
        { id: 'over', out: ['27\n', '14\n', '24\n', '56\n'], say: 'No clock shows 27. After 23 it starts again at 0.' },
        { id: 'minus', out: ['3\n', '-10\n', '0\n', '32\n'], say: 'You always take one day away. Before midnight that is too much, and after 50 hours too little.' },
      ],
    },
    {
      id: 'sale',
      kind: 'like',
      title: 'The sale price',
      task: 'Read a price and a discount in percent. Print what you pay, with **two** digits after the point.',
      tests: [
        { input: '250 10\n', output: '225.00\n' },
        { input: '80 25\n', output: '60.00\n' },
        { input: '199.5 50\n', output: '99.75\n' },
      ],
      hints: [
        'With 10 percent off, you still pay 90 percent.',
        'A percentage is a part of 100, so somewhere you divide by 100.',
        'Two digits after the point is a question of printing. The lesson showed how.',
      ],
      slips: [
        { id: 'off', out: ['25.00\n', '20.00\n', '99.75\n'], say: 'That is the discount, the money you save. What is left to pay?' },
        { id: 'rupees', out: ['240.00\n', '55.00\n', '149.50\n'], say: 'You took off 10 rupees, not 10 percent. For a price of 100 that looks the same.' },
      ],
    },
    {
      id: 'speed',
      kind: 'mix',
      stop: 'pl-variables',
      title: 'Average speed',
      task: 'A bus drives `km` kilometres in some hours and minutes. Print its average speed in km per hour, with **one** digit after the point.',
      tests: [
        { input: '90 1 30\n', output: '60.0\n' },
        { input: '100 2 0\n', output: '50.0\n' },
        { input: '130 3 15\n', output: '40.0\n' },
      ],
      hints: [
        'Speed is kilometres divided by hours. So first you need the whole time in hours.',
        '30 minutes are half an hour: minutes divided by 60. Which type can hold a half?',
        'Give the time in hours a variable of its own, of the decimal type.',
      ],
      slips: [
        { id: 'hundred', out: ['69.2\n', '50.0\n', '41.3\n'], say: '1 hour 30 is not 1.3 hours. An hour has 60 minutes, not 100.' },
        { id: 'whole', out: ['90.0\n', '50.0\n', '43.3\n'], say: 'The minutes are lost. Were they left out, or did a whole division turn them into 0?' },
      ],
    },
    {
      id: 'night-train',
      kind: 'hard',
      title: 'The night train',
      task: 'Read when a train leaves and when it arrives: hour, minute, hour, minute. Print how long it travels, in hours and minutes. It may arrive after midnight, but always within 24 hours.',
      tests: [
        { input: '22 40 6 10\n', output: '7 30\n' },
        { input: '9 15 11 5\n', output: '1 50\n' },
        { input: '0 5 23 59\n', output: '23 54\n' },
        { input: '23 59 0 1\n', output: '0 2\n' },
      ],
      hints: [
        'Hours and minutes together are awkward. Turn both times into minutes since midnight.',
        'After midnight the difference is below zero, exactly one day too small. A day has 1440 minutes.',
        'Add 1440 every time, then let `% 1440` take it away again where it was too much.',
      ],
      slips: [
        { id: 'apart', out: ['-16 -30\n', '2 -10\n', '23 54\n', '-23 -58\n'], say: "Hours and minutes can't be taken away one by one: 5 minus 15 is below zero. Work in minutes." },
        { id: 'day-more', out: ['7 30\n', '25 50\n', '47 54\n', '0 2\n'], say: 'Right after midnight, but a trip on one day gets 24 hours too many. Which operator takes full days away?' },
      ],
    },
  ],
}
export default set
