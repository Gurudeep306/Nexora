import type { Checkpoint } from '../shape'

/** The games the tests play: the secret, then the guesses. */
const GAMES: [number, number[]][] = [
  [42, [50, 35, 42]],
  [7, [7]],
  [90, [10, 20, 30, 40, 50, 60, 70, 80]],
  [90, [50, 75, 88, 94, 91, 89, 90]],
  // One more line after the correct guess, and the right guess one round too late.
  [42, [50, 42, 10]],
  [90, [10, 20, 30, 40, 50, 60, 70, 90]],
]
const input = ([secret, guesses]: [number, number[]]) => [secret, ...guesses].join('\n') + '\n'
const word = (guess: number, secret: number) => (guess > secret ? 'too high' : guess < secret ? 'too low' : 'correct')
/** The answers to the guesses, with a bar behind each when `bar` says how long. */
const answers = ([secret, guesses]: [number, number[]], bar: (away: number) => number = () => 0) =>
  guesses.map((g) => `${g}: ${word(g, secret)} ${'*'.repeat(bar(g - secret))}`.trimEnd() + '\n').join('')
/** The guesses that are answered: up to the correct one, and at most `most`. */
const played = ([secret, guesses]: [number, number[]], most = 7): [number, number[]] => {
  const at = guesses.indexOf(secret)
  return [secret, guesses.slice(0, Math.min(at < 0 ? guesses.length : at + 1, most))]
}
const out = (secret: number) => `Out of tries. It was ${secret}.\n`
const end = ([secret, guesses]: [number, number[]]) => (guesses.at(-1) !== secret ? out(secret) : `You got it in ${guesses.length} ${guesses.length === 1 ? 'try' : 'tries'}!\n`)
/** The games in which the secret is guessed, with no limit yet. */
const FOUND = GAMES.filter(([secret, guesses]) => guesses.includes(secret))
const SEVEN = GAMES.map((g) => played(g))
const SIX = GAMES.map((g) => played(g, 6))
const EIGHT = GAMES.map((g) => played(g, 8))
const bar = (away: number) => Math.min(Math.abs(away), 20)

