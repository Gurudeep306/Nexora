import type { Page } from '@/learn/types'

/* Enums, typedef, unions, and a union with a tag. The C is in in/c.ts. */

const enums: Page = {
  id: 'enum',
  title: 'Names instead of numbers',
  summary: 'An enum counts, so you need not.',
  blocks: [
    { t: 'viz', algo: 'pl-c-uni-enum' },
    { t: 'syntax', id: 'enum', title: 'A list of names' },
    {
      t: 'lab',
      id: 'count',
      title: 'One name more',
      ask: {
        q: 'The last name in the enum is COUNT. What is printed for it?',
        options: ['2', '3', 'COUNT'],
        miss: ['That is WED. COUNT stands behind it.', '', 'A name is a number for the program. It cannot print the word.'],
        answer: 1,
        why: 'MON, TUE and WED are 0, 1 and 2. So the next number is how many there are.',
      },
    },
    { t: 'breakit', id: 'menu', title: 'What did you order?', say: 'The order is TEA, so it should print 10 rupees.' },
    {
      t: 'make',
      id: 'light',
      title: 'Traffic light',
      task: 'Write `next`: after RED comes GREEN, then AMBER, then RED again. main reads how many times it changes, starting at RED.',
      tests: [
        { input: '0\n', output: 'red\n' },
        { input: '2\n', output: 'amber\n' },
        { input: '4\n', output: 'green\n' },
      ],
      hints: ['The names are numbers: RED is 0, GREEN 1, AMBER 2.', 'So the next one is one more, except after AMBER.', '`return (l + 1) % 3;`, or a `switch` with three cases.'],
      slips: [
        { id: 'no-wrap', out: ['red\n', 'amber\n', '?\n'], say: 'After AMBER your light goes to number 3, and there is no such colour.' },
        { id: 'two', out: ['red\n', 'red\n', 'red\n'], say: 'Amber never comes. How many colours are there?' },
      ],
    },
    { t: 'check', ids: ['cun-en-value', 'cun-en-check', 'cun-en-print'] },
    {
      t: 'deeper',
      title: 'enum, #define or const?',
      blocks: [
        {
          t: 'md',
          md: `All three give a number a name. The names of an enum belong together, a debugger can show them, and gcc warns with \`-Wall\` if a \`switch\` over an enum leaves one out. That warning finds every place to change when a new name is added, so do not write a \`default\` without need.

Values that are single bits can be joined: \`enum { READ = 1, WRITE = 2, RUN = 4 };\` and \`READ | WRITE\`.

Read more: Kernighan and Ritchie, *The C Programming Language*, 2.3. King, *C Programming: A Modern Approach*, 16.5. [Enumerations](https://en.cppreference.com/w/c/language/enum) on cppreference.`,
        },
      ],
    },
  ],
}

const names: Page = {
  id: 'typedef',
  title: 'A name for a type',
  summary: 'Read it once, name it, use the name.',
  blocks: [
    { t: 'viz', algo: 'pl-c-uni-read', caption: 'Try int (*a)[3]. Two brackets change everything.' },
    { t: 'syntax', id: 'typedef', title: 'Like a variable, with typedef in front' },
    {
      t: 'lab',
      id: 'row',
      title: 'An array type',
      ask: {
        q: 'Row is a name for int[3]. How many bytes has Row g[2]?',
        options: ['8', '12', '24'],
        miss: ['g does not hold addresses, but whole rows.', 'That is one Row. There are two.', ''],
        answer: 2,
        why: 'Two rows of three ints: 2 × 3 × 4 bytes.',
      },
    },
    { t: 'breakit', id: 'pair', title: 'Two texts', say: 'a and b should both be pointers, of 8 bytes each. It should print 8 8.' },
    { t: 'arrange', id: 'money', title: 'A type of your own', goal: 'Name a struct with typedef and use it. It prints 12.50.' },
    {
      t: 'make',
      id: 'op',
      title: 'A type for functions',
      task: 'Give the name `Op` to "pointer to a function that takes two ints and gives an int". Then write `choose`: it hands back the function for +, - or *.',
      tests: [
        { input: '3 + 4\n', output: '7\n' },
        { input: '3 * 4\n', output: '12\n' },
        { input: '9 - 4\n', output: '5\n' },
      ],
      hints: ['Write it like a variable first: `int (*Op)(int, int);`', 'Then put typedef in front.', "`Op choose(char c)`, with `if (c == '+') return add;`"],
      slips: [
        { id: 'only-add', out: ['7\n', '7\n', '13\n'], say: 'Every sign adds. Does choose look at c?' },
        { id: 'no-minus', out: ['7\n', '12\n', '36\n'], say: '9 - 4 was multiplied. What happens in choose when c is a minus?' },
      ],
    },
    { t: 'check', ids: ['cun-ty-new', 'cun-ty-const', 'cun-ty-struct'] },
    {
      t: 'deeper',
      title: 'When a name helps, and when it hides',
      blocks: [
        {
          t: 'md',
          md: `typedef makes no new type, only a second name. \`typedef double Rupees; typedef double Kilos;\` lets you add rupees to kilos without a word. If that must not happen, wrap the number in a struct.

Good names: function pointers, structs, sizes such as \`uint32_t\`. Many teams do not hide a star in a name: with \`typedef char *Text\` nobody sees that a \`Text\` can be NULL and must be freed. The Linux kernel style says so, for example.

C has \`cdecl\`, a small program that puts declarations into words, like the picture above.

Read more: Kernighan and Ritchie, 5.12 and 6.7. King, 7.5 and 18.4. [Typedef declaration](https://en.cppreference.com/w/c/language/typedef) on cppreference.`,
        },
      ],
    },
  ],
}

