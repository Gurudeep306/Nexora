import type { Page } from '@/learn/types'

/* How structs lie in memory: padding, arrays of structs, copies, addresses, bit-fields. The C is in in/c.ts. */

const layout: Page = {
  id: 'layout',
  title: 'Bigger than its parts',
  summary: 'There are gaps between the fields.',
  blocks: [
    { t: 'viz', algo: 'pl-c-str-layout', caption: 'Now make a an int, b and c a char.' },
    { t: 'syntax', id: 'layout', title: 'Never add up the sizes yourself' },
    {
      t: 'lab',
      id: 'orders',
      title: 'Two orders',
      ask: {
        q: 'A is char, int, char. B is int, char, char. What are their sizes?',
        options: ['6, then 6', '12, then 8', '12, then 12'],
        miss: ['That is the data alone. The int must start at 0, 4 or 8.', '', 'In B the two chars stand side by side.'],
        answer: 1,
        why: 'The same three fields. In B only two bytes are empty, in A six.',
      },
    },
    { t: 'breakit', id: 'same', title: 'Are they the same?', say: 'Both are B 7, so it should print same.' },
    {
      t: 'make',
      id: 'size',
      title: 'Work out sizeof',
      task: 'Read the sizes of the fields, in order: 1, 2, 4 or 8. Print how many bytes the struct has.',
      tests: [
        { input: '1 4 1\n', output: '12\n' },
        { input: '4 1 1\n', output: '8\n' },
        { input: '1 2 8\n', output: '16\n' },
        { input: '1\n', output: '1\n' },
      ],
      hints: ['Before each field, go up to the next byte that its size divides.', '`while (at % size != 0) at++;`', 'At the end, do the same once more with the largest size.'],
      slips: [
        { id: 'sum', out: ['6\n', '6\n', '11\n', '1\n'], say: 'You added up the sizes. An int cannot start at byte 1.' },
        { id: 'no-end', out: ['9\n', '6\n', '16\n', '1\n'], say: 'The gaps inside are right. Would a second struct right behind it have its int at a good place?' },
      ],
    },
    { t: 'check', ids: ['cst-la-why', 'cst-la-order', 'cst-la-gap'] },
    {
      t: 'deeper',
      title: 'Why the gaps?',
      blocks: [
        {
          t: 'md',
          md: `A processor reads an int fastest when it lies at a multiple of 4. Some cannot read it anywhere else. So the compiler puts each field at such a place, and it never changes the order you wrote.

\`_Alignof(int)\` tells you what a type asks for. gcc can leave out the gaps with \`__attribute__((packed))\`. That is for data that comes from a network or a device, not for saving a few bytes: reading gets slower, and a pointer to such a field is not safe.

Read more: King, *C Programming: A Modern Approach*, 16.3. Raymond, "[The Lost Art of Structure Packing](http://www.catb.org/esr/structure-packing/)". Seacord, *Effective C*, chapter 2. [Objects and alignment](https://en.cppreference.com/w/c/language/object) on cppreference.`,
        },
      ],
    },
  ],
}

const array: Page = {
  id: 'array',
  title: 'Many of them in a row',
  summary: 'A pointer moves by whole structs.',
  blocks: [
    { t: 'viz', algo: 'pl-c-str-walk' },
    { t: 'syntax', id: 'array', title: 'An array you can read' },
    {
      t: 'lab',
      id: 'offsets',
      title: 'Where is each field?',
      ask: {
        q: 'offsetof gives the byte where a field starts. grade is a char, marks an int. What is printed?',
        options: ['0 1', '1 4', '0 4'],
        miss: ['An int does not start at byte 1.', 'Counting starts at 0.', ''],
        answer: 2,
        why: 'Between them lie three empty bytes.',
      },
    },
    { t: 'breakit', id: 'jump', title: 'Three names', say: 'It should print asha, ravi and meena.' },
    {
      t: 'make',
      id: 'best',
      title: 'Hand back the best one',
      task: 'Write `best`: it hands back the address of the struct with the highest marks. With a tie, the first of them.',
      tests: [
        { input: 'asha 91 ravi 78 meena 95\n', output: 'meena 95\n' },
        { input: 'om 60 ira 60\n', output: 'om 60\n' },
        { input: 'zoya 5\n', output: 'zoya 5\n' },
      ],
      hints: ['Keep a pointer to the best so far: `const Student *top = s;`', 'Walk with `for (const Student *p = s; p < s + n; p++)`.', 'Change top only if `p->marks > top->marks`.'],
      slips: [
        { id: 'last-tie', out: ['meena 95\n', 'ira 60\n', 'zoya 5\n'], say: 'om and ira both have 60, and om was first. When do you change your mind?' },
        { id: 'first', out: ['asha 91\n', 'om 60\n', 'zoya 5\n'], say: 'You always hand back the first one. Does your pointer ever move on to a better one?' },
      ],
    },
    { t: 'check', ids: ['cst-ar-bytes', 'cst-ar-arrow', 'cst-ar-count'] },
    {
      t: 'deeper',
      title: 'Rows or columns',
      blocks: [
        {
          t: 'md',
          md: `If a program walks through a million structs and needs only the marks, most of the bytes it loads are not used. Then two arrays, one per field, can be several times faster, because the marks lie side by side. Games and databases do that. For most programs the array of structs is right: it reads better, and what belongs together stays together.

A struct with an unfinished array at its end, \`struct { int n; int items[]; }\`, is a *flexible array member*. You ask malloc for the struct plus the items, in one block.

Read more: Kernighan and Ritchie, *The C Programming Language*, 6.3 and 6.4. King, 16.3 and 17.9. Bryant and O'Hallaron, *Computer Systems*, chapters 3 and 6. [offsetof](https://en.cppreference.com/w/c/types/offsetof) on cppreference.`,
        },
      ],
    },
  ],
}

