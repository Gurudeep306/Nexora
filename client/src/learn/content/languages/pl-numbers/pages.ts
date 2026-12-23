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
    { t: 'viz', algo: 'pl-num-limit', caption: 'Most languages give a whole number a fixed number of bits, so there is a largest one.' },
    { t: 'syntax', id: 'big', title: 'A number that needs more room' },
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
    { t: 'breakit', id: 'too-big', title: 'A large product', say: 'Multiply it on paper, or trust the program?' },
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
        answer: 1, miss: ['/ gives a whole number here, and % gives the rest.', '', 'A whole division never rounds up.', 'The count of full shares comes first, then the rest.'],
        why: '4 fits into 23 five times, which makes 20. 3 are left.',
      },
    },
    { t: 'breakit', id: 'half', title: 'Half of seven', say: 'Did you want 3.5 or 3? This program gives the other one.' },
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
        answer: 1, miss: ['On paper, yes. In binary, 0.1 and 0.2 are both a little off.', '', 'The program prints the answer to a question, not the sum.', 'You may compare two decimals. It is just not wise.'],
        why: 'Both sides are stored a tiny bit off, and not by the same amount.',
      },
    },
    { t: 'breakit', id: 'money', title: 'Three tickets at 1.10', say: 'It should cost 3.30.' },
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
    { t: 'viz', algo: 'pl-num-order', caption: 'As in maths: brackets, then * and /, then + and -.' },
    { t: 'syntax', id: 'order', title: 'Read it in the right order' },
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
    { t: 'breakit', id: 'caret', title: 'Five squared', say: 'It should print 25.' },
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
    { t: 'viz', algo: 'pl-num-convert', caption: 'Converting to a whole number cuts the fraction off. Rounding is something else.' },
    { t: 'syntax', id: 'cut', title: 'Cut the fraction off' },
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
    { t: 'breakit', id: 'late', title: 'Seventy-two and a half', say: 'It should print 72.5.' },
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