const union: Page = {
  id: 'union',
  title: 'One place, several types',
  summary: 'The fields share the same bytes.',
  blocks: [
    { t: 'viz', algo: 'pl-c-uni-bytes' },
    { t: 'syntax', id: 'union', title: 'Looks like a struct, is not one' },
    {
      t: 'lab',
      id: 'size',
      title: 'struct or union',
      ask: {
        q: 'Both have an int and a char[8]. What do the struct and the union need?',
        options: ['12, then 12', '12, then 8', '8, then 8'],
        miss: ['The union does not put its fields one after the other.', '', 'The struct needs room for both.'],
        answer: 1,
        why: 'A struct has room for all its fields, a union for the largest one.',
      },
    },
    { t: 'breakit', id: 'both', title: 'Price and weight', say: 'It should print 50 rupees, 3 kilos.' },
    {
      t: 'make',
      id: 'split',
      title: 'Take a number apart',
      task: 'Print the four bytes of a number, the first byte in memory first. Use a union of an unsigned and four single bytes.',
      tests: [
        { input: '300\n', output: '44 1 0 0\n' },
        { input: '1\n', output: '1 0 0 0\n' },
        { input: '16909060\n', output: '4 3 2 1\n' },
      ],
      hints: ['`union { unsigned n; unsigned char c[4]; } u;`', 'Read into `u.n`.', 'Print `u.c[0]` to `u.c[3]`.'],
      slips: [
        { id: 'backwards', out: ['0 0 1 44\n', '0 0 0 1\n', '1 2 3 4\n'], say: 'The right bytes, last one first. Which place is first in memory?' },
        { id: 'digits', out: ['0 0 3 0\n', '1 0 0 0\n', '0 6 0 9\n'], say: 'Those are decimal digits. A byte holds 0 to 255, so it steps by 256.' },
      ],
    },
    { t: 'check', ids: ['cun-un-size', 'cun-un-last', 'cun-un-order'] },
    {
      t: 'deeper',
      title: 'Which byte comes first?',
      blocks: [
        {
          t: 'md',
          md: `Nearly all computers and phones today are **little-endian**: the byte that counts least comes first. Network data is big-endian, the other way round. That is why there are functions such as \`htonl\`. With shifts, \`n & 255\` and \`n >> 8 & 255\`, you get the same answer on every machine.

In C you may write one field and read another: the bytes are seen as the other type. In C++ that is undefined, so there you use \`memcpy\` or \`std::bit_cast\`.

Read more: Kernighan and Ritchie, 6.8. King, 16.4 and 20.3. Seacord, *Effective C*, chapter 2. [Union declaration](https://en.cppreference.com/w/c/language/union) on cppreference.`,
        },
      ],
    },
  ],
}

const tagged: Page = {
  id: 'tagged',
  title: 'Which one is in it?',
  summary: 'A union, and a tag beside it.',
  blocks: [
    { t: 'viz', algo: 'pl-c-uni-tag' },
    { t: 'syntax', id: 'tagged', title: 'Enum, union and struct together' },
    {
      t: 'lab',
      id: 'list',
      title: 'Different things in one array',
      ask: {
        q: 'v holds the number 7, then the text tea. What is printed?',
        options: ['7 tea', 'tea tea', '7 7'],
        miss: ['', 'Each v[i] has a union of its own.', 'show looks at the kind of each one.'],
        answer: 0,
        why: 'Two values of the same type Value, and each knows what it holds.',
      },
    },
    { t: 'breakit', id: 'change', title: 'It was a text', say: 'v is set to 65, so it should print 65.' },
    { t: 'arrange', id: 'show', title: 'Look first, then read', goal: 'Write the function that prints a value. It prints 42, then tea.' },
    {
      t: 'make',
      id: 'area',
      title: 'Area of any shape',
      task: 'Write `area`: a SQUARE has one side, a RECT has a width and a height. main reads the shapes and adds up the areas.',
      tests: [
        { input: 'square 3\nrect 2 5\n', output: '19\n' },
        { input: 'rect 4 4\n', output: '16\n' },
        { input: 'square 1\nsquare 2\n', output: '5\n' },
      ],
      hints: ['Look at `s.kind` first.', 'For a SQUARE: `s.side * s.side`.', 'For a RECT: `s.box.w * s.box.h`.'],
      slips: [
        { id: 'no-look', out: ['13\n', '16\n', '5\n'], say: 'A rect of 2 by 5 gave 4. You took its first number for the side of a square.' },
        { id: 'around', out: ['26\n', '16\n', '12\n'], say: 'That is the way around the shape. The area is side times side.' },
      ],
    },
    { t: 'check', ids: ['cun-ta-why', 'cun-ta-where', 'cun-ta-new'] },
    {
      t: 'deeper',
      title: 'You have seen this before',
      blocks: [
        {
          t: 'md',
          md: `Rust's \`enum\`, Swift's \`enum\` and \`std::variant\` in C++ are just this: a tag and a union. There the compiler looks after the tag. In C you do it, so keep it in one place: small functions such as \`Value number(int n)\` that set both.

Python and JavaScript, whose variables can hold anything, are written in C and C++. Their values are records with a tag as well.

Read more: Kernighan and Ritchie, 6.8. King, 16.4, "Adding a tag field to a union". Nystrom, *[Crafting Interpreters](https://craftinginterpreters.com/types-of-values.html)*, chapter 18, builds a language on it. [Union declaration](https://en.cppreference.com/w/c/language/union) on cppreference.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [enums, names, union, tagged]
