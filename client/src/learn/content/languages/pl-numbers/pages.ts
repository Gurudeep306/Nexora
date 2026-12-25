import type { Page } from '@/learn/types'

/*
 * Numbers and arithmetic, in the seven-beat format (../AUTHORING.md): the
 * shared words. Everything written in a language is in in/<language>.ts.
 */

const integers: Page = {
  id: 'integers',
  title: 'Numbers have a limit',
  summary: 'What happens when the room runs out?',
  blocks: [
    {
      t: 'start',
      title: 'Why a number can run out of room',
      scene: 'A counter on a machine has four wheels. It shows 9999, and one more person walks in. What does it show now?',
      before: 'On paper a number simply gets longer. A computer keeps most whole numbers in a fixed number of switches, because that is fast.',
      trouble: 'Fixed room means a largest number. In 2014 a video passed 2,147,483,647 views, and YouTube had to give its counter more room.',
      idea: { any: 'A whole-number type has a **fixed size**, so there is a largest value. Pick a type with room for your largest result.', python: 'Python gives a whole number as much room as it needs. Most other languages don’t, so know the limits.', js: 'A JavaScript number is exact only up to about 9 quadrillion. Beyond that, neighbours fall together.' },
      like: [
        ['gauge', 'The wheels of the counter', 'the **bits** of the type'],
        ['warehouse', '9999, all wheels at 9', 'the **largest value**'],
        ['again', 'One more: 0000', { any: '**overflow**', python: 'never in Python: another wheel is added', js: 'rounding, in JavaScript' }],
      ],
      terms: [
        ['Bit', 'A switch in memory that is 0 or 1.'],
        ['Integer', 'A whole number, with no fraction.'],
        ['Overflow', 'A result too large for its type.'],
      ],
    },
    { t: 'viz', algo: 'pl-num-story-counter', caption: 'Three more people walk in, and the wheels run out. Start at 0 to see an ordinary day.' },
    {
      t: 'reason',
      steps: [
        ['Why does the counter not show 10000?', 'That number has five digits, and there are four wheels. No wheel is broken. One is missing.'],
        ['Who decided that there are four?', 'Whoever built it, before anyone walked in. They asked how large the number would ever get, and guessed.'],
        ['Is a number in a computer built like that?', { any: 'Very often. It gets a fixed row of switches, because then every sum is equally quick.', python: 'In most languages, yes: a fixed row of switches, because then every sum is equally quick. Python adds switches when they are needed.', js: 'Yes. It gets a fixed row of switches, because then every sum is equally quick. JavaScript’s row is exact up to about 9 quadrillion.' }],
        ['Can I hear when it runs out?', { any: 'Usually not. The counter in the story rang no bell either. It simply showed a wrong number.', python: 'In those languages usually not. The counter in the story rang no bell either.', rust: 'In a test run, yes: the program stops. In a finished build it goes on with a wrong number, like the counter.' }],
        ['So what do I ask before I choose?', 'How large can it ever get? Every fixed size has a largest value, and going past it is called **overflow**.'],
      ],
    },
    { t: 'viz', algo: 'pl-num-limit', caption: 'Most languages give a whole number a fixed number of bits, so there is a largest one.' },
    { t: 'syntax', id: 'big', title: 'A number that needs more room' },
    {
      t: 'recipe',
      title: 'Before you choose a type for a whole number',
      steps: [
        ['Ask for the largest value it could ever hold.', 'Today’s value fits everywhere. The one in ten years may not.'],
        ['Look at sums and products on the way, too.', 'The answer may be small while a step before it is not.'],
        ['Compare with the limit: 32 bits hold about 2 billion, 64 bits about 9 quintillion.', 'These two sizes are the usual choice.'],
        ['When in doubt, take the larger one.', 'Four more bytes cost little. A wrong total costs a lot.'],
      ],
    },
    {
      t: 'lab',
      id: 'limit',
      title: 'The largest number, plus one',
      ask: {
        q: 'What is printed?',
        options: ['2147483648', '-2147483648', '0', 'An error'],
        answer: 1, miss: ['That needs one bit more than there is room for.', '', 'The row of bits does not start again at 0: the first bit means minus.', 'Nothing warns you here. The wrong number is simply printed.'],
        why: 'There is no room for a larger number, so the counter rolls over to the smallest one.',
      },
    },
    {
      t: 'worked',
      title: 'One more than the largest',
      goal: { any: 'Fill the type to its limit, then add 1.', python: 'Go to the number where many languages stop, then add 1.' },
      lab: 'limit',
      rows: [
        { do: { any: 'n holds the largest number of its type.', js: 'n holds the largest number JavaScript counts exactly.', python: 'n holds the largest 32-bit number.' } },
        { do: { any: 'Add 1. There is no room for a larger number, so the count starts again at the other end.', rust: 'Add 1 with `wrapping_add`: the count starts again at the other end. A plain `+` would stop a test run here.', c: 'Add 1. There is no room, and this type has no numbers below 0, so it starts again at 0.', cpp: 'Add 1. There is no room, and this type has no numbers below 0, so it starts again at 0.', js: 'Add 1. This number is still right; the next one would not be.', python: 'Add 1. Python takes more room, and the answer is right.' } },
        { do: { any: 'Print it. No error, no warning.', python: 'Print it.', rust: 'Print it.' }, out: { any: '-2147483648', c: '0', cpp: '0', js: '9007199254740992', python: '2147483648' } },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'One byte for an age',
          ask: 'One byte holds the numbers 0 to 255. Is that enough for a person’s age? For the pages of a book?',
          work: ['Nobody has reached 130, so 255 is plenty for an age.', 'Many books have more than 255 pages.'],
          answer: 'Yes for the age, no for the pages. The size is chosen for the largest case, not the usual one.',
        },
        {
          title: 'Seconds in a century',
          ask: 'A year has about 31.5 million seconds. Do the seconds of 100 years fit into 32 bits, about 2.1 billion?',
          work: ['100 times 31.5 million is 3150 million.', 'That is 3.15 billion, more than 2.1 billion.', '64 bits hold about 9 quintillion. That is far more.'],
          answer: 'No. After about 68 years the room is used up, so take 64 bits.',
        },
        {
          title: 'The other end',
          ask: 'A counter with four wheels shows 0000, and you turn it back by one. What does it show?',
          work: ['The last wheel goes from 0 back to 9 and pulls its neighbour along.', 'That one goes from 0 to 9 too, and so do the others.'],
          answer: '9999. There is an edge at the bottom as well, and the counter jumps there in the same way.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Counting views, money or people', 'Ask how large it may get before you pick the type.'],
        ['Clocks', 'Old systems count the seconds since 1970 in 32 bits. They run out in January 2038.'],
      ],
      avoid: [
        { any: 'Numbers with hundreds of digits, as in secret codes. They need a special type for large numbers.', python: 'A size limit you can’t avoid: a file format that gives a number four bytes. Check the range yourself.' },
      ],
    },
    { t: 'breakit', id: 'too-big', title: 'A large product', say: 'Multiply it on paper, or trust the program?' },
    {
      t: 'recap',
      mistakes: [
        ['Trusting a program because small tests were right.', { any: 'A large input gives a negative or tiny answer.', rust: 'A large input stops the program, or gives a wrong answer in a release build.', python: 'Nothing in Python. The same sum in C or Java goes wrong.', js: 'The last digits of a large number are wrong.' }, 'Test with the largest input too.'],
        ['Making the result large, but not the sum.', { any: 'The answer is wrong although its type has room.', python: 'Not a problem here, but it is in Java, C and Go.', js: 'Not a problem here, but it is in Java, C and Go.' }, { any: 'Make one of the numbers large before you multiply.', python: 'Remember it when you change language.', js: 'Remember it when you change language.' }],
      ],
      points: [
        'Fixed room means a largest value.',
        '32 bits: about 2 billion. 64 bits: about 9 quintillion.',
        { any: 'Going over it gives a wrong number, often without a word.', rust: 'Going over it stops a test run. In a release build it gives a wrong number.', python: 'Python’s whole numbers grow; other languages’ don’t.', js: 'Above 2 to the power 53, use BigInt.' },
        'Check the largest value, not the usual one.',
      ],
    },
    {
      t: 'only',
      langs: ['c', 'cpp', 'java', 'go', 'rust'],
      blocks: [
        {
          t: 'make',
          id: 'century',
          title: 'A century in seconds',
          task: 'The program turns days into seconds. It is right for a year, and wrong for a century: 36500 days. Make both right.',
          tests: [
        { input: '365\n', output: '31536000\n' },
        { input: '36500\n', output: '3153600000\n' },
        { input: '1\n', output: '86400\n' },
      ],
          hints: ['Run it. What does the second test print, and what should it be?', 'The answer is more than 2.1 billion. Does it fit in the type?', 'Use the wider type from the syntax card, and turn `days` into it before the first `*`.'],
          slips: [
        { id: 'late', out: ['31536000\n', '-1141367296\n', '86400\n'], say: 'A negative time: the sum ran out of room before it was stored. Which number is widened, and when?', langs: ['c', 'cpp', 'java', 'go'] },
        { id: 'minutes', out: ['525600\n', '52560000\n', '1440\n'], say: 'Those are minutes. One more times 60.' },
        { id: 'hours', out: ['8760\n', '876000\n', '24\n'], say: 'Those are hours. Then come the minutes, and then the seconds.' },
      ],
        },
      ],
    },
    {
      t: 'only',
      langs: ['python', 'js'],
      blocks: [
        {
          t: 'make',
          id: 'chain',
          title: 'The news travels',
          task: 'Each round makes the number of people 3 times as large: after `n` rounds it is 3 to the power n. Print every digit, for 100 rounds too.',
          tests: [
        { input: '4\n', output: '81\n' },
        { input: '100\n', output: '515377520732011331036461129765621272702107522001\n' },
        { input: '50\n', output: '717897987691852588770249\n' },
      ],
          hints: ['Run it. The answer for 100 rounds is no longer a whole number you can read.', '`**` means "to the power". What kind of number does this program start with?', 'Use the kind of whole number that has no limit: see the syntax card.'],
          slips: [
        { id: 'rounded', out: ['81\n', '515377520732011324194596268868618440852459487232\n', '717897987691852578422784\n'], say: 'It starts right and ends wrong: a decimal keeps only about 16 digits. Work in whole numbers from the start.' },
        { id: 'times', out: ['12\n', '300\n', '150\n'], say: 'That is 3 times n. Each round multiplies by 3 again: a power.' },
        { id: 'cube', out: ['64\n', '1000000\n', '125000\n'], say: 'That is n times n times n. Here it is the 3 that is multiplied, n times over.' },
      ],
        },
      ],
    },
    { t: 'bridge', id: 'limits', title: 'Sizes in another language', rows: [{ id: 'usual', name: 'The usual type' }, { id: 'big', name: 'More room' }, { id: 'past', name: 'Past the limit' }] },
    { t: 'check', ids: ['pn-int-size', 'pn-int-why', 'pn-int-next'] },
    {
      t: 'deeper',
      title: 'Where the limits come from',
      blocks: [
        { t: 'md', md: 'With 32 bits there are 2^32 patterns. Half are used for negative numbers, so an ordinary 32-bit number runs from -2147483648 to 2147483647. With 64 bits the largest is 9223372036854775807.' },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'Going past the limit of a *signed* type is undefined behaviour: the compiler may assume it never happens. `unsigned` types roll over, by definition. The exact limits are in `<limits.h>`: `INT_MAX`, `UINT_MAX`.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: '`Math.addExact(a, b)` and `Math.multiplyExact(a, b)` stop with an error where + and * would roll over. `BigInteger` has no limit.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'A Python int uses more memory as it grows, and sums with very large ones are slower. Libraries such as NumPy use fixed 64-bit numbers, and those do roll over.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'Ordinary numbers have 53 bits for the digits. `Number.MAX_SAFE_INTEGER` is the limit, and `Number.isSafeInteger(n)` checks it.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: '`int` has 32 or 64 bits, depending on the computer. The limits are `math.MaxInt32` and `math.MaxInt64`. `math/big` has numbers without a limit.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'You choose what happens: `wrapping_add` rolls over, `checked_add` gives `None`, `saturating_add` stays at the limit. A plain `+` stops with an error in a debug build and rolls over in a release build.' }] },
      ],
    },
  ],
}

