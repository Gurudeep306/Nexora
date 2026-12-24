import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-functions',
  problems: [
    {
      id: 'knob',
      kind: 'like',
      title: 'The volume knob',
      task: 'A knob goes from `low` to `high` and no further. Finish `clamp`: it hands back `x`, or the nearer end when `x` is outside. Reading and printing are done for you.',
      tests: [
        { input: '15 0 10\n', output: '10\n' },
        { input: '-3 0 10\n', output: '0\n' },
        { input: '7 0 10\n', output: '7\n' },
        { input: '5 20 30\n', output: '20\n' },
      ],
      hints: [
        'There are three cases: below the low end, above the high end, and in between.',
        'Each case hands back something else. In between, nothing changes.',
        'Once a `return` has run, the function is over. Two ifs and a last return are enough.',
      ],
      slips: [
        { id: 'one-end', out: ['10\n', '-3\n', '7\n', '5\n'], say: 'The high end holds, but the knob still goes below the low one.' },
        { id: 'wrong-end', out: ['0\n', '10\n', '7\n', '30\n'], say: 'Too high should stop at the high end, and too low at the low one. Yours are changed over.' },
      ],
    },
    {
      id: 'milestones',
      kind: 'like',
      title: 'From stone to stone',
      task: 'Three milestones on a road show the km `a`, `b` and `c`. You drive from a to b, then to c. Write `distance` for two stones, never below 0, and call it **twice**. Print the whole way.',
      tests: [
        { input: '3 10 4\n', output: '13\n' },
        { input: '10 3 3\n', output: '7\n' },
        { input: '-5 5 0\n', output: '15\n' },
        { input: '2 6 9\n', output: '7\n' },
      ],
      hints: [
        'From 10 to 3 it is as far as from 3 to 10. Which one do you take from the other?',
        'The function needs a question: is the first number the bigger one?',
        'The whole way is one call for a and b, plus one call for b and c.',
      ],
      slips: [
        { id: 'signed', out: ['1\n', '-7\n', '5\n', '7\n'], say: 'Driving back is a distance too. It must not take away from the way there.' },
        { id: 'direct', out: ['1\n', '7\n', '5\n', '7\n'], say: 'That is the way from a straight to c. You drive by way of b.' },
      ],
    },
    {
      id: 'primes',
      kind: 'mix',
      stop: 'pl-loops',
      title: 'How many primes?',
      task: 'A prime is above 1 and divides only by 1 and itself. Write a function that says whether a number is a prime. Then read n and print **how many** primes there are from 1 to n.',
      tests: [
        { input: '10\n', output: '4\n' },
        { input: '1\n', output: '0\n' },
        { input: '2\n', output: '1\n' },
        { input: '30\n', output: '10\n' },
      ],
      hints: [
        'Write the function first and think of one number only. What proves that 9 is no prime?',
        'Try to divide by 2, 3, 4 and so on. One that fits ends the search with a no.',
        'The main part is then a simple loop that asks the function and counts the yes answers.',
      ],
      slips: [
        { id: 'one-too', out: ['5\n', '1\n', '2\n', '11\n'], say: '1 is no prime. A prime is above 1.' },
        { id: 'odd', out: ['5\n', '0\n', '1\n', '15\n'], say: 'Your test only looks for a 2. But 9 and 15 are odd, and still no primes.' },
        { id: 'border', out: ['6\n', '0\n', '1\n', '13\n'], say: '4, 9 and 25 were counted too. 9 is 3 times 3, so the search must try the 3 as well.' },
      ],
    },
    {
      id: 'day-number',
      kind: 'hard',
      title: 'Which day of the year?',
      task: 'Read a date as day, month and year. Print which day of that year it is: 1 March is day 61 in a leap year, else 60. Build it out of **small functions**.',
      tests: [
        { input: '1 1 2026\n', output: '1\n' },
        { input: '1 3 2024\n', output: '61\n' },
        { input: '1 3 2026\n', output: '60\n' },
        { input: '31 12 2024\n', output: '366\n' },
        { input: '1 3 1900\n', output: '60\n' },
        { input: '1 3 2000\n', output: '61\n' },
        { input: '1 9 2026\n', output: '244\n' },
        { input: '31 1 2024\n', output: '31\n' },
      ],
      hints: [
        'One function for the leap year, one for the days in a month. The second can call the first.',
        'Add up the months **before** this one, then the day.',
        'A leap year divides by 4, but not by 100, unless it divides by 400.',
      ],
      slips: [
        { id: 'no-leap', out: ['1\n', '60\n', '60\n', '365\n', '60\n', '60\n', '244\n', '31\n'], say: 'February has 29 days in a leap year. 2024 is one.' },
        { id: 'this-month', out: ['32\n', '92\n', '91\n', '397\n', '91\n', '92\n', '274\n', '62\n'], say: 'You added the whole month of the date as well. Only the months before it are over.' },
        { id: 'every-four', out: ['1\n', '61\n', '60\n', '366\n', '61\n', '61\n', '244\n', '31\n'], say: '1900 was no leap year, although it divides by 4. The full hundreds have a rule of their own.' },
        { id: 'no-400', out: ['1\n', '61\n', '60\n', '366\n', '60\n', '60\n', '244\n', '31\n'], say: '2000 was a leap year, although it divides by 100. There is one more rule, for 400.' },
        { id: 'odd-even', out: ['1\n', '61\n', '60\n', '366\n', '60\n', '61\n', '243\n', '31\n'], say: 'It does not go odd, even all year. July and August both have 31 days.' },
        { id: 'leap-early', out: ['1\n', '61\n', '60\n', '366\n', '60\n', '61\n', '244\n', '32\n'], say: 'On 31 January the leap day has not come yet. It counts only for dates after February.' },
      ],
    },
  ],
}
export default set