const copies: Page = {
  id: 'copy',
  title: 'b = a',
  summary: 'It copies the fields, not what they point to.',
  blocks: [
    { t: 'viz', algo: 'pl-c-str-copy' },
    { t: 'syntax', id: 'copy', title: 'Fill it, copy it' },
    {
      t: 'lab',
      id: 'array-inside',
      title: 'An array inside',
      ask: {
        q: 'Now name is char name[20], inside the struct. b = a, and b.name[0] becomes R. What is a.name?',
        options: ['Rsha', 'asha', 'It does not compile'],
        miss: ['That was with a pointer. Now the letters are in the struct.', '', 'An array alone cannot be assigned. A struct with one inside can.'],
        answer: 1,
        why: 'The 20 letters are part of the struct, so they were copied as well.',
      },
    },
    { t: 'breakit', id: 'twin', title: 'Two bags', say: 'Only the second bag gets a pen. It should print book, then pen.' },
    { t: 'arrange', id: 'points', title: 'Only what you name', goal: 'Make a point where only y is given, copy it and change the copy. It prints 0 5, then 7 5.' },
    {
      t: 'make',
      id: 'clone',
      title: 'A real copy',
      task: 'Write `clone`: it hands back a Box with a list of its own. main then changes the first number of the copy and prints both.',
      tests: [
        { input: '1 2 3\n', output: '1 2 3\n100 2 3\n' },
        { input: '7\n', output: '7\n100\n' },
        { input: '4 4 4 9\n', output: '4 4 4 9\n100 4 4 9\n' },
      ],
      hints: ['Copy the struct first: `Box b = *a;`', 'Then give it memory: `b.items = malloc(a->n * sizeof *b.items);`', 'And copy the numbers over, with a loop or with memcpy.'],
      slips: [
        { id: 'shallow', out: ['100 2 3\n100 2 3\n', '100\n100\n', '100 4 4 9\n100 4 4 9\n'], say: 'The old one changed as well. Both boxes still point to the same list.' },
        { id: 'one-item', out: ['1 2 3\n100 0 0\n', '7\n100\n', '4 4 4 9\n100 0 0 0\n'], say: 'Only one number came along. How many bytes did you copy?' },
      ],
    },
    { t: 'check', ids: ['cst-co-equal', 'cst-co-init', 'cst-co-free'] },
    {
      t: 'deeper',
      title: 'Shallow and deep',
      blocks: [
        {
          t: 'md',
          md: `Copying only the fields is called a **shallow** copy, copying what they point to as well a **deep** one. C does the first and never the second. So write down for each struct with a pointer who owns the memory: who frees it, and when.

A short text of known length is easiest as an array in the struct. Copying just works, and there is nothing to free.

\`(Point){.y = 5}\` makes a struct in the middle of an expression, a *compound literal*: \`draw((Point){3, 5});\`.

Read more: Kernighan and Ritchie, 6.2. King, 16.2. SEI CERT C, [MEM30-C](https://wiki.sei.cmu.edu/confluence/display/c/MEM30-C.+Do+not+access+freed+memory). [Struct initialization](https://en.cppreference.com/w/c/language/struct_initialization) on cppreference.`,
        },
      ],
    },
  ],
}