const division: Page = {
  id: 'division',
  title: 'Division and remainders',
  summary: 'How many whole times, and what is left over.',
  blocks: [
    {
      t: 'start',
      title: 'Shares and leftovers',
      scene: '17 sweets go into bags of 5. Nobody wants 3.4 bags. You want to know two things: how many full bags, and how many sweets are left over.',
      before: 'You could divide as usual, and get 3.4.',
      trouble: 'There is no 0.4 of a bag. And you still don’t know that 2 sweets are left.',
      idea: 'Whole numbers give **two answers** when you divide: how many whole times it fits, and what is left.',
      like: [
        ['parcel', 'Full bags: 3', { any: '`17 / 5`', python: '`17 // 5`' }],
        ['hand', 'Sweets left in your hand: 2', '`17 % 5`, the **remainder**'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What do I really want to know?', 'Not 3.4. I want to know how many bags I can close, and what stays in my hand.'],
        ['Could I find out without dividing?', 'Yes: take five sweets away again and again, and count the bags. 17, 12, 7, 2.'],
        ['When do I stop?', 'When there are fewer than five. So what is left is always smaller than a bag.'],
        ['What has this given me?', 'Two numbers at once: 3 bags and 2 sweets. Neither tells the whole story without the other.'],
        ['Does a computer have both?', { any: 'Yes, one sign for each: `/` for the bags and `%` for the rest. Together they are **whole division with a remainder**.', python: 'Yes, one sign for each: `//` for the bags and `%` for the rest. Together they are **whole division with a remainder**.', js: 'Yes: `Math.trunc(17 / 5)` for the bags and `%` for the rest. Together they are **whole division with a remainder**.' }],
      ],
    },
    { t: 'viz', algo: 'pl-num-share', caption: 'Whole division counts the full bags. The remainder is what doesn\'t fill one.' },
    { t: 'md', md: 'The remainder sign is `%`. It has nothing to do with percent.' },
    { t: 'syntax', id: 'divide', title: 'Both answers' },
    {
      t: 'recipe',
      title: 'How to use the pair',
      steps: [
        ['Divide to count full groups.', { any: 'Two whole numbers give a whole answer; the rest is dropped.', python: '`//` drops the rest; `/` keeps the fraction.', js: 'JavaScript keeps the fraction, so cut it off yourself.' }],
        ['Take the remainder for what is left.', 'It is always smaller than the number you divide by.'],
        ['Check: groups × size + left over is the number you began with.', 'If it is not, one of the two is wrong.'],
        ['Never divide by 0.', 'No number of empty bags uses up the sweets.'],
      ],
    },
    {
      t: 'lab',
      id: 'share',
      title: '23 shared by 4',
      ask: {
        q: 'What are the two lines?',
        options: ['5.75, then 0', '5, then 3', '6, then 1', '3, then 5'],
        answer: 1, miss: ['/ gives a whole number here, and % gives the rest.', '', 'A whole division never rounds up.', 'The count of full shares comes first, then the rest.'],
        why: '4 fits into 23 five times, which makes 20. 3 are left.',
      },
    },
    {
      t: 'worked',
      title: '23 shared by 4',
      goal: 'Full groups first, then what is left.',
      lab: 'share',
      rows: [
        { do: '4 fits into 23 five times: 5 × 4 is 20.', out: '5' },
        { do: '23 − 20 leaves 3.', out: '3' },
        { do: 'Check: 5 × 4 + 3 is 23.' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A film of 135 minutes',
          ask: 'How many hours and minutes is that?',
          work: ['An hour is a bag of 60 minutes.', '60 fits into 135 twice. That is 120.', '135 − 120 leaves 15.'],
          answer: '2 hours and 15 minutes: the division gives the hours, the remainder the minutes.',
        },
        {
          title: 'Odd or even?',
          ask: 'House numbers on the left are even, on the right odd. On which side is 87?',
          work: ['Put 87 into pairs: 43 pairs make 86.', 'One is left over.', 'An even number would leave nothing.'],
          answer: 'On the right. `87 % 2` is 1, so 87 is odd.',
        },
        {
          title: 'Fewer sweets than a bag',
          ask: 'You have 3 sweets, and a bag takes 5. What are the two answers?',
          algo: 'pl-num-share',
          input: { sweets: '3', bag: '5' },
          answer: '0 bags, and 3 left. When the number is smaller than the bag, everything is remainder.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Time', '500 minutes are 8 hours and 20 minutes: divide by 60, and take the remainder.'],
        ['Even or odd, every third row', 'A remainder of 0 means it divides exactly.'],
        ['Sorting things into boxes', 'A hash table uses a remainder to choose a box for each item.'],
      ],
      avoid: [
        'You want the exact average or price for each. That needs a decimal number.',
      ],
    },
    { t: 'breakit', id: 'half', title: 'Half of seven', say: 'Did you want 3.5 or 3? This program gives the other one.' },
    {
      t: 'recap',
      mistakes: [
        ['Using `%` to work out a percentage.', '`50 % 200` gives 50.', '`%` is the remainder. Percent is `part * 100 / whole`.'],
        ['Dividing first and multiplying afterwards.', { any: '45 / 60 * 100 gives 0.', python: '`45 // 60 * 100` gives 0.', js: '`Math.trunc(45 / 60) * 100` gives 0.' }, 'Multiply first, then divide.'],
      ],
      points: [
        'Two answers: whole groups and what is left.',
        'The remainder is smaller than the divisor.',
        'Remainder 0: it divides exactly.',
        'Dividing by 0 is never right.',
      ],
    },
    { t: 'arrange', id: 'digits', title: 'Take off the last digit', goal: 'Split 472 into 47 and 2.' },
    {
      t: 'make',
      id: 'hours',
      title: 'Minutes to hours',
      task: 'Turn minutes into hours and minutes. 500 minutes are `8 20`.',
      tests: [
        { input: '500\n', output: '8 20\n' },
        { input: '60\n', output: '1 0\n' },
        { input: '45\n', output: '0 45\n' },
      ],
      hints: ['How many times does 60 fit into 500?', 'That is the whole division by 60. The rest is the remainder.', 'Print both on one line, with a space between.'],
      slips: [
        { id: 'swapped', out: ['20 8\n', '0 1\n', '45 0\n'], say: 'Both numbers are right, in the wrong order. Hours first.' },
        { id: 'all', out: ['8 500\n', '1 60\n', '0 45\n'], say: 'The hours are right. The second number is what is left after them, not all the minutes.' },
        { id: 'slash', out: ['8.333333333333334 20\n', '1.0 0\n', '0.75 45\n'], say: 'The minutes are right. The hours should be whole: count only the full ones.', langs: ['python'] },
        { id: 'slash-js', out: ['8.333333333333334 20\n', '1 0\n', '0.75 45\n'], say: 'The minutes are right. The hours should be whole: count only the full ones.', langs: ['js'] },
      ],
    },
    { t: 'bridge', id: 'division', title: 'Division in another language', rows: [{ id: 'whole', name: 'Whole division' }, { id: 'slash', name: 'The / sign' }, { id: 'minus', name: 'A negative number' }] },
    { t: 'check', ids: ['pn-div-clock', 'pn-div-even', 'pn-div-range'] },
    {
      t: 'deeper',
      title: 'Negative numbers and zero',
      blocks: [
        { t: 'only', langs: ['c', 'cpp', 'java', 'js', 'go', 'rust'], blocks: [{ t: 'md', md: 'Here the fraction is cut off towards zero: -7 divided by 2 is -3, and the remainder is -1. So `n % 2 == 1` misses negative odd numbers. Test `n % 2 != 0`.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: '`//` rounds *down*: `-7 // 2` is -4, and `-7 % 2` is 1. The remainder always has the sign of the number you divide by, which is handy for clocks and calendars.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'Dividing by zero gives `Infinity`, and `0 / 0` gives `NaN`. No error appears.' }] },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'Dividing a whole number by zero is undefined behaviour. On most computers the program is killed.' }] },
        { t: 'only', langs: ['java', 'python', 'go', 'rust'], blocks: [{ t: 'md', md: 'Dividing a whole number by zero stops the program with an error.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`n.rem_euclid(2)` gives a remainder that is never negative.' }] },
      ],
    },
  ],
}