const checkpoint: Checkpoint = {
  stage: 'decide',
  use: 'The game everyone writes once, and then plays against a friend.',
  run: [
    { in: '42' },
    { in: '50' },
    { out: [['50: too high', 1], [' ********', 4]] },
    { in: '35' },
    { out: [['35: too low', 2], [' *******', 4]] },
    { in: '42' },
    { out: [['42: correct', 2]] },
    { out: [['You got it in 3 tries!', 3]] },
  ],
  steps: [
    {
      id: 'answer',
      title: 'Answer one guess',
      task: 'The program reads the secret number and one guess. Print the guess, and whether it is `too high`, `too low` or `correct`.',
      tests: [
        { input: '42\n50\n', output: '50: too high\n' },
        { input: '42\n35\n', output: '35: too low\n' },
        { input: '42\n42\n', output: '42: correct\n' },
      ],
      hints: ['There are three cases, and only one of them is true for a guess.', 'Ask for the first case, else for the second. What is left when both say no?', 'Print the guess, a colon, a space and the words.'],
      slips: [
        { id: 'flipped', out: ['50: too low\n', '35: too high\n', '42: correct\n'], say: 'Your friend is sent the wrong way. 50 is above 42: is that too high or too low?' },
        { id: 'loose', out: ['50: too high\n50: correct\n', '35: too low\n', '42: correct\n'], say: 'One guess, two answers. Your second question is asked even when the first said yes.' },
      ],
    },
    {
      id: 'again',
      title: 'Until it is right',
      task: 'Now there are more guesses, one per line. Answer each of them, and stop after the correct one.',
      tests: FOUND.map((g) => ({ input: input(g), output: answers(played(g, Infinity)) })),
      hints: ['How often it repeats is not known, so this is a job for `while`.', 'Keep a name such as `found`. It starts as false, and the correct guess turns it to true.', 'Read the next guess **inside** the loop, before you answer it.'],
      slips: [
        { id: 'stuck', out: FOUND.map((g) => (g[1][0] === g[0] ? answers(g) : null)), say: 'It answers the first guess for ever. Where does your loop read the next one?' },
        { id: 'silent', out: FOUND.map((g) => answers(played(g, Infinity)).replace(/\d+: correct\n/, '')), say: 'It stops without a word when the guess is right. The correct one gets an answer too.' },
        { id: 'goes-on', out: FOUND.map((g) => answers(g)), say: 'The guess was right, and the program went on asking. What should end the loop?' },
      ],
    },
    {
      id: 'seven',
      title: 'Seven tries',
      task: 'Allow at most 7 guesses. At the end print `You got it in 3 tries!` with the right number, or `Out of tries. It was 90.` with the secret.',
      tests: GAMES.map((g, i) => ({ input: input(g), output: answers(SEVEN[i]) + end(SEVEN[i]) })),
      hints: ['Count the guesses. The loop goes on while two things are true.', 'After the loop there are two endings: found, or not found.', 'One try is a `try`, more are `tries`. That is one more small choice.'],
      slips: [
        { id: 'six', out: SIX.map((g) => answers(g) + end(g)), say: 'Your friend gets only six guesses. Count what the first and the last round do.' },
        { id: 'eight', out: EIGHT.map((g) => answers(g) + end(g)), say: 'It lets your friend guess an eighth time. What is your count when the eighth round begins?' },
        { id: 'late', out: SEVEN.map((g) => answers(g) + (g[1].length === 7 ? out(g[0]) : end(g))), say: 'Right on the seventh guess still wins. Ask whether it was found, not how many tries were used.' },
        { id: 'one-tries', out: SEVEN.map((g) => answers(g) + end(g).replace('1 try!', '1 tries!')), say: 'Almost: it says "1 tries".' },
      ],
    },
    {
      id: 'close',
      title: 'How far off?',
      task: 'After a wrong guess, leave a space and draw a bar: one star for each step between the guess and the secret, but never more than 20.',
      tests: GAMES.map((g, i) => ({ input: input(g), output: answers(SEVEN[i], bar) + end(SEVEN[i]) })),
      hints: ['50 is 8 steps away from 42, and 35 is 7 steps away. Which subtraction gives each?', 'A second loop, inside the first, can put the stars on the line one by one.', 'The bar ends at the distance or at 20, whichever comes first.'],
      slips: [
        { id: 'long', out: SEVEN.map((g) => answers(g, Math.abs) + end(g)), say: 'A guess that is far off fills the whole screen. Stop the bar at 20 stars.' },
        { id: 'one-side', out: SEVEN.map((g) => answers(g, (away) => Math.max(0, Math.min(away, 20))) + end(g)), say: 'Low guesses have no bar. The guess minus the secret is negative there.' },
      ],
    },
  ],
  questions: [
    {
      id: 'points',
      stop: 'pl-conditions',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { age: 12 }, out: '1', wrong: { '0': '`>=` is also true when both are equal.', '101': 'The third question asks the opposite of `age < 18`, and 12 is below 18.', '11': '12 is not below 12, and not above 60.' }, why: 'The first is true: 12 is at least 12. The second is false on both sides. The third turns a true into a false.' },
        { with: { age: 60 }, out: '101', wrong: { '111': '60 is not above 60. `>` leaves the equal case out.', '1': 'The third question asks the opposite of `age < 18`, and that is true for 60.', '100': '60 is at least 12, so the first point counts too.' }, why: 'The first is true. The second is false: 60 is not above 60. The third is true: 60 is not below 18.' },
      ],
    },
    {
      id: 'triangle',
      stop: 'pl-patterns',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { n: 4 }, out: '10', wrong: { '16': 'The inner loop ends at `r`, not at 4. The first row counts only one.', '8': 'The inner loop starts again for every `r`, so the rounds do not just add up to 4 + 4.', '4': 'The inner loop counts too, on every row.' }, why: 'Row 1 counts 1, row 2 counts 2, and so on: 1 + 2 + 3 + 4 = 10.' },
        { with: { n: 5 }, out: '15', wrong: { '25': 'The inner loop ends at `r`, not at 5. The first row counts only one.', '10': 'The inner loop starts again for every `r`, so the rounds do not just add up to 5 + 5.', '5': 'The inner loop counts too, on every row.' }, why: 'Row 1 counts 1, row 2 counts 2, and so on: 1 + 2 + 3 + 4 + 5 = 15.' },
      ],
    },
    {
      id: 'chain',
      stop: 'pl-if',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { n: 85, a: 50, b: 80, x: 'pass', y: 'great', z: 'again' }, out: 'pass', wrong: { great: 'It never gets that far. The first question already says yes.', 'pass great': 'A chain takes one branch, never two.' }, why: '85 is at least 50, so the first branch runs and the rest is skipped. The harder question should come first.' },
        { with: { n: 41, a: 20, b: 40, x: 'warm', y: 'hot', z: 'cold' }, out: 'warm', wrong: { hot: 'It never gets that far. The first question already says yes.', 'warm hot': 'A chain takes one branch, never two.' }, why: '41 is at least 20, so the first branch runs and the rest is skipped. The harder question should come first.' },
      ],
    },
    {
      id: 'sum',
      stop: 'pl-loops',
      kind: 'line',
      q: 'It should add the numbers from 1 to {=n}, with {=n} included. Tap the line that is wrong.',
      forms: [
        { with: { n: 5 }, want: '15' },
        { with: { n: 6 }, want: '21' },
      ],
    },
    {
      id: 'guard',
      stop: 'pl-conditions',
      kind: 'pick',
      q: 'What happens when it runs?',
      forms: [
        { with: { cmp: '!=', op: '&&' }, options: ['It stops at the division by 0', 'It prints `yes`', 'It prints `no`'], answer: 2, miss: ['It never divides. The left side already decides.', '`x` is 0, so the left side is false. With an "and", that settles it.', ''], why: 'The left side is false, so an "and" can only be false. The right side is not even looked at.' },
        { with: { cmp: '==', op: '||' }, options: ['It prints `yes`', 'It prints `no`', 'It stops at the division by 0'], answer: 0, miss: ['', '`x` is 0, so the left side is true. With an "or", that settles it.', 'It never divides. The left side already decides.'], why: 'The left side is true, so an "or" can only be true. The right side is not even looked at.' },
      ],
    },
    {
      id: 'halves',
      stop: 'pl-loops',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { n: 20 }, out: '4 1', wrong: { '5 0': 'When `n` is 1, the question `n > 1` says no, and the loop ends.', '3 2': '2 is still above 1, so there is one more round.', '4 1.25': 'It divides whole numbers here: 5 becomes 2.' }, why: '20, 10, 5, 2, 1: four rounds. At 1 the loop ends.' },
        { with: { n: 9 }, out: '3 1', wrong: { '4 0': 'When `n` is 1, the question `n > 1` says no, and the loop ends.', '2 2': '2 is still above 1, so there is one more round.', '4 1': 'Count the rounds, not the numbers: 9 is where it starts.' }, why: '9, 4, 2, 1: three rounds. At 1 the loop ends.' },
      ],
    },
    {
      id: 'stairs',
      stop: 'pl-patterns',
      kind: 'line',
      q: 'It should print {=n} rows: one star, then two, and so on. Tap the line that is wrong.',
      forms: [
        { with: { n: 3 }, want: '*\n**\n***' },
        { with: { n: 4 }, want: '*\n**\n***\n****' },
      ],
    },
    {
      id: 'skip',
      stop: 'pl-loops',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { m: 6 }, out: '9', wrong: { '21': 'Even numbers are skipped: `continue` goes straight to the next round.', '16': '7 is above 6, so the loop is left before 7 is added.', '25': 'At 7 the `break` ends the whole loop. 9 is never reached.' }, why: '1, 3 and 5 are added. The even ones are skipped, and at 7 the loop is left.' },
        { with: { m: 4 }, out: '4', wrong: { '10': 'Even numbers are skipped: `continue` goes straight to the next round.', '9': '5 is above 4, so the loop is left before 5 is added.', '25': 'At 5 the `break` ends the whole loop. 7 and 9 are never reached.' }, why: '1 and 3 are added. The even ones are skipped, and at 5 the loop is left.' },
      ],
    },
    {
      id: 'two-ifs',
      stop: 'pl-if',
      kind: 'type',
      q: 'What does it print?',
      forms: [
        { with: { n: 15 }, out: '26', wrong: { '16': 'There is no `else` between them. The second `if` is asked as well, with the new `n`.', '15': '15 divided by 3 leaves nothing over, so the first `if` says yes.' }, why: '15 divides by 3, so `n` becomes 16. Now it is even, so the second `if` adds 10.' },
        { with: { n: 9 }, out: '20', wrong: { '10': 'There is no `else` between them. The second `if` is asked as well, with the new `n`.', '9': '9 divided by 3 leaves nothing over, so the first `if` says yes.' }, why: '9 divides by 3, so `n` becomes 10. Now it is even, so the second `if` adds 10.' },
      ],
    },
    {
      id: 'largest',
      stop: 'pl-loops',
      kind: 'line',
      q: 'It should print the largest number of the list. Tap the line that is wrong.',
      forms: [
        { with: { a: -5, b: -2, c: -9 }, want: '-2' },
        { with: { a: -8, b: -11, c: -3 }, want: '-3' },
      ],
    },
  ],
  tasks: [
    {
      id: 'parking',
      title: 'The car park',
      task: 'Up to 2 hours cost 30 rupees. Every hour after that costs 10 more, but nobody pays more than 100. Read how many cars there were, then the hours of each. Print the money of the day.',
      tests: [
        { input: '3\n1 4 12\n', output: '180\n' },
        { input: '1\n2\n', output: '30\n' },
        { input: '2\n3 10\n', output: '140\n' },
        { input: '4\n2 2 9 24\n', output: '260\n' },
      ],
      slips: [
        { id: 'no-top', out: ['210\n', '30\n', '150\n', '410\n'], say: 'Someone pays more than 100. Where does your program stop the price?' },
        { id: 'all-hours', out: ['200\n', '30\n', '160\n', '260\n'], say: 'The first two hours are paid twice: once in the 30, and again hour by hour.' },
      ],
      stops: ['pl-if', 'pl-loops'],
    },
    {
      id: 'board',
      title: 'A chess board',
      task: 'Read `n`. Print a board of `n` rows with `n` places each. `#` and `.` take turns in every row and in every column. The first place is a `#`.',
      tests: [
        { input: '3\n', output: '#.#\n.#.\n#.#\n' },
        { input: '4\n', output: '#.#.\n.#.#\n#.#.\n.#.#\n' },
        { input: '1\n', output: '#\n' },
      ],
      slips: [
        { id: 'stripes', out: ['#.#\n#.#\n#.#\n', '#.#.\n#.#.\n#.#.\n#.#.\n', '#\n'], say: 'Every row starts with a `#`. What decides it is the row and the column together.' },
        { id: 'inverted', out: ['.#.\n#.#\n.#.\n', '.#.#\n#.#.\n.#.#\n#.#.\n', '.\n'], say: 'The board is turned around: the first place should be a `#`.' },
      ],
      stops: ['pl-patterns', 'pl-conditions'],
    },
  ],
}
export default checkpoint
