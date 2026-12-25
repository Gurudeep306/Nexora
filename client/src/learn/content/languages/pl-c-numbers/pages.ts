import type { Page } from '@/learn/types'

/* math.h, limits.h and stdint.h, strtol, time.h and rand. The C is in in/c.ts. */

const maths: Page = {
  id: 'maths',
  title: 'Rounding, and math.h',
  summary: 'Four ways to a whole number.',
  blocks: [
    {
      t: 'start',
      title: 'Four ways to a whole number',
      scene: '37 children go on a trip, 20 in each bus. That makes 1.85 buses. Nobody can order 1.85 buses, and 1 is not enough.',
      before: 'Without choosing, you write `(int)x`, and C drops everything behind the point.',
      trouble: '1.85 buses become 1, and 17 children stay behind. 0.29 rupees become 28 paise.',
      idea: 'There are four ways to a whole number: down, up, to the nearest, or just drop what is behind the point. **You** choose.',
      like: [
        ['bus', 'Enough buses for all', '`ceil`: up'],
        ['coins', 'How many full rupees are there?', '`floor`: down'],
        ['receipt', 'A bill to the nearest rupee', '`round`: the nearest'],
      ],
      terms: [
        ['double', 'A number with a point. Many, such as 0.29, are stored only nearly.'],
        ['Cast to int', '`(int)x`: only the part before the point stays.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-num-story-trip', caption: 'Then try 40 children.' },
    {
      t: 'reason',
      steps: [
        ['What do I have?', 'A result with a point, such as 1.85, and something that only comes in whole pieces.'],
        ['Which whole numbers are possible at all?', 'Only the two beside it: 1 and 2. The question is which one.'],
        ['Can the computer decide that?', 'No. For buses it is 2, for full rupees it is 1. Only the problem knows.'],
        ['So what do I ask myself?', 'What is worse here: one too many, or one too few?'],
        ['Does C round if I say nothing?', 'It drops what is behind the point, always. That is a choice too, only a silent one.'],
        ['How do I say my choice?', '`ceil` for up, `floor` for down, `round` for the nearest: the **rounding functions** of math.h.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-num-round', caption: 'Try 2.5, then −0.7.' },
    { t: 'syntax', id: 'maths', title: 'They take a double and give a double' },
    {
      t: 'recipe',
      title: 'How to round, and why',
      steps: [
        ['Say in words what should happen to a rest.', 'Buses go up, full boxes go down, prices to the nearest.'],
        ['Take the function: `ceil`, `floor` or `round`.', 'The name in the code tells the next reader what you meant.'],
        ['Put it into a whole number at the end.', 'The functions give a double, such as 2.0.'],
        ['Try a number below 0.', 'Down is −3 for −2.5, dropping gives −2.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Above zero, step by step',
      goal: 'What do the four give for 2.4?',
      algo: 'pl-c-num-round',
      input: { x: '2.4' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Pizzas for a party',
          ask: '14 people, and one pizza is enough for 4. How many do you order?',
          work: [
            '14 / 4.0 is 3.5.',
            'With 3 pizzas, two people go hungry.',
            'So up: `ceil(3.5)`.',
          ],
          answer: '4.',
        },
        {
          title: 'Rounded too late',
          ask: '`ceil(37 / 20)` with two ints. Is it 2?',
          work: [
            'Both are ints, so 37 / 20 is worked out first, without a point: 1.',
            'ceil gets 1 and has nothing to round.',
          ],
          answer: 'No, 1. Write `37 / 20.0`, so that the part behind the point is there.',
        },
        {
          title: 'Nothing behind the point',
          ask: 'What do the four say about 3?',
          algo: 'pl-c-num-round',
          input: { x: '3' },
          answer: '3, all four. They only differ when there is something to round.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Pages and buses', 'Items divided by room, rounded up.'],
        ['Screens', 'A place in the picture must be a whole pixel.'],
        ['Distances', '`sqrt(dx*dx + dy*dy)`, as in maps and games.'],
      ],
      avoid: [
        'Money: count in whole paise, and there is nothing to round until you divide.',
        'Whole numbers rounded up: `(n + seats - 1) / seats` needs no double.',
      ],
    },
    { t: 'breakit', id: 'abs', title: 'How far from zero?', say: 'It should print 2.5.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `ceil(37 / 20)`.', 'It gives 1: two ints were divided first.', '`ceil(37 / 20.0)`.'],
        ['Leaving out `-lm`.', '“undefined reference to sqrt”, on Linux.', 'Put `-lm` at the end of the command.'],
      ],
      points: [
        'floor down, ceil up, round to the nearest.',
        '`(int)` drops, so it goes towards 0.',
        'round takes a half away from 0.',
        'fabs for a double, abs for an int.',
      ],
    },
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
    {
      t: 'start',
      title: 'When the counter is full',
      scene: 'An old scooter counts kilometres with five wheels. It shows 99999. One more kilometre, and it shows 00000, as if it were new.',
      before: 'You could use `int` for everything and never think about its end.',
      trouble: 'The sum of two large numbers comes out below 0, and no message tells you.',
      idea: 'Every type has a fixed number of bits, so it has a **largest number**. Know it, and ask before you pass it.',
      like: [
        ['gauge', 'Five wheels', 'the bits of the **type**'],
        ['trophy', '99999', '`INT_MAX`'],
        ['again', 'Back to 00000', 'what an **unsigned** number does'],
      ],
      but: 'Only unsigned numbers go round like the wheels. For an int, anything may happen.',
      terms: [
        ['Bit', 'One place that holds 0 or 1.'],
        ['Signed', 'Can be below 0. An `int` is signed.'],
        ['Overflow', 'A result that is too large for its type.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-num-story-scooter', caption: 'Then start at 41299.' },
    {
      t: 'reason',
      steps: [
        ['Why can’t a variable simply hold any number?', 'It gets a fixed piece of memory, and it does not grow.'],
        ['How many numbers fit into that piece?', 'With 8 bits there are 256 patterns. So it can tell 256 numbers apart, and no more.'],
        ['What happens at the last one?', 'One more needs a bit that is not there. The result can’t be right any more.'],
        ['Does C warn me then?', 'No. Checking every sum would cost time, so it is left to me.'],
        ['When is it too late to ask?', 'After the sum: then the wrong number is already there. I have to ask before I add.'],
        ['What do I compare with?', 'With the **limits** of the type: `INT_MAX` from limits.h. `b > INT_MAX - a` asks whether a + b would pass it.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-num-fit', caption: 'Try 40000, then 3000000000.' },
    { t: 'syntax', id: 'limits', title: 'Ask for the limits, or pick the size' },
    {
      t: 'recipe',
      title: 'How to stay inside, and why',
      steps: [
        ['Think of the largest number that may come.', 'People, paise, bytes, milliseconds: they grow.'],
        ['Choose a type that holds it.', '`int64_t` always has 64 bits. A `long` has 32 on Windows.'],
        ['If it may still not fit, ask first: `b > INT_MAX - a`.', 'After the sum it is too late: the overflow has happened.'],
        ['For the smallest or largest so far, start with `INT_MAX` or `INT_MIN`.', 'Then any real number is better.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A larger number, step by step',
      goal: 'Does 70000 fit into 8, 16 and 32 bits?',
      algo: 'pl-c-num-fit',
      input: { v: '70000' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A step counter',
          ask: 'A cheap watch counts steps in 16 bits, up to 65535. You walk 8000 a day. What does it show after 9 days?',
          work: [
            '9 × 8000 is 72000.',
            'That is above 65535, so it went round once.',
            '72000 − 65536.',
          ],
          answer: '6464. Too few steps, and no message.',
        },
        {
          title: 'Just enough',
          ask: 'a is 2000000000 and b is 147483647. Does the sum fit into a 32-bit int?',
          work: [
            'INT_MAX is 2147483647.',
            'INT_MAX − a is 147483647.',
            'b is not larger than that.',
          ],
          answer: 'Yes, exactly: the sum is INT_MAX itself. One more would not fit.',
        },
        {
          title: 'The largest small one',
          ask: 'Where does 127 fit?',
          algo: 'pl-c-num-fit',
          input: { v: '127' },
          answer: 'Everywhere. It is the last number an int8_t can hold, and 128 is the first that it can’t.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['File sizes', 'A signed 32-bit number ends at 2 GB. Many old programs stopped there.'],
        ['Ariane 5, 1996', 'A speed did not fit into 16 bits. The rocket was lost about 40 seconds after the start.'],
        ['Small devices', 'Where memory is short, `uint8_t` saves space.'],
      ],
      avoid: [
        'An ordinary counter in an ordinary program: `int` is fine.',
      ],
    },
    { t: 'breakit', id: 'factorial', title: '1 × 2 × 3 … × 13', say: 'It should print 6227020800.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `long n = 100000 * 100000;`.', 'A wrong number: two ints are multiplied as ints.', '`100000LL * 100000`.'],
        ['Counting down with an unsigned number: `i >= 0`.', 'The loop never ends, since below 0 comes the largest.', 'Use an `int`, or stop at 0.'],
      ],
      points: [
        'limits.h holds the ends of all types.',
        'Unsigned goes round, signed is undefined.',
        'Ask before you add.',
        '`int32_t` and `int64_t` say their size in the name.',
      ],
    },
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
    {
      t: 'start',
      title: '“12 years”',
      scene: 'A form asks for the age. One person writes 12, one “12 years”, one “twelve”, one nothing at all. Which of them are fine?',
      before: 'You could call `atoi(s)`.',
      trouble: 'It gives 0 for “twelve”, and 0 for “0”. You can’t tell a mistake from a number.',
      idea: '`strtol` reads digits as far as it can, and then shows you **where it stopped**. From that place you know everything.',
      like: [
        ['form', 'What someone wrote', 'the text `s`'],
        ['eye', 'Reading until it makes no sense', '`strtol`'],
        ['pin', 'A finger on that spot', '`end`'],
      ],
      terms: [
        ['Parse', 'To read a text and turn it into a value.'],
        ['Base', 'How many digits there are: 10 for everyday numbers, 2 for bits.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What do I have?', "Characters. `42` is a `'4'` and a `'2'`, and you can’t add anything to that."],
        ['How do digits become a number?', 'From the left: what I have so far times ten, plus the next digit.'],
        ['When do I stop?', 'At the first character that is no digit.'],
        ['Is that stop a mistake?', 'It depends on where it is. At the end of the text all is well. In front of `kg`, something is left over.'],
        ['So what do I have to know besides the number?', 'The place where the reading stopped.'],
        ['Who tells me both?', '`strtol`: it returns the number and sets `end`. Turning text into a value is called **parsing**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-num-strtol', caption: 'Try 700, tea and 3.5.' },
    { t: 'syntax', id: 'parse', title: 'The number, and where it stopped' },
    {
      t: 'recipe',
      title: 'How to read a number safely, and why',
      steps: [
        ['Make a pointer `char *end`, and pass `&end`.', 'strtol has to change it, so it needs its address.'],
        ['Call `strtol(s, &end, 10)`.', '10 is the base. With 0 it would guess.'],
        ['If `end == s`, there was no number.', 'It did not move from the first letter.'],
        ['If `*end` is not the end mark, something follows.', 'Is “12 years” fine for you? You decide.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'No number at all, step by step',
      goal: 'Where does end point after reading `tea`?',
      algo: 'pl-c-num-strtol',
      input: { s: 'tea' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A price tag',
          ask: 'The text is `250/-`. What does strtol give, and where is end?',
          work: [
            '2, 5 and 0 are digits: 250.',
            'The slash is none.',
            'So `*end` is `/`.',
          ],
          answer: '250, with something left. You decide whether `/-` is allowed behind a price.',
        },
        {
          title: 'An empty field',
          ask: 'Someone just pressed Enter, and the text is empty. How do you notice?',
          work: [
            'strtol finds no digit and gives 0.',
            'end did not move: `end == s`.',
          ],
          answer: 'By `end == s`. The 0 alone would look like an answer.',
        },
        {
          title: 'Below zero',
          ask: 'Is a minus in front allowed?',
          algo: 'pl-c-num-strtol',
          input: { s: '-15' },
          answer: 'Yes. It belongs to the number, and end stands at the end mark.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Words after the command', 'In `head -n 5`, the 5 arrives as a text.'],
        ['Settings and forms', 'Every number from outside starts as a text.'],
        ['A list of numbers', 'Begin the next read at `end`.'],
      ],
      avoid: [
        'Numbers you print yourself and read back: `scanf`, with a look at its result, is shorter.',
      ],
    },
    { t: 'breakit', id: 'house', title: 'House number ten', say: 'The number on the door is 010, so it should print 10.' },
    {
      t: 'recap',
      mistakes: [
        ['Using `atoi` for what someone typed.', '“abc” and “0” both give 0.', '`strtol`, and look at end.'],
        ['Checking only that there is a number.', '“7up” passes as 7.', 'Check that nothing follows too.'],
      ],
      points: [
        'Two results: the number, and where it stopped.',
        '`end == s`: nothing read.',
        '`*end == \'\\0\'`: all of it read.',
        'Too large: errno is ERANGE.',
      ],
    },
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
    {
      t: 'start',
      title: 'One count for the whole world',
      scene: 'It is noon in Delhi, morning in London, night in New York. When exactly did a message arrive? Everybody’s clock says something else.',
      before: 'You could store day, month, year, hour and minute as five numbers.',
      trouble: 'How long is it from 28 February to 1 March? And in which country was it 10 o’clock?',
      idea: 'Count the **seconds since one moment** that all agree on. Turn the count into a date only to show it.',
      like: [
        ['timer', 'The count, the same everywhere', '`time_t`'],
        ['clock', 'The clock on your wall', '`localtime`'],
        ['calendar', 'How you like to write it', '`strftime`'],
      ],
      terms: [
        ['Epoch', 'The start of the count: 1 January 1970, midnight in Greenwich time.'],
        ['struct tm', 'Day, month, year, hour and so on, each in a field.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-num-story-clocks', caption: 'Delhi may already be on the next day.' },
    {
      t: 'reason',
      steps: [
        ['What is wrong with “10 o’clock”?', 'It is true in one place only. Somewhere else it is another hour, perhaps another day.'],
        ['What is the same everywhere?', 'How much time has passed since a certain moment.'],
        ['Which moment?', 'Any one, as long as all agree. Unix took the start of 1970, in Greenwich time.'],
        ['What does one number make easy?', 'Which came first? The smaller one. How long between them? Subtract. No months, no leap years.'],
        ['But who wants to read 1766570000?', 'Nobody. So it is turned into a day and an hour at the very end, for the place where it is read.'],
        ['What are the two called in C?', 'The count is a `time_t`, the pieces are a `struct tm`. `localtime` leads there, and `mktime` leads back.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-num-time' },
    { t: 'syntax', id: 'time', title: 'A number for the machine, a struct for you' },
    {
      t: 'recipe',
      title: 'How to work with dates, and why',
      steps: [
        ['Get the moment with `time(NULL)`.', 'One number: easy to store, compare and subtract.'],
        ['Turn it into fields with `localtime`.', 'It knows the time zone and the length of each month.'],
        ['Add 1900 to the year, 1 to the month.', 'The year is counted from 1900, the month from 0.'],
        ['For a text, use `strftime`.', 'It adds them for you, and writes names of days and months.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'One day and one minute',
      goal: 'Turn 86460 seconds into days, hours and minutes.',
      algo: 'pl-c-num-time',
      input: { t: '86460' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A late film',
          ask: 'It starts at 21:50 and runs 135 minutes. When does it end?',
          work: [
            '21:50 is 21 × 60 + 50 = 1310 minutes after midnight.',
            '1310 + 135 = 1445.',
            'A day has 1440 minutes, so 5 are left.',
          ],
          answer: 'At 00:05 the next day. One count, and midnight is no problem.',
        },
        {
          title: 'The 32nd of January',
          ask: 'You set `tm_mday` to 32 and `tm_mon` to 0, and call mktime. Is that an error?',
          work: [
            'Month 0 is January, and it has 31 days.',
            'mktime moves the extra day on.',
            'It also puts the struct in order.',
          ],
          answer: 'No: it becomes 1 February. So “in ten days” is just `tm_mday += 10`.',
        },
        {
          title: 'Less than a minute',
          ask: 'What are 59 seconds after the start of 1970?',
          algo: 'pl-c-num-time',
          input: { t: '59' },
          answer: '0 days, 0 hours, 0 minutes, 59 seconds. One more, and the minutes go to 1.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every file', 'It carries the time of its last change. make decides by that.'],
        ['`date +%Y`', 'The command understands the same letters as strftime.'],
        ['Logs', 'Sorted by one number, they are sorted by time.'],
      ],
      avoid: [
        'How long did it take? The clock may be set while you measure. Use `clock_gettime` with `CLOCK_MONOTONIC`.',
        'Adding 86400 for “tomorrow” fails where clocks change in summer. Add to `tm_mday`, then `mktime`.',
      ],
    },
    { t: 'breakit', id: 'republic', title: 'Republic Day', say: 'It should print 26/1/2027.' },
    {
      t: 'recap',
      mistakes: [
        ['Keeping two results of `localtime`.', 'Both show the same date.', 'Copy the struct at once.'],
        ['Calling `mktime` with fields never set.', 'A strange date.', 'Start with `struct tm t = {0};`, and `tm_isdst = -1`.'],
      ],
      points: [
        'Store seconds, show dates.',
        'Months from 0, years from 1900.',
        'mktime goes back from fields to seconds.',
        'strftime writes the text.',
      ],
    },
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
    {
      t: 'start',
      title: 'A shuffled pack with a number',
      scene: 'Someone has shuffled many packs of cards, and numbered them. Take pack 7 today and pack 7 tomorrow: the cards come in the same order.',
      before: 'You could write a list of numbers into the program, and take one after the other.',
      trouble: 'After the third game, the players know the list.',
      idea: '`rand` works out the next number from the last one. It only **looks** like chance. The seed says where it begins.',
      like: [
        ['number', 'The number on the pack', 'the **seed**, in `srand`'],
        ['card', 'The next card', '`rand()`'],
        ['clock', 'Taking a pack by the time of day', '`srand(time(NULL))`'],
      ],
      terms: [
        ['Seed', 'The number from which all the others are worked out.'],
        ['RAND_MAX', 'The largest number that rand can give.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-num-story-packs', caption: 'Is there anything left to chance?' },
    {
      t: 'reason',
      steps: [
        ['What do I want from a die in a game?', 'A number that nobody can guess beforehand.'],
        ['Can a computer throw a die?', 'Not by calculating. The same sum gives the same answer every time.'],
        ['Is there a sum whose answers look mixed up?', 'Yes: multiply, add, and keep only the rest. The numbers jump about, though each follows from the last.'],
        ['Then where does the row begin?', 'At a number that I choose. The same start gives the same row.'],
        ['How do I get another game each time?', 'With a start that is another one each time: the clock, for example.'],
        ['What are the parts called?', 'The start is the **seed**, set by `srand`. The row comes from `rand`, and is called **pseudo-random**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-num-seed' },
    { t: 'syntax', id: 'random', title: 'One seed, then many numbers' },
    {
      t: 'recipe',
      title: 'How to roll dice, and why',
      steps: [
        ['Call `srand` once, at the start of main.', 'Without it, every run gives the same numbers.'],
        ['Call `rand()` for each throw.', 'It gives 0 to RAND_MAX.'],
        ['Take `% 6`.', 'The rest of a division by 6 is 0 to 5.'],
        ['Add the smallest number you want: `+ 1`.', 'That moves 0 to 5 up to 1 to 6.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another seed, step by step',
      goal: 'Start with 5 and see which numbers follow.',
      algo: 'pl-c-num-seed',
      input: { s: '5' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'One die',
          ask: 'rand gave 14. You write `rand() % 6 + 1`. What does the die show?',
          work: [
            '14 divided by 6 leaves 2.',
            'The rest is always 0 to 5.',
            'Plus 1 makes it 1 to 6.',
          ],
          answer: '3.',
        },
        {
          title: 'The same die ten times',
          ask: '`srand(time(NULL));` stands inside the loop that throws ten times. Why are all throws equal?',
          work: [
            'The ten passes take far less than a second.',
            'So time gives the same number, and the seed is the same.',
            'Every throw is the first number after that seed.',
          ],
          answer: 'Because it starts again each time. Set the seed once, at the start of main.',
        },
        {
          title: 'Seed nought',
          ask: 'Does the little rand of the animation work with 0 too?',
          algo: 'pl-c-num-seed',
          input: { s: '0' },
          answer: 'Yes: 3, 2, 13, 4. A seed is only a place to begin.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Games', 'Dice, cards, where the next brick falls.'],
        ['Tests', 'A fixed seed brings the same data back, and with it the same fault.'],
        ['Trying many cases', 'Throw a million times and count, when the sum is too hard.'],
      ],
      avoid: [
        'Passwords, keys, prizes: whoever knows the seed knows all. Ask the system, for instance with `getrandom`.',
      ],
    },
    { t: 'breakit', id: 'dice', title: 'A thousand throws', say: 'It should print 1 to 6.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `srand(time(NULL))` before each throw.', 'The same number again and again within a second.', 'Once, at the start.'],
        ['Writing `rand() % 6 + 1` for 0 to 6.', '0 never comes.', 'From lo to hi there are hi − lo + 1 numbers.'],
      ],
      points: [
        'Same seed, same numbers.',
        '`lo + rand() % (hi - lo + 1)`.',
        'Good for games and tests, never for secrets.',
      ],
    },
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