const floats: Page = {
  id: 'floats',
  title: 'Numbers with a fraction',
  summary: 'Why 0.1 + 0.2 is not quite 0.3.',
  blocks: [
    {
      t: 'start',
      title: 'Why the computer is a tiny bit off',
      scene: 'Write one third as a decimal: 0.3333… You must stop somewhere, so the number on paper is a little too small. Three of them make 0.9999, not 1.',
      before: 'You could trust the screen, and ask whether 0.1 + 0.2 is 0.3.',
      trouble: 'The computer says no. The sum looks right, and the test still fails.',
      idea: 'Inside the computer **0.1** never ends either, so it is cut off. The error is tiny, and it is always there.',
      like: [
        ['pencil', '0.3333, cut off on paper', '0.1, cut off in **binary**'],
        ['ruler', 'How many digits fit on the line', 'about 15 to 17 digits'],
        ['scale', '“Close enough” on a scale', 'comparing with a small **tolerance**'],
      ],
      terms: [
        ['Binary', 'Numbers written with only 0 and 1.'],
      ],
    },
    { t: 'viz', algo: 'pl-num-story-third', caption: 'More paper makes the gap smaller. Try 1 digit, then 6.' },
    {
      t: 'reason',
      steps: [
        ['Did I calculate badly?', 'No. Every 3 is right. The paper ended before the number did.'],
        ['Does that happen with every number?', 'Not with a half: 0.5, and it is over. It happens when dividing never comes out even.'],
        ['The computer writes with only 0 and 1. Which numbers come out even there?', 'Halves, quarters, eighths and what you can add from them. A tenth is not among them.'],
        ['So what does it do with 0.1?', 'What I did with one third. It writes as many places as it has room for, then stops.'],
        ['Is the number useless then?', 'No, it is off by far less than a billionth. But “exactly equal?” is the wrong question to ask of it.'],
        ['What is such a number called?', 'A **floating-point number**: a decimal kept in limited room, nearly right, and rarely exact.'],
      ],
    },
    { t: 'viz', algo: 'pl-num-stored', caption: 'Decimals are stored in binary with limited room, so most are a tiny bit off.' },
    { t: 'md', md: 'The value stays a little off. You choose how many digits to show. `==` asks: are both sides the same?' },
    { t: 'syntax', id: 'round-print', title: 'Show two digits' },
    {
      t: 'recipe',
      title: 'How to work with decimals safely',
      steps: [
        ['Calculate as usual.', 'The error is far smaller than one in a billion.'],
        ['Round only when you show the result.', 'Rounding on the way adds errors of its own.'],
        ['Don’t ask whether two decimals are equal. Ask whether they are close.', 'Two ways to the same answer may end a tiny bit apart.'],
        ['For money, count paise as whole numbers.', 'Whole numbers are exact, and people check their bills.'],
      ],
    },
    {
      t: 'lab',
      id: 'equal',
      title: 'Is it 0.3?',
      ask: {
        q: 'What is printed?',
        options: ['true', 'false', '0.3', 'An error'],
        answer: 1, miss: ['On paper, yes. In binary, 0.1 and 0.2 are both a little off.', '', 'The program prints the answer to a question, not the sum.', 'You may compare two decimals. It is just not wise.'],
        why: 'Both sides are stored a tiny bit off, and not by the same amount.',
      },
    },
    {
      t: 'worked',
      title: 'Is it 0.3?',
      goal: 'Add 0.1 and 0.2, and compare the sum with 0.3.',
      lab: 'equal',
      rows: [
        { do: 'a is stored a tiny bit too large.', now: { a: '0.1' } },
        { do: 'So is b.', now: { a: '0.1', b: '0.2' } },
        { do: 'The sum is 0.30000000000000004. The stored 0.3 is a little smaller.' },
        { do: 'They differ, so the answer is no.', out: { any: 'false', python: 'False', c: '0', cpp: '0' } },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which of these is exact?',
          ask: 'Think in halves. Which can be kept without an error: 0.5, 0.75, 0.2?',
          work: ['0.5 is one half. Exact.', '0.75 is a half and a quarter. Exact.', '0.2 is one fifth, and halves never add up to a fifth.'],
          answer: '0.5 and 0.75. That is why some sums look perfect and others don’t.',
        },
        {
          title: 'A price in paise',
          ask: 'A pen costs 0.10 rupees, and you buy three. How do you get exactly 0.30?',
          work: ['Count in paise: one pen is 10.', '3 × 10 is 30, a whole number, with no error.', 'Only when you print it, write 30 paise as 0.30.'],
          answer: 'Calculate with whole paise. Then nothing has to be cut off.',
        },
        {
          title: 'Close enough?',
          ask: 'Two ways to the same sum give 2.4999999999999996 and 2.5. You allow a difference of 0.001. Are they equal for you?',
          work: ['Take one from the other. What remains is far below 0.001.', 'So the difference is an error of the storage, not of the sum.'],
          answer: 'Yes. You ask “how far apart?” and not “the same?”.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Weights, distances, temperatures', 'The scale itself is less exact than the computer.'],
        ['Averages and percentages', 'Work them out as decimals, and show one or two digits.'],
      ],
      avoid: [
        'Money, votes and anything people count. Use whole numbers, so that nothing is ever a tiny bit off.',
      ],
    },
    { t: 'breakit', id: 'money', title: 'Three tickets at 1.10', say: 'It should cost 3.30.' },
    {
      t: 'recap',
      mistakes: [
        ['Testing decimals with `==`.', 'A test that should be true is false.', 'Check that the difference is very small.'],
        ['Rounding after every step.', 'The last total is off by a few paise.', 'Keep all digits, and round once, when you print.'],
      ],
      points: [
        'Most decimals are stored a tiny bit off.',
        'Round when you show, not while you count.',
        'Compare with a tolerance.',
        'Money is counted in whole paise.',
      ],
    },
    {
      t: 'make',
      id: 'average',
      title: 'Average mark',
      task: 'Print the average of the three marks with **one** digit after the point: `82.3` for 70, 85 and 92.',
      tests: [
        { input: '70 85 92\n', output: '82.3\n' },
        { input: '10 20 40\n', output: '23.3\n' },
        { input: '1 2 2\n', output: '1.7\n' },
      ],
      hints: ['Add the three marks, then divide by 3. Brackets first.', 'The full answer is 82.333…, so the digits must be limited.', 'Use the syntax card above, with 1 where it has 2.'],
      slips: [
        { id: 'part', out: ['185.7\n', '43.3\n', '3.7\n'], say: 'Only c was divided by 3. The other two have to be divided too.' },
        { id: 'two', out: ['82.33\n', '23.33\n', '1.67\n'], say: 'The average is right, with one digit too many. Ask for 1 digit, not 2.' },
        { id: 'digits', out: ['82.33333333333333\n', '23.333333333333332\n', '1.6666666666666667\n'], say: 'The average is right. Now ask for one digit after the point.', langs: ['java', 'python', 'js', 'go', 'rust'] },
        { id: 'digits-c', out: ['82.333333\n', '23.333333\n', '1.666667\n'], say: 'The average is right. Now ask for one digit after the point.', langs: ['c'] },
        { id: 'digits-cpp', out: ['82.3333\n', '23.3333\n', '1.66667\n'], say: 'The average is right. Now ask for one digit after the point.', langs: ['cpp'] },
        { id: 'whole', out: ['82\n', '23\n', '2\n'], say: 'The digits after the point are gone. Keep one of them.' },
        { id: 'cut', out: ['82.0\n', '23.0\n', '1.0\n'], say: 'The digit is always 0: a whole division threw the rest away before you printed.', langs: ['python'] },
      ],
    },
    { t: 'bridge', id: 'decimals', title: 'Decimals in another language', rows: [{ id: 'type', name: 'The type' }, { id: 'two', name: 'Show two digits' }, { id: 'near', name: 'Nearly equal?' }] },
    { t: 'check', ids: ['pn-fl-money', 'pn-fl-exact', 'pn-fl-near'] },
    {
      t: 'deeper',
      title: 'How a decimal is stored',
      blocks: [
        { t: 'md', md: 'All seven languages use the same standard, IEEE 754. A 64-bit decimal has one bit for the sign, 11 for the size and 52 for the digits, which gives 15 to 17 correct digits. Fractions built from halves are exact: 0.5, 0.25 and 0.75 have no error at all.\n\nTo compare two results, ask whether they are *close enough*. How close depends on the size of your numbers: 1e-9 suits everyday values near 1.' },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'For money, use whole paise in a `long`, or `BigDecimal` made from text: `new BigDecimal("1.10")`.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'For money, use whole paise, or `Decimal("1.10")` from the `decimal` module. Give it text: `Decimal(1.1)` copies the error.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Go works out constants exactly: `0.1 + 0.2 == 0.3`, written directly, is true. The error appears once the values sit in variables.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`std::cout` shows six digits unless told otherwise, so small errors stay hidden until you ask for more.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Rust won\'t mix types: `price * 3` is an error when price is an `f64`. Write `price * 3.0`.' }] },
      ],
    },
  ],
}

