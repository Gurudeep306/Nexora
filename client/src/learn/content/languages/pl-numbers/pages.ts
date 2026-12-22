import type { Page } from '@/learn/types'

/*
 * Numbers and arithmetic, in the seven-beat format (../AUTHORING.md): the
 * shared words. Everything written in a language is in in/<language>.ts.
 */

const integers: Page = {
  id: 'integers',
  title: 'Whole numbers and their limits',
  summary: 'A number gets a fixed amount of room. What happens when it runs out?',
  minutes: 8,
  blocks: [
    { t: 'viz', algo: 'pl-num-limit', caption: 'Most languages give a whole number a fixed number of bits, so there is a largest one.' },
    { t: 'syntax', id: 'big', title: 'A number that needs more room' },
    {
      t: 'lab',
      id: 'limit',
      title: 'The largest number, plus one',
      ask: {
        q: 'What is printed?',
        options: ['2147483648', '-2147483648', '0', 'An error'],
        answer: 1,
        why: 'There is no room for a larger number, so the counter rolls over to the smallest one.',
      },
    },
    { t: 'breakit', id: 'too-big', title: 'A large product', say: 'Multiply it on paper, or trust the program?' },
    {
      t: 'make',
      id: 'century',
      title: 'A century in seconds',
      task: 'The program prints the seconds in 365 days. Make it print the seconds in **36500** days: `3153600000`.',
      tests: [{ input: '', output: '3153600000\n' }],
      hints: ['Change the number of days first and run it. Is the answer right?', 'The answer is more than 2.1 billion. Does it fit in the type?', 'Use the wider type from the syntax card, and make sure the sum itself is worked out in it.'],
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
  minutes: 10,
  blocks: [
    { t: 'viz', algo: 'pl-num-share', caption: 'Whole division counts the full bags. The remainder is what doesn\'t fill one.' },
    { t: 'md', md: 'The remainder sign is `%`. It has nothing to do with percent.' },
    { t: 'syntax', id: 'divide', title: 'Both answers' },
    {
      t: 'lab',
      id: 'share',
      title: '23 shared by 4',
      ask: {
        q: 'What are the two lines?',
        options: ['5.75, then 0', '5, then 3', '6, then 1', '3, then 5'],
        answer: 1,
        why: '4 fits into 23 five times, which makes 20. 3 are left.',
      },
    },
    { t: 'breakit', id: 'half', title: 'Half of seven', say: 'Did you want 3.5 or 3? This program gives the other one.' },
    { t: 'arrange', id: 'digits', title: 'Take off the last digit', goal: 'Split 472 into 47 and 2.' },
    {
      t: 'make',
      id: 'hours',
      title: 'Minutes to hours',
      task: 'Turn 500 minutes into hours and minutes. Print `8 20`.',
      tests: [{ input: '', output: '8 20\n' }],
      hints: ['How many times does 60 fit into 500?', 'That is the whole division by 60. The rest is the remainder.', 'Print both on one line, with a space between.'],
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
  summary: 'Why 0.1 + 0.2 is not quite 0.3, and what to do about it.',
  minutes: 9,
  blocks: [
    { t: 'viz', algo: 'pl-num-stored', caption: 'Decimals are stored in binary with limited room, so most are a tiny bit off.' },
    { t: 'md', md: 'The value stays a little off. You choose how many digits to show. `==` asks: are both sides the same?' },
    { t: 'syntax', id: 'round-print', title: 'Show two digits' },
    {
      t: 'lab',
      id: 'equal',
      title: 'Is it 0.3?',
      ask: {
        q: 'What is printed?',
        options: ['true', 'false', '0.3', 'An error'],
        answer: 1,
        why: 'Both sides are stored a tiny bit off, and not by the same amount.',
      },
    },
    { t: 'breakit', id: 'money', title: 'Three tickets at 1.10', say: 'It should cost 3.30.' },
    {
      t: 'make',
      id: 'average',
      title: 'Average mark',
      task: 'Print the average of the three marks with **one** digit after the point: `82.3`.',
      tests: [{ input: '', output: '82.3\n' }],
      hints: ['Add the three marks, then divide by 3. Brackets first.', 'The full answer is 82.333…, so the digits must be limited.', 'Use the syntax card above, with 1 where it has 2.'],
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
  minutes: 7,
  blocks: [
    { t: 'viz', algo: 'pl-num-order', caption: 'As in maths: brackets, then * and /, then + and -.' },
    { t: 'syntax', id: 'order', title: 'Read it in the right order' },
    {
      t: 'lab',
      id: 'left-to-right',
      title: 'Two sums',
      ask: {
        q: 'What are the two lines?',
        options: ['9, then 40', '3, then 40', '3, then 32', '9, then 32'],
        answer: 2,
        why: 'Equal signs go from left to right: 10 - 4 is 6, minus 3 is 3. In the second sum, * goes before +.',
      },
    },
    { t: 'breakit', id: 'caret', title: 'Five squared', say: 'It should print 25.' },
    {
      t: 'make',
      id: 'two-orders',
      title: 'Two orders',
      task: 'One order is 3 books and one delivery. The program should print the price of **two** orders, `290`, but it prints 170. Fix it.',
      tests: [{ input: '', output: '290\n' }],
      hints: ['What does one order cost? 40 * 3 + 25.', 'The whole order must be doubled, not only the delivery.', 'Put brackets around the order.'],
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
  summary: 'Cut, round, or read a number out of text.',
  minutes: 8,
  blocks: [
    { t: 'viz', algo: 'pl-num-convert', caption: 'Converting to a whole number cuts the fraction off. Rounding is something else.' },
    { t: 'syntax', id: 'cut', title: 'Cut the fraction off' },
    {
      t: 'lab',
      id: 'cut',
      title: 'Above and below zero',
      ask: {
        q: 'What is printed?',
        options: ['4 -4', '3 -4', '4 -3', '3 -3'],
        answer: 3,
        why: 'The fraction is cut off on both sides of zero, so both move towards 0.',
      },
    },
    { t: 'breakit', id: 'late', title: 'Seventy-two and a half', say: 'It should print 72.5.' },
    { t: 'arrange', id: 'average', title: 'Keep the half', goal: 'Print the average of 70 and 85. The answer is 77.5.' },
    {
      t: 'make',
      id: 'percent',
      title: 'Percent right',
      task: '45 of 60 answers are right. Print the percentage as a whole number: `75`.',
      tests: [{ input: '', output: '75\n' }],
      hints: ['Percent means "out of 100", so multiply by 100.', 'In which order? 45 divided by 60 is less than 1.', 'Multiply by 100 first, then divide. In Python use `//` for a whole number.'],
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
