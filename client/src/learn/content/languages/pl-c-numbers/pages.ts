import type { Page } from '@/learn/types'

/* math.h, limits.h and stdint.h, strtol, time.h and rand. The C is in in/c.ts. */

const maths: Page = {
  id: 'maths',
  title: 'Rounding, and math.h',
  summary: 'Four ways to a whole number.',
  blocks: [
    { t: 'viz', algo: 'pl-c-num-round', caption: 'Try 2.5, then −0.7.' },
    { t: 'syntax', id: 'maths', title: 'They take a double and give a double' },
    {
      t: 'lab',
      id: 'paise',
      title: 'Rupees to paise',
      ask: {
        q: '0.29 rupees times 100, as an int. What is printed, cast first and then round?',
        options: ['29 29', '28 29', '28 28'],
        miss: ['0.29 cannot be stored exactly. It is a tiny bit less.', '', 'round goes to the nearest one.'],
        answer: 1,
        why: '0.29 × 100 comes out as 28.999…, and a cast cuts off all of that.',
      },
    },
    { t: 'breakit', id: 'abs', title: 'How far from zero?', say: 'It should print 2.5.' },
    {
      t: 'make',
      id: 'buses',
      title: 'How many buses?',
      task: 'Some children go on a trip, and each bus has the same number of seats. How many buses are needed?',
      tests: [
        { input: '45 20\n', output: '3\n' },
        { input: '40 20\n', output: '2\n' },
        { input: '7 20\n', output: '1\n' },
      ],
      hints: ['5 children who are left need a bus too, so round up: `ceil`.', 'int / int has already cut off the rest. Make one of them a double.', '`(int)ceil((double)n / seats)`'],
      slips: [
        { id: 'int-division', out: ['2\n', '2\n', '0\n'], say: 'Some children stay at home. The rest was cut off before ceil could see it.' },
        { id: 'plus-one', out: ['3\n', '3\n', '1\n'], say: '40 children fill two buses exactly. The third one drives empty.' },
      ],
    },
    { t: 'check', ids: ['cnu-ma-neg', 'cnu-ma-lm', 'cnu-ma-pow'] },
    {
      t: 'deeper',
      title: 'What math.h does when it cannot',
      blocks: [
        {
          t: 'md',
          md: `\`sqrt(-1.0)\` does not stop the program. It gives NaN, "not a number", and everything you work out with it is NaN too. Ask with \`isnan(x)\`. NaN is not even equal to itself.

For whole numbers you need no double at all: \`(n + seats - 1) / seats\` rounds up, exactly, for any int that is not negative.

With gcc on Linux, math.h needs \`-lm\` at the end of the command, because its code is in a library of its own.

Read more: King, *C Programming: A Modern Approach*, 23.3 and 23.4. Goldberg, "[What Every Computer Scientist Should Know About Floating-Point Arithmetic](https://docs.oracle.com/cd/E19957-01/806-3568/ncg_goldberg.html)". [math.h](https://en.cppreference.com/w/c/numeric/math) on cppreference.`,
        },
      ],
    },
  ],
}

const limits: Page = {
  id: 'limits',
  title: 'Where a type ends',
  summary: 'Every type has a largest number.',
  blocks: [
    { t: 'viz', algo: 'pl-c-num-fit', caption: 'Try 40000, then 3000000000.' },
    { t: 'syntax', id: 'limits', title: 'Ask for the limits, or pick the size' },
    {
      t: 'lab',
      id: 'wrap',
      title: 'Past the end',
      ask: {
        q: 'x is a uint8_t, 0 to 255. It holds 250 and gets 10 more. What is printed?',
        options: ['260', '255', '4'],
        miss: ['There is no 260 in 8 bits.', 'It does not stop at the largest one.', ''],
        answer: 2,
        why: 'After 255 comes 0 again. 260 − 256 is 4.',
      },
    },
    { t: 'breakit', id: 'factorial', title: '1 × 2 × 3 … × 13', say: 'It should print 6227020800.' },
    { t: 'arrange', id: 'smallest', title: 'Start from the limit', goal: 'Find the smallest of three numbers. It prints 12.' },
    {
      t: 'make',
      id: 'safe-add',
      title: 'Add, if there is room',
      task: 'Read two numbers, neither below 0, and print their sum. If it does not fit into an int, print `too big`. Use only int.',
      tests: [
        { input: '5 6\n', output: '11\n' },
        { input: '2000000000 2000000000\n', output: 'too big\n' },
        { input: '2147483646 1\n', output: '2147483647\n' },
      ],
      hints: ['Ask before you add. After it, it is too late.', 'How much room is left above a? `INT_MAX - a`.', 'If b is bigger than that room, it does not fit.'],
      slips: [
        { id: 'no-check', out: ['11\n', '-294967296\n', '2147483647\n'], say: 'Two large numbers gave a negative one. Nobody asked whether there is room.' },
        { id: 'equal', out: ['11\n', 'too big\n', 'too big\n'], say: '2147483647 is INT_MAX, and that still fits. What if b is exactly the room that is left?' },
      ],
    },
    { t: 'check', ids: ['cnu-li-signed', 'cnu-li-which', 'cnu-li-long'] },
    {
      t: 'deeper',
      title: 'Signed and unsigned are not alike',
      blocks: [
        {
          t: 'md',
          md: `An **unsigned** number goes round: after the largest comes 0, and the standard says so. When a **signed** sum is too large, the behaviour is undefined, and the compiler may assume that it never happens. So a test like \`if (a + b < a)\` can simply vanish. Ask before you add.

Putting 300 into an \`int8_t\`, as in the picture, is a third case: the result is up to the compiler. All common ones keep the lowest bits.

C23 adds \`ckd_add\` in stdckdint.h, which adds and tells you if it did not fit. gcc has had \`__builtin_add_overflow\` for years.

Read more: Seacord, *Effective C*, chapter 3. King, 23.2 and 27.1. SEI CERT C, [INT32-C](https://wiki.sei.cmu.edu/confluence/display/c/INT32-C.+Ensure+that+operations+on+signed+integers+do+not+result+in+overflow). [limits.h](https://en.cppreference.com/w/c/types/limits) on cppreference.`,
        },
      ],
    },
  ],
}