const operators: Page = {
  id: 'operators',
  title: 'What goes first',
  summary: 'The order of operations, powers and roots.',
  blocks: [
    {
      t: 'start',
      title: 'One line, two readings',
      scene: 'Delivery costs 25, and you buy two books at 40. So 25 + 40 × 2: is that 105 or 130? A person asks. A computer needs a rule.',
      before: 'You could work out one piece on each line and never mix two signs.',
      trouble: 'That is safe, but long. And other people’s programs do mix them, so you must know who goes first.',
      idea: 'Every sign has a **rank**. `*` and `/` go before `+` and `-`. Brackets go before everything.',
      like: [
        ['ordered', 'Who is served first', 'the **rank** of a sign'],
        ['people', 'Two of the same rank', 'from **left to right**'],
        ['hand', '“This one first, please”', '**brackets**'],
      ],
      terms: [
        ['Operator', 'A sign that does something with values, such as `+`.'],
      ],
    },
    { t: 'viz', algo: 'pl-num-story-delivery', caption: 'Two careful people, one line, two answers.' },
    {
      t: 'reason',
      steps: [
        ['Did one of the two calculate wrongly?', 'No. Both added and multiplied without a mistake. They only began in different places.'],
        ['Which one is right about the bill?', 'The second. Delivery is paid once, the price for each book. So the price and the number belong together.'],
        ['How could the line itself say that?', 'We could agree that “times” always binds more tightly than “plus”. Then nobody has to know about the books.'],
        ['And if I want it the other way round?', 'Then I need a sign that says “these first”. Brackets do that.'],
        ['What about 10 − 4 − 3, with two equal signs?', 'Neither binds more tightly, so take them as we read: from the left.'],
        ['What is this agreement called?', 'The **order of operations**, or precedence. Every sign has a rank, and brackets go before all of them.'],
      ],
    },
    { t: 'viz', algo: 'pl-num-order', caption: 'As in maths: brackets, then * and /, then + and -.' },
    { t: 'syntax', id: 'order', title: 'Read it in the right order' },
    {
      t: 'recipe',
      title: 'How to read a long sum',
      steps: [
        ['Work out what is in brackets.', 'They are there to go first.'],
        ['Then every `*`, `/` and `%`, from the left.', 'These three share one rank.'],
        ['Then every `+` and `-`, from the left.', '10 − 4 − 3 is 3, not 9.'],
        ['Had to think? Add brackets.', 'They cost nothing, and the next reader need not think.'],
      ],
    },
    {
      t: 'lab',
      id: 'left-to-right',
      title: 'Two sums',
      ask: {
        q: 'What are the two lines?',
        options: ['9, then 40', '3, then 40', '3, then 32', '9, then 32'],
        answer: 2, miss: ['Left to right: 10 - 4 first. And * goes before +.', '* goes before +, so it is 2 + 30.', '', '4 - 3 is not done first. Start at the left.'],
        why: 'Equal signs go from left to right: 10 - 4 is 6, minus 3 is 3. In the second sum, * goes before +.',
      },
    },
    {
      t: 'worked',
      title: 'Two sums',
      goal: 'Find what goes first, then the rest.',
      lab: 'left-to-right',
      rows: [
        { do: '10 − 4 − 3: the same rank, so from the left. 10 − 4 is 6, and 6 − 3 is 3.', out: '3' },
        { do: '2 + 6 × 5: `*` goes first, and gives 30.' },
        { do: 'Then 2 + 30.', out: '32' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The average of three marks',
          ask: 'Why does `70 + 80 + 90 / 3` not give the average?',
          work: ['`/` goes before `+`, so 90 / 3 is worked out first: 30.', 'Then 70 + 80 + 30 is 180.', 'With brackets: (70 + 80 + 90) is 240, and a third of that is 80.'],
          answer: 'Only the 90 was divided. Write `(70 + 80 + 90) / 3`.',
        },
        {
          title: 'Two signs of the same rank',
          ask: 'What is `100 / 10 * 2`: 5 or 20?',
          work: ['`/` and `*` have the same rank, so go from the left.', '100 / 10 is 10.', 'Then 10 × 2 is 20.'],
          answer: '20. For 5 you would have to write `100 / (10 * 2)`.',
        },
        {
          title: 'Brackets that change nothing',
          ask: 'Is `25 + (40 * 2)` different from `25 + 40 * 2`?',
          work: ['Without brackets, `*` goes first anyway.', 'With them, it goes first as well.'],
          answer: 'Both are 105. The brackets are for the reader, and that is a good reason to keep them.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Prices, areas, averages', 'Most of them mix `+` with `*` or `/`.'],
        ['Spreadsheets', '`*` and `/` before `+` and `-`: the same rule holds in every cell.'],
      ],
      avoid: [
        'The sum fills a whole line. Give the parts names of their own, one line each.',
      ],
    },
    { t: 'breakit', id: 'caret', title: 'Five squared', say: 'It should print 25.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting brackets around a sum that is divided.', '`70 + 80 / 2` gives 110, not 75.', '`(70 + 80) / 2`'],
        ['Writing 2(3 + 4), as on paper.', 'An error.', 'The computer needs every sign: `2 * (3 + 4)`.'],
      ],
      points: [
        'Brackets, then `*` `/` `%`, then `+` `-`.',
        'The same rank goes from left to right.',
        '`^` is not a power sign.',
        'Brackets for the reader are never wrong.',
      ],
    },
    {
      t: 'make',
      id: 'two-orders',
      title: 'Two orders',
      task: 'One order is 3 books and one delivery. The program should print the price of **two** orders: `290` for 40 and 25. Fix it.',
      tests: [
        { input: '40 25\n', output: '290\n' },
        { input: '10 5\n', output: '70\n' },
        { input: '100 0\n', output: '600\n' },
      ],
      hints: ['What does one order cost? 40 * 3 + 25.', 'The whole order must be doubled, not only the delivery.', 'Put brackets around the order.'],
      slips: [
        { id: 'books', out: ['265\n', '65\n', '600\n'], say: 'The books are doubled, the delivery is not. Double the whole order.' },
        { id: 'one', out: ['145\n', '35\n', '300\n'], say: 'That is one order. The task wants two.' },
      ],
    },
    { t: 'bridge', id: 'operators', title: 'Powers and roots in another language', rows: [{ id: 'power', name: '5 squared' }, { id: 'root', name: 'Square root' }, { id: 'caret', name: 'The ^ sign' }] },
    { t: 'check', ids: ['pn-op-trace', 'pn-op-brackets', 'pn-op-left'] },
    {
      t: 'deeper',
      title: 'When in doubt, use brackets',
      blocks: [
        { t: 'md', md: 'Every language has a long table of operator order. Nobody expects you to learn it. Brackets cost nothing and show the reader what you mean.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'A minus sign waits for the power: `-3 ** 2` is -9. Write `(-3) ** 2` for 9.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: '`-3 ** 2` is a syntax error in JavaScript: it makes you add the brackets.' }] },
        { t: 'only', langs: ['c', 'cpp', 'java', 'go'], blocks: [{ t: 'md', md: 'The power function works with decimals and can be a tiny bit off for large results. For a square or a cube of whole numbers, multiply.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`<<` has its own place in the order. `std::cout << a == b` does not do what it seems to; write `std::cout << (a == b)`.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`.pow` and `.sqrt` are called on the number, so a bare number must state its type, as in `5_i32.pow(2)`.' }] },
      ],
    },
  ],
}