const pass: Page = {
  id: 'pass',
  title: 'By value, or by address',
  summary: 'A star to change it, const to only look.',
  blocks: [
    { t: 'viz', algo: 'pl-c-str-pass' },
    { t: 'syntax', id: 'pass', title: 'Three ways to take a struct' },
    {
      t: 'lab',
      id: 'cost',
      title: 'What is handed over?',
      ask: {
        q: 'A Photo holds 1000 bytes. How many bytes does a call copy: with p, and with &p?',
        options: ['1000, then 1000', '8, then 8', '1000, then 8'],
        miss: ['&p is only an address.', 'A struct is not like an array: it really is copied.', ''],
        answer: 2,
        why: 'The struct is copied whole. An address has 8 bytes, whatever it leads to.',
      },
    },
    { t: 'breakit', id: 'birthday', title: 'Happy birthday', say: 'asha is 20 and has a birthday. It should print 21.' },
    { t: 'arrange', id: 'grow', title: 'Make the box bigger', goal: 'Write a function that doubles both sides of a box. It prints 6 x 8.' },
    {
      t: 'make',
      id: 'robot',
      title: 'Move the robot',
      task: 'Write `step`. The robot starts at 0 0. R and L move it right and left, U and D up and down, by one each.',
      tests: [
        { input: 'RRU\n', output: '2 1\n' },
        { input: 'LLDDD\n', output: '-2 -3\n' },
        { input: 'RLUD\n', output: '0 0\n' },
      ],
      hints: ['r is an address, so its fields are `r->x` and `r->y`.', "`if (c == 'R') r->x++;`", 'Four letters, four lines.'],
      slips: [
        { id: 'pointer', out: ['0 0\n', '0 0\n', '0 0\n'], say: 'It never moves. Do you change the robot in main, or a copy of it?' },
        { id: 'axes', out: ['1 2\n', '-3 -2\n', '0 0\n'], say: 'x and y are the other way round. x is right and left.' },
      ],
    },
    { t: 'check', ids: ['cst-pa-dot', 'cst-pa-const', 'cst-pa-local'] },
    {
      t: 'deeper',
      title: 'When to copy after all',
      blocks: [
        {
          t: 'md',
          md: `Small structs, up to about 16 bytes, are handed over in registers on most machines. For a Point, a copy is as fast as an address, and simpler: nobody else can change it.

You may also **return** a struct. \`Point add(Point a, Point b)\` reads well, and there is nothing to free. For large results, the compiler hands over a hidden address and nothing gets copied twice.

What you must not do is return the address of a struct that was made inside the function. It is gone when the function ends.

Read more: Kernighan and Ritchie, 6.2. King, 16.2 and 17.5. SEI CERT C, [DCL30-C](https://wiki.sei.cmu.edu/confluence/display/c/DCL30-C.+Declare+objects+with+appropriate+storage+durations). [Member access](https://en.cppreference.com/w/c/language/operator_member_access) on cppreference.`,
        },
      ],
    },
  ],
}

const bits: Page = {
  id: 'bits',
  title: 'Fields of a few bits',
  summary: 'As small as the data allows.',
  blocks: [
    { t: 'viz', algo: 'pl-c-str-bits' },
    { t: 'syntax', id: 'bits', title: 'A number behind the colon' },
    {
      t: 'lab',
      id: 'packed',
      title: 'Three numbers in one',
      ask: {
        q: 'Three bit-fields of an unsigned: 5, 4 and 7 bits. What is the size of the struct?',
        options: ['12', '4', '3'],
        miss: ['That would be three whole unsigned ints.', '', 'They do not each get a byte, and the size follows the unsigned.'],
        answer: 1,
        why: 'All 16 bits fit into one unsigned, and that has 4 bytes.',
      },
    },
    { t: 'breakit', id: 'lift', title: 'Which floor?', say: 'The lift stops on floor 9, so it should print 9.' },
    {
      t: 'make',
      id: 'pack',
      title: 'Pack it by hand',
      task: 'Read day, month and years since 2000. Print the one number that holds all three: 5 bits for the day, then 4 for the month, then the year.',
      tests: [
        { input: '1 1 0\n', output: '33\n' },
        { input: '15 8 27\n', output: '14095\n' },
        { input: '31 12 99\n', output: '51103\n' },
      ],
      hints: ['The day stays where it is.', 'The month moves up over the 5 bits of the day: `m << 5`.', 'The year moves up over both, by 9. Join them with `|`.'],
      slips: [
        { id: 'year-low', out: ['33\n', '879\n', '3583\n'], say: 'The year lies on top of the month. How many bits are taken by day and month together?' },
        { id: 'month-low', out: ['17\n', '13967\n', '50911\n'], say: 'The month lies on top of the day. A day goes up to 31, and that needs 5 bits.' },
      ],
    },
    { t: 'check', ids: ['cst-bi-need', 'cst-bi-addr', 'cst-bi-file'] },
    {
      t: 'deeper',
      title: 'Bit-fields or shifts?',
      blocks: [
        {
          t: 'md',
          md: `Bit-fields read well, but the standard leaves much open: whether they start at the lowest or the highest bit, and what a plain \`int\` field does with a minus. Always write \`unsigned\` or \`signed\`.

So use bit-fields inside your own program. For a file, a network or a device, where every bit has its fixed place, use shifts and \`&\`, as in the last exercise. The result is the same everywhere.

Read more: Kernighan and Ritchie, 6.9. King, 20.2. Seacord, *Effective C*, chapter 4. [Bit-fields](https://en.cppreference.com/w/c/language/bit_field) on cppreference.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [layout, array, copies, pass, bits]