const parse: Page = {
  id: 'parse',
  title: 'From text to number',
  summary: 'strtol says how far it got.',
  blocks: [
    { t: 'viz', algo: 'pl-c-num-strtol', caption: 'Try 700, tea and 3.5.' },
    { t: 'syntax', id: 'parse', title: 'The number, and where it stopped' },
    {
      t: 'lab',
      id: 'atoi',
      title: 'The short way',
      ask: {
        q: 'What does atoi give for 7up, and then for up7?',
        options: ['7, then 0', '7, then 7', '0, then 0'],
        miss: ['', 'It starts at the front and never looks further than the first other letter.', 'It takes the digits it finds at the front.'],
        answer: 0,
        why: 'And you cannot tell this 0 from a real 0. That is the trouble with atoi.',
      },
    },
    { t: 'breakit', id: 'house', title: 'House number ten', say: 'The number on the door is 010, so it should print 10.' },
    {
      t: 'make',
      id: 'whole',
      title: 'Is it a whole number?',
      task: 'Read one word. If all of it is a whole number, print that number. If not, print `not a number`.',
      tests: [
        { input: '42\n', output: '42\n' },
        { input: '42kg\n', output: 'not a number\n' },
        { input: '-7\n', output: '-7\n' },
        { input: 'tea\n', output: 'not a number\n' },
      ],
      hints: ['`char *end; long n = strtol(s, &end, 10);`', 'If `*end` is not the end mark, something is left.', 'If `end == s`, there was no digit at all.'],
      slips: [
        { id: 'atoi', out: ['42\n', '42\n', '-7\n', '0\n'], say: 'tea became 0, as if someone had typed 0. atoi cannot tell you that it failed.' },
        { id: 'half-check', out: ['42\n', '42\n', '-7\n', 'not a number\n'], say: 'tea is caught, 42kg is not. Did strtol reach the end mark?' },
      ],
    },
    { t: 'check', ids: ['cnu-pa-end', 'cnu-pa-base', 'cnu-pa-double'] },
    {
      t: 'deeper',
      title: 'And if it is too large?',
      blocks: [
        {
          t: 'md',
          md: `For a number that does not fit into a \`long\`, strtol gives \`LONG_MAX\` and sets \`errno\` to \`ERANGE\`. So the full test is: \`errno = 0;\` before the call, then look at \`end\`, then at \`errno\`.

For \`atoi\`, a number that is too large is undefined behaviour. The CERT rules therefore say: do not use it for input.

\`strtod\` does the same for a double. The other way round, from number to text, is \`snprintf\`.

Read more: Seacord, *Effective C*, chapters 5 and 7. King, 26.2. SEI CERT C, [ERR34-C](https://wiki.sei.cmu.edu/confluence/display/c/ERR34-C.+Detect+errors+when+converting+a+string+to+a+number). [strtol](https://en.cppreference.com/w/c/string/byte/strtol) on cppreference.`,
        },
      ],
    },
  ],
}