const conversions: Page = {
  id: 'conversions',
  title: 'From one kind to another',
  summary: 'Cut, round, or read it from text.',
  blocks: [
    {
      t: 'start',
      title: 'From one kind to another',
      scene: 'A form gives you “72.5” as text, and the bill needs a whole number of rupees. Between the form and the bill, the value must change its kind twice.',
      before: 'You could use the text just as it came from the form.',
      trouble: { any: 'Then + puts texts side by side: “72.5” and “1” give “72.51”.', c: 'Then there is nothing to multiply: a text in C is only a place in memory.', rust: 'Then the compiler stops you: a text can’t be multiplied.' },
      idea: 'Changing the type makes a **new value**. Sometimes it can’t hold everything, and you decide what is lost: cut or round.',
      like: [
        ['scissors', 'Cutting off the paise', { any: 'converting to a whole number', python: '`int(x)`', js: '`Math.trunc(x)`' }],
        ['target', 'To the nearest rupee', '**rounding**'],
        ['book', 'Reading “72.5” aloud as a number', '**parsing** a text'],
      ],
      terms: [
        ['Convert', 'Make a value of another type from a value.'],
      ],
    },
    { t: 'viz', algo: 'pl-num-story-rupees', caption: 'Two fair ways to a whole number, and often two results. Try 49 paise, then 50.' },
    {
      t: 'reason',
      steps: [
        ['What do I have, and what do I need?', 'An amount with paise, and a till that takes only full rupees.'],
        ['Can the amount stay as it is?', 'No. There is no place for the paise in a full number. Something has to go.'],
        ['How can it go?', 'I can drop the paise without looking at them. Or I can look, and take the rupee that is nearer.'],
        ['Is one of the two always right?', 'No. For “how many full rupees?” I drop them. For “about how much?” the nearer one is fairer.'],
        ['And “72.5” on a form, is that a number yet?', 'No, four characters. Somebody has to read it as a number first. That is a change of kind as well.'],
        ['What is this change called?', 'A **conversion**. It makes a new value of another type, and you say what may be lost: **cut** or **round**.'],
      ],
    },
    { t: 'viz', algo: 'pl-num-convert', caption: 'Converting to a whole number cuts the fraction off. Rounding is something else.' },
    { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Python has its own habit for the exact middle: `round` goes to the **even** neighbour. `round(72.5)` is 72, and `round(73.5)` is 74.' }] },
    { t: 'syntax', id: 'cut', title: 'Cut the fraction off' },
    {
      t: 'recipe',
      title: 'How to convert without surprises',
      steps: [
        ['Say what you have and what you need.', 'Text to number, or decimal to whole? The tools differ.'],
        ['Decide: cut or round.', '3.99 becomes 3 when cut, and 4 when rounded.'],
        ['Convert as late as you can.', 'What was cut off never comes back.'],
        ['Text from a person may not be a number at all.', '“abc” has no value, so the conversion fails.'],
      ],
    },
    {
      t: 'lab',
      id: 'cut',
      title: 'Above and below zero',
      ask: {
        q: 'What is printed?',
        options: ['4 -4', '3 -4', '4 -3', '3 -3'],
        answer: 3, miss: ['Cutting is not rounding. The .99 is dropped.', 'The minus side is cut as well: -3.99 loses its .99.', 'The .99 is dropped, not rounded up.', ''],
        why: 'The fraction is cut off on both sides of zero, so both move towards 0.',
      },
    },
    {
      t: 'worked',
      title: 'Above and below zero',
      goal: 'Cut 3.99 and −3.99 to whole numbers.',
      lab: 'cut',
      rows: [
        { do: 'Two decimal numbers, one on each side of zero.', now: { x: '3.99', y: '-3.99' } },
        { do: 'Cut .99 off x: 3. It got smaller.' },
        { do: 'Cut .99 off y: −3. It got larger. Both moved towards 0.', out: '3 -3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Buses for a school trip',
          ask: '130 children, 40 to a bus: that is 3.25 buses. How many do you order?',
          work: ['Cut: 3 buses. Ten children stay at home.', 'Nearest: 3 as well.', 'Neither fits. Here every part of a bus needs a whole one.'],
          answer: '4. Sometimes you have to go **up**. Ask what the number is for, then choose.',
        },
        {
          title: 'Age from a decimal',
          ask: 'Somebody is 17.9 years old. Are they 17 or 18 at the door?',
          work: ['Rounding says 18.', 'But a birthday is not nearly reached, it is reached or not.'],
          answer: '17. Ages are cut, never rounded.',
        },
        {
          title: 'Too early, too late',
          ask: 'Two items cost 1.60 each. Round every price, or round the sum?',
          work: ['Round first: 2 + 2 is 4.', 'Add first: 3.20, and that rounds to 3.'],
          answer: 'Round the sum: 3. The other way added an error for each item.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Everything a person types', 'It comes in as text and becomes a number before any sum.'],
        ['Showing a percentage', 'Calculate with decimals, show a whole number.'],
      ],
      avoid: [
        'Both values can stay decimals until the end. Then don’t convert at all.',
      ],
    },
    { t: 'breakit', id: 'late', title: 'Seventy-two and a half', say: 'It should print 72.5.' },
    {
      t: 'recap',
      mistakes: [
        ['Cutting when you wanted to round.', '9.99 becomes 9.', 'Use the rounding tool of your language.'],
        ['Converting after a whole division.', { any: 'The half of 7 / 2 is already lost: you get 3.0.', python: '`float(7 // 2)` is 3.0.', js: '`Math.trunc(7 / 2)` is 3, whatever follows.' }, 'Convert first, then divide.'],
      ],
      points: [
        'A conversion makes a new value.',
        'Cutting goes towards 0.',
        'Rounding goes to the nearest.',
        'Convert before you divide, round at the end.',
      ],
    },
    { t: 'arrange', id: 'average', title: 'Keep the half', goal: 'Print the average of 70 and 85. The answer is 77.5.' },
    {
      t: 'make',
      id: 'percent',
      title: 'Percent right',
      task: '45 of 60 answers are right. Print the percentage as a whole number: `75`.',
      tests: [
        { input: '45 60\n', output: '75\n' },
        { input: '1 3\n', output: '33\n' },
        { input: '10 10\n', output: '100\n' },
      ],
      hints: ['Percent means "out of 100", so multiply by 100.', 'In which order? 45 divided by 60 is less than 1.', 'Multiply by 100 first, then use the whole division from the second page of this stop.'],
      slips: [
        { id: 'early', out: ['0\n', '0\n', '100\n'], say: 'The division came first and cut everything below 1 to 0. Multiply first.' },
        { id: 'upside', out: ['133\n', '300\n', '100\n'], say: 'The other way round: that is how much the total is of the right answers.' },
        { id: 'decimal', out: ['75.0\n', '33.333333333333336\n', '100.0\n'], say: 'The share is right. Now cut off what stands after the point.', langs: ['python'] },
        { id: 'late', out: ['75.0\n', '33.33333333333333\n', '100.0\n'], say: 'The share is right. Now cut off what stands after the point.', langs: ['python'] },
        { id: 'decimal-js', out: ['75\n', '33.333333333333336\n', '100\n'], say: 'The share is right. Now cut off what stands after the point.', langs: ['js'] },
      ],
    },
    {
      t: 'bridge',
      id: 'conversions',
      title: 'Conversions in another language',
      rows: [
        { id: 'cut', name: 'Cut' },
        { id: 'round', name: 'Round' },
        { id: 'back', name: 'Whole to decimal' },
        { id: 'text', name: 'Text to number' },
      ],
    },
    { t: 'check', ids: ['pn-conv-order', 'pn-conv-cut', 'pn-conv-text'] },
    {
      t: 'deeper',
      title: 'Quiet conversions, and our sources',
      blocks: [
        { t: 'only', langs: ['c', 'cpp', 'java'], blocks: [{ t: 'md', md: 'When a whole number meets a decimal, as in `1 + 0.5`, the whole number is converted by itself. In `sum / 2` both sides are whole, so nothing is converted.' }] },
        { t: 'only', langs: ['go', 'rust'], blocks: [{ t: 'md', md: 'Your language never converts variables by itself. Mixing two number types in one sum is an error until you say which type you want.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Mixing int and float gives a float. `/` gives a float even when the division comes out even: `6 / 2` is `3.0`.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: '`parseInt("42px")` reads as far as it can and gives 42. `Number("42px")` gives `NaN`. Prefer `Number` when the whole text should be a number.' }] },
        {
          t: 'md',
          md: `**Sources** for this topic, explained in our own words:

- Bryant & O'Hallaron, *Computer Systems* (3e), ch. 2.2–2.4. Kernighan & Ritchie, *The C Programming Language* (2e), ch. 2.2, 2.5–2.7 and 2.12. Stroustrup, *A Tour of C++* (3e), ch. 1.4. Bloch, *Effective Java* (3e), item 60. Flanagan, *JavaScript: The Definitive Guide* (7e), ch. 3.2. Donovan & Kernighan, *The Go Programming Language*, ch. 3.1–3.2. Klabnik & Nichols, *The Rust Programming Language*, ch. 3.2.
- Official: the C17 standard (6.3.1, 6.5.5), the Java Language Specification (§4.2, §15.17), the Python tutorial (§15) and Language Reference (§6.7), ECMAScript (the Number type), the Go specification, the Rust Reference and IEEE 754-2019.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [integers, division, floats, operators, conversions]