const time: Page = {
  id: 'time',
  title: 'Dates and time',
  summary: 'Seconds since 1970, and a struct.',
  blocks: [
    { t: 'viz', algo: 'pl-c-num-time' },
    { t: 'syntax', id: 'time', title: 'A number for the machine, a struct for you' },
    {
      t: 'lab',
      id: 'zero',
      title: 'Second number 0',
      ask: {
        q: 'Second 0 is 1 January 1970. What do year, month and day in the struct say?',
        options: ['1970 1 1', '70 0 1', '1970 0 1'],
        miss: ['So you would think. But two of them count in their own way.', '', 'The year counts from 1900.'],
        answer: 1,
        why: 'tm_year counts from 1900, tm_mon from 0. Only the day starts at 1.',
      },
    },
    { t: 'breakit', id: 'republic', title: 'Republic Day', say: 'It should print 26/1/2027.' },
    { t: 'arrange', id: 'pretty', title: 'A date to read', goal: 'Print second 0 as 01 January 1970.' },
    {
      t: 'make',
      id: 'weekday',
      title: 'What day was it?',
      task: 'Read day, month and year, and print the day of the week. `mktime` fills in `tm_wday`: 0 is Sunday.',
      tests: [
        { input: '15 8 1947\n', output: 'Friday\n' },
        { input: '26 1 1950\n', output: 'Thursday\n' },
        { input: '1 1 2000\n', output: 'Saturday\n' },
      ],
      hints: ['The struct wants the month from 0, so take away 1.', 'And the year from 1900.', '`struct tm t = {.tm_mday = d, .tm_mon = m - 1, .tm_year = y - 1900, .tm_hour = 12};` then `mktime(&t);`'],
      slips: [
        { id: 'month', out: ['Monday\n', 'Sunday\n', 'Tuesday\n'], say: 'You got a day one month later. 8 is September in the struct.' },
        { id: 'no-mktime', out: ['Sunday\n', 'Sunday\n', 'Sunday\n'], say: 'Always Sunday: tm_wday is still 0. Who works it out?' },
      ],
    },
    { t: 'check', ids: ['cnu-ti-local', 'cnu-ti-clock', 'cnu-ti-next'] },
    {
      t: 'deeper',
      title: 'The end of 32 bits',
      blocks: [
        {
          t: 'md',
          md: `On old systems \`time_t\` has 32 bits. Its largest number is reached on 19 January 2038, and then it jumps back to 1901. With 64 bits there is no such day to worry about.

\`mktime\` also puts a date in order: day 32 of January becomes 1 February. That is the easy way to ask "which date is 45 days from now?".

\`localtime\` and \`gmtime\` give you a pointer to one struct that the next call uses again. Copy it if you need two dates: \`struct tm a = *localtime(&t);\`

Read more: Kernighan and Ritchie, appendix B10. King, 26.3. [time.h](https://en.cppreference.com/w/c/chrono) on cppreference.`,
        },
      ],
    },
  ],
}

const random: Page = {
  id: 'random',
  title: 'Numbers by chance',
  summary: 'rand looks random. The seed decides.',
  blocks: [
    { t: 'viz', algo: 'pl-c-num-seed' },
    { t: 'syntax', id: 'random', title: 'One seed, then many numbers' },
    {
      t: 'lab',
      id: 'twice',
      title: 'The same seed twice',
      ask: {
        q: 'srand(7), a = rand(), srand(7), b = rand(). Are a and b equal?',
        options: ['Always', 'Hardly ever', 'It depends on the clock'],
        miss: ['', 'With two different seeds, yes. These are the same.', 'Only if the seed comes from the clock.'],
        answer: 0,
        why: 'srand puts it back to the same start, so the same number comes out.',
      },
    },
    { t: 'breakit', id: 'dice', title: 'A thousand throws', say: 'It should print 1 to 6.' },
    { t: 'arrange', id: 'coin', title: 'Fair or not?', goal: 'Toss a coin 1000 times, count the heads, and say whether that looks fair. It prints fair.' },
    {
      t: 'make',
      id: 'range',
      title: 'From lo to hi',
      task: 'Write `pick`: it turns r, any number that rand gave, into a number from lo to hi. Both ends must be possible.',
      tests: [
        { input: '0 1 6\n', output: '1\n' },
        { input: '11 1 6\n', output: '6\n' },
        { input: '10 5 9\n', output: '5\n' },
      ],
      hints: ['How many numbers are there from lo to hi? Count from 1 to 6.', '`r % n` gives 0 to n − 1.', 'Then move it up by lo.'],
      slips: [
        { id: 'no-lo', out: ['0\n', '5\n', '0\n'], say: 'Your numbers start at 0. They should start at lo.' },
        { id: 'span', out: ['1\n', '2\n', '7\n'], say: 'With your version nobody ever throws a 6. How many numbers are there from 1 to 6?' },
      ],
    },
    { t: 'check', ids: ['cnu-ra-loop', 'cnu-ra-none', 'cnu-ra-secret'] },
    {
      t: 'deeper',
      title: 'Not for secrets',
      blocks: [
        {
          t: 'md',
          md: `Who knows the seed knows every number. \`time(NULL)\` is easy to guess, so never use rand for passwords, keys or money. Ask the system instead: \`getrandom\` on Linux, \`arc4random\` on macOS and BSD.

\`rand() % n\` also favours small numbers a little when RAND_MAX + 1 does not divide by n. For a game of dice that does not matter.

To shuffle an array fairly, go from the last place down, and swap each with a random one at or before it: the Fisher and Yates shuffle.

Read more: Kernighan and Ritchie, 2.7, where rand is shown in five lines. Knuth, *The Art of Computer Programming*, volume 2, chapter 3. SEI CERT C, [MSC30-C](https://wiki.sei.cmu.edu/confluence/display/c/MSC30-C.+Do+not+use+the+rand%28%29+function+for+generating+pseudorandom+numbers). [rand](https://en.cppreference.com/w/c/numeric/random/rand) on cppreference.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [maths, limits, parse, time, random]
