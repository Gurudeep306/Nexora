import type { Page } from '@/learn/types'

/* How structs lie in memory: padding, arrays of structs, copies, addresses, bit-fields. The C is in in/c.ts. */

const layout: Page = {
  id: 'layout',
  title: 'Bigger than its parts',
  summary: 'There are gaps between the fields.',
  blocks: [
    {
      t: 'start',
      title: 'Packing a shelf',
      scene: 'Large boxes may only stand on the marks of a shelf, one mark every four hands. After a small tin, the next large box leaves a gap.',
      before: 'You could add up the sizes: a `char`, an `int` and a `char` make 6 bytes.',
      trouble: 'The struct has 12. Your buffer of 6 bytes is too short, and in a file every record is cut in half.',
      idea: 'A struct keeps its fields **in your order**, each where its type may start. What is left between them is a gap.',
      like: [
        ['cup', 'A small tin', 'a `char`: 1 byte'],
        ['box', 'A large box, only on a mark', 'an `int`: 4 bytes, at a multiple of 4'],
        ['minus', 'The room in between', '**padding**'],
      ],
      terms: [
        ['Struct', 'Several values under one name. Each is a field.'],
        ['Alignment', 'At which multiples a type may start: 4 for an int here.'],
        ['Padding', 'Bytes that nobody uses.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-str-story-shelf', caption: 'The same things, twice. Then try 4 1 1.' },
    {
      t: 'reason',
      steps: [
        ['What do I expect the size to be?', 'The sum of the fields: 1 + 4 + 1 is 6.'],
        ['How does the machine fetch an int?', 'In one go, four bytes at once. It does that best when the int begins at 0, 4, 8 and so on.'],
        ['What if a char stands in front of the int?', 'Byte 0 is taken, and 1 is no good place to begin. So the int waits until byte 4.'],
        ['Who uses the bytes 1, 2 and 3?', 'Nobody. They belong to the struct, but to no field.'],
        ['Why can there be empty bytes at the end too?', 'In an array, a second struct follows at once. Its int has to begin well too.'],
        ['What are the rule and the gaps called?', 'The rule is **alignment**, the empty bytes are **padding**. Large fields first keeps them few.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-str-layout', caption: 'Now make a an int, b and c a char.' },
    { t: 'syntax', id: 'layout', title: 'Never add up the sizes yourself' },
    {
      t: 'recipe',
      title: 'How to find the size, and why',
      steps: [
        ['Go through the fields in order.', 'The compiler never changes your order.'],
        ['Before each, go up to a multiple of its alignment.', 'The processor reads it quickest there.'],
        ['At the end, go up to a multiple of the largest one.', 'In an array, the next struct must start well too.'],
        ['Large fields first, small ones last, saves room.', 'The small ones then share one gap.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The large one first',
      goal: 'The same fields, ordered int, char, char. How large is it now?',
      algo: 'pl-c-str-layout',
      input: { a: 'int', b: 'char', c: 'char' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A price in the middle',
          ask: 'A `char`, a `double` and a `char`, where a double begins at multiples of 8. What is sizeof?',
          work: [
            'The char takes byte 0, then 7 bytes stay empty.',
            'The double takes bytes 8 to 15.',
            'The last char takes byte 16, and 7 more fill up to a multiple of 8.',
          ],
          answer: '24 bytes for 10 bytes of data. With the double first it is 16.',
        },
        {
          title: 'A million of them',
          ask: 'You keep a million such records in memory. What does the better order save?',
          work: [
            '24 − 16 is 8 bytes for each.',
            '8 × 1000000.',
          ],
          answer: '8 million bytes, by moving one line.',
        },
        {
          title: 'All small',
          ask: 'What happens with three chars?',
          algo: 'pl-c-str-layout',
          input: { a: 'char', b: 'char', c: 'char' },
          answer: 'No gap at all: 3 bytes. A char may begin anywhere.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Millions of records', '8 bytes instead of 12 is a third less memory.'],
        ['Reading a file format', 'You must know where each byte lies.'],
        ['Talking to a device', 'Its manual says which bytes come where.'],
      ],
      avoid: [
        'A few structs: order the fields so that people understand them.',
      ],
    },
    { t: 'breakit', id: 'same', title: 'Are they the same?', say: 'Both are B 7, so it should print same.' },
    {
      t: 'recap',
      mistakes: [
        ['Adding up the fields instead of `sizeof`.', 'Too little memory, or the wrong place in a file.', 'Always `sizeof(struct Tag)`.'],
        ['Sending a struct to another machine as it is.', 'Its gaps may be different there.', 'Write it field by field.'],
      ],
      points: [
        'Your order stays, gaps come in between.',
        'The size is a multiple of the largest alignment.',
        'Large fields first makes it smaller.',
        'Never rely on what is in a gap.',
      ],
    },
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

The first C had no structs at all. In 1972 Ken Thompson tried to write the kernel of Unix in it, and gave up. In 1973 structs were there, and it worked.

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
    {
      t: 'start',
      title: 'Flats of one size',
      scene: 'In a long building all flats have the same rooms in the same places. One step takes you to the next door, not to the next room.',
      before: 'You could keep one array for the grades and another for the marks.',
      trouble: 'Sort one and forget the other, and everybody has the marks of someone else.',
      idea: 'An array of structs is one row of equal blocks. `p + 1` is the **next whole struct**, and `->` picks a field in it.',
      like: [
        ['house', 'One flat', 'one struct'],
        ['steps', 'To the next door', '`p++`'],
        ['key', 'Into the kitchen', '`p->marks`'],
      ],
      terms: [
        ['`p->x`', 'Follow p to a struct, and take its field x.'],
        ['Offset', 'How many bytes a field lies behind the start of its struct.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-str-story-piles', caption: 'Look what the check finds after the first sorting.' },
    {
      t: 'reason',
      steps: [
        ['What belongs together here?', 'A grade and the marks of the same student. They should never be parted.'],
        ['How do I keep them together?', 'Both go into one struct, and the class is an array of such structs.'],
        ['Where does student number 2 begin, then?', 'Every struct has the same size, so it is a multiplication: 2 times that size.'],
        ['Do I have to work that out myself?', 'No. A pointer knows the type it points to, and so it knows how large one step is.'],
        ['And how do I get to the marks inside?', 'Go to the struct first, then on by the distance of that field. That distance is always the same.'],
        ['How is it written?', '`p + 1` is **the next struct**, and `p->marks` is a **field through a pointer**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-str-walk' },
    { t: 'syntax', id: 'array', title: 'An array you can read' },
    {
      t: 'recipe',
      title: 'How to walk over them, and why',
      steps: [
        ['Start at the array itself: `p = s`.', 'Its name is the address of the first struct.'],
        ['Stop when `p` is `s + n`.', 'That is the place just behind the last one.'],
        ['In the body use `p->marks`.', 'p is an address, so it takes the arrow, not the dot.'],
        ['Move on with `p++`.', 'The compiler knows the size of the struct and jumps that far.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Only two, step by step',
      goal: 'Walk over C 64 and A 90.',
      algo: 'pl-c-str-walk',
      input: { s: 'C 64 A 90' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A cinema plan',
          ask: 'Each seat is a struct of 12 bytes, and `p` points to seat 0, at byte 1000. Where does `p + 5` point?',
          work: [
            'Five whole seats further on.',
            '5 × 12 = 60.',
            '1000 + 60.',
          ],
          answer: 'To byte 1060, the start of seat 5.',
        },
        {
          title: 'Star or arrow?',
          ask: '`*p.marks` does not compile. Why, and what is meant?',
          work: [
            'The dot binds more strongly than the star.',
            'So C looks for a field in p, but p is an address and has none.',
            'With brackets: `(*p).marks`.',
          ],
          answer: '`(*p).marks`, and `p->marks` is the short way to write just that.',
        },
        {
          title: 'One of them has nothing',
          ask: 'Does the walk stop at marks of 0?',
          algo: 'pl-c-str-walk',
          input: { s: 'A 100 B 0 C 50' },
          answer: 'No. The place where p stands ends the loop, not what lies there.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Tables', 'One struct is a row, one field a column.'],
        ['Games', 'All players, all bullets, each with place and speed.'],
        ['Lists of settings', 'Name and value side by side, ended by an empty one.'],
      ],
      avoid: [
        'You need only one field of millions: an array for that field alone is quicker.',
        'Rows come and go in the middle all the time: every one behind has to move.',
      ],
    },
    { t: 'breakit', id: 'jump', title: 'Three names', say: 'It should print asha, ravi and meena.' },
    {
      t: 'recap',
      mistakes: [
        ['Going on while `p <= s + n`.', 'It reads one struct behind the last.', '`p < s + n`.'],
        ['Writing `p.marks`.', 'The compiler refuses: p is a pointer.', '`p->marks`, or `(*p).marks`.'],
      ],
      points: [
        'Equal blocks in one row.',
        'p + 1 is the next struct.',
        'Arrow for an address, dot for the struct itself.',
        '`sizeof s / sizeof s[0]` counts them, where s is the array.',
      ],
    },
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
    {
      t: 'start',
      title: 'A copy of a letter',
      scene: 'You copy a letter. In it stands: “The photos are in the red folder.” Now there are two letters, and still only one red folder.',
      before: 'You could copy field by field, by hand.',
      trouble: 'Add a field next month, and every such copy forgets it.',
      idea: '`b = a` copies every field. If a field is an **address**, the address is copied, not what lies there.',
      like: [
        ['copy', 'The second letter', 'the struct `b`'],
        ['folder', 'The one red folder', 'the memory both point to'],
        ['pencil', 'Writing in the folder', 'a change that both see'],
      ],
      terms: [
        ['Shallow copy', 'Only the fields are copied.'],
        ['Deep copy', 'What they point to is copied as well.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-str-story-letter', caption: 'Two letters. How many folders?' },
    {
      t: 'reason',
      steps: [
        ['What does `=` do with an int?', 'It copies the value. After that, the two have nothing to do with each other.'],
        ['What does it do with a whole struct?', 'The same, for every field.'],
        ['What is the value of a field such as `char *name`?', 'An address, not letters. The letters lie somewhere else.'],
        ['So what is copied?', 'The address. Now two structs lead to the same letters.'],
        ['When does that hurt?', 'When one of them changes the letters, or gives their memory back. The other one sees it, or finds nothing.'],
        ['What are the two kinds of copy called?', 'Copying only the fields is a **shallow copy**. Copying what they lead to as well is a **deep copy**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-str-copy' },
    { t: 'syntax', id: 'copy', title: 'Fill it, copy it' },
    {
      t: 'recipe',
      title: 'How to copy it completely, and why',
      steps: [
        ['Copy the fields: `c = d;`.', 'Numbers and arrays inside are done with that.'],
        ['For each pointer that is owned, ask for new memory.', 'Else both share one block.'],
        ['Copy the contents over with `memcpy`.', 'The new block is empty or holds old data.'],
        ['Free both, each once.', 'Two owners, two blocks.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another person, step by step',
      goal: 'Copy `meena`, 31, and then change the copy.',
      algo: 'pl-c-str-copy',
      input: { name: 'meena', age: '31' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two dates',
          ask: 'A Date has three ints. After `b = a`, b.day is changed. Is a.day changed too?',
          work: [
            'An int lies in the struct itself.',
            'So b has three ints of its own.',
          ],
          answer: 'No. Without a pointer inside, `=` is a full copy.',
        },
        {
          title: 'Freed twice',
          ask: '`b = a`, and both have the same `name` from malloc. Then `free(a.name)` and `free(b.name)`. What goes wrong?',
          work: [
            'There are two addresses, but only one block.',
            'The first free gives it back.',
            'The second gives back what is no longer yours.',
          ],
          answer: 'A double free, often a crash. Decide who owns the name, or make a deep copy.',
        },
        {
          title: 'Asking for equality',
          ask: 'Can you write `if (a == b)` with two structs?',
          work: [
            'C has no `==` for structs.',
            'Comparing all bytes is no good either: the gaps may hold anything.',
          ],
          answer: 'No, it does not compile. Compare field by field.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Undo', 'Keep the old state as a copy before you change it.'],
        ['Points, colours, dates', 'Structs without pointers: `=` is all you need.'],
        ['Results', 'A function can return a small struct.'],
      ],
      avoid: [
        'You only want to read: hand over the address.',
        'An open file or a lock can’t be copied. Keep one, and point to it.',
      ],
    },
    { t: 'breakit', id: 'twin', title: 'Two bags', say: 'Only the second bag gets a pen. It should print book, then pen.' },
    {
      t: 'recap',
      mistakes: [
        ['Freeing both after `b = a`.', 'A double free: there was one block.', 'One owner, or a deep copy.'],
        ['Writing `a == b` for structs.', 'The compiler refuses.', 'Compare the fields in a small function.'],
      ],
      points: [
        '`=` copies all fields, also arrays inside.',
        'An address stays the same address.',
        'Say for each pointer who owns it.',
      ],
    },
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
    {
      t: 'start',
      title: 'The form, or a copy of it?',
      scene: 'An office needs your signature. If they send you a photocopy and you sign it, the form in the office stays unsigned.',
      before: 'You could hand over each field as a parameter of its own.',
      trouble: 'The list gets long, two of them are swapped by mistake, and the function still can’t change yours.',
      idea: 'C always hands over a **copy**. To let a function change your struct, hand over a copy of its **address**.',
      like: [
        ['copy', 'A photocopy', '`Box b`'],
        ['place', 'Where the real form lies', '`Box *b`'],
        ['eye', 'Look, but don’t write', '`const Box *b`'],
      ],
      terms: [
        ['By value', 'The function gets its own copy.'],
        ['By address', 'It gets to know where yours lies.'],
        ['const', 'A promise not to change it, checked by the compiler.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-str-story-form', caption: 'Then try 1: they send the address.' },
    {
      t: 'reason',
      steps: [
        ['What happens to an int that I hand to a function?', 'It is copied into the parameter. The function can change its copy as it likes.'],
        ['Is a struct treated in another way?', 'No. All of it is copied, however large it is.'],
        ['What if the function should change mine?', 'Then a copy is of no use. It has to know where mine lies.'],
        ['How do I tell it?', 'I hand over the address: `&p`. The address is copied too, but a copied address leads to the same place.'],
        ['What if the function should only look?', 'Then an address is still good, because it is small. But I want to be sure that nothing is changed.'],
        ['What are the three ways?', '`Box b` is **by value**, `Box *b` is **by address**, and `const Box *b` is by address, for looking only.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-str-pass' },
    { t: 'syntax', id: 'pass', title: 'Three ways to take a struct' },
    {
      t: 'recipe',
      title: 'How to choose, and why',
      steps: [
        ['Does it change the struct? Then `Box *b`.', 'A change to a copy is lost at the end.'],
        ['Does it only look? Then `const Box *b`.', 'No large copy, and the first line promises no change.'],
        ['Is it only two or three numbers? Then `Point p`.', 'A copy is as quick, and nobody can disturb it.'],
        ['Call with `&` for an address.', 'The `&` in the call warns the reader: this may change.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Other numbers, step by step',
      goal: 'Start with 10 and 1. Which of the two calls changes main’s struct?',
      algo: 'pl-c-str-pass',
      input: { x: '10', y: '1' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which one for these?',
          ask: 'You write `area`, which only reads a Box, and `grow`, which changes it. What do they take?',
          work: [
            'area changes nothing: `const Box *b`.',
            'grow has to reach yours: `Box *b`.',
          ],
          answer: 'A const pointer for looking, a plain one for changing. The reader sees at once who changes what.',
        },
        {
          title: 'A chess board',
          ask: 'A Board has 64 ints. `print(b)` is called for each of 100 moves. How many bytes are copied?',
          work: [
            'One board is 64 × 4 = 256 bytes.',
            '100 calls copy 25600 bytes.',
            'With `&b` it is 8 bytes a call.',
          ],
          answer: '25600, against 800 with the address.',
        },
        {
          title: 'From nought',
          ask: 'Is it any different when p starts at 0, 0?',
          algo: 'pl-c-str-pass',
          input: { x: '0', y: '0' },
          answer: 'No. The first function leaves p.x at 0, the second one makes it 10.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The library', '`mktime(&t)` puts your date in order, so it takes the address.'],
        ['Large data', 'A picture has millions of bytes. Its address has 8.'],
        ['More than one result', 'The function fills a struct that you bring.'],
      ],
      avoid: [
        'Don’t hand over an address only to save a copy of a few bytes. The copy is simpler.',
      ],
    },
    { t: 'breakit', id: 'birthday', title: 'Happy birthday', say: 'asha is 20 and has a birthday. It should print 21.' },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out `const` where you only look.', 'The reader fears a change, and a struct that is const can’t be handed over.', '`const Box *b`.'],
        ['Returning the address of a struct made in the function.', 'Rubbish or a crash: it is gone.', 'Return the struct itself.'],
      ],
      points: [
        'C copies whatever you pass.',
        'A star to change, const to look.',
        'Small structs may go by value.',
        'An address may be NULL. A copy never is.',
      ],
    },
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
    {
      t: 'start',
      title: 'Eight switches on one board',
      scene: 'One board at the door has eight switches. Nobody builds eight boards. Each switch is on or off, and that is all it needs.',
      before: 'You could take an `int` for each: 12 bytes for one date.',
      trouble: 'A device or a network packet has only so many bits, and each has its fixed place.',
      idea: 'A month needs only 4 bits, not 32. Give each field **as many bits as its largest number needs**, side by side.',
      like: [
        ['switch', 'One switch', 'one **bit**'],
        ['grid', 'The board', 'one `unsigned`'],
        ['tag', 'Which switches belong to the lamp?', 'the width: `month : 4`'],
      ],
      terms: [
        ['Bit-field', 'A field of a struct with a number of bits.'],
        ['Shift', '`x << 5` moves the bits of x five places up.'],
        ['Mask', '`x & 15` keeps only the lowest four bits.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-str-story-switches', caption: 'How many for the 7 days of a week?' },
    {
      t: 'reason',
      steps: [
        ['How many bits has an int, and how many does a month need?', 'An int has 32. A month has 12 values, and I need just enough bits to tell 12 things apart.'],
        ['How many things can some bits tell apart?', 'Each bit doubles it: 2, 4, 8, 16. So 4 bits are enough for 12.'],
        ['What happens to the other 28 bits?', 'They are always 0. For one date that is nothing, for a hundred million dates it is a lot.'],
        ['Can several small numbers live in one int?', 'Yes, if each keeps to its own bits: the day in the lowest five, the month in the next four.'],
        ['Who keeps them apart?', 'Either I do, by shifting and masking, or I give the widths and let the compiler do it.'],
        ['What is that called?', '`unsigned month : 4;` is a **bit-field**.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-str-bits' },
    { t: 'syntax', id: 'bits', title: 'A number behind the colon' },
    {
      t: 'recipe',
      title: 'How to pack values, and why',
      steps: [
        ['Find the largest number of each field.', '31 days, 12 months.'],
        ['Count its bits: n bits hold 0 to 2ⁿ − 1.', '4 bits reach 15, enough for 12.'],
        ['Write `unsigned name : bits;`.', 'With a sign, one bit is lost for the minus.'],
        ['For files and networks, use `<<`, `|` and `&` yourself.', 'Where bit-fields lie is up to the compiler.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another date, step by step',
      goal: 'Pack 26 January 2000 into 16 bits.',
      algo: 'pl-c-str-bits',
      input: { d: '26', m: '1', y: '0' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A playing card',
          ask: '4 suits and 13 values. How many bits does a card need?',
          work: [
            'Suits: 2 bits tell 4 apart.',
            'Values: 3 bits give 8, too few. 4 bits give 16.',
            '2 + 4.',
          ],
          answer: '6 bits. It fits into one byte, with two bits to spare.',
        },
        {
          title: 'One too many',
          ask: 'A bit-field has 3 bits, and you store 9 in it. What is kept?',
          work: [
            '3 bits go from 0 to 7.',
            '9 is 1001 in bits, and the lowest three are 001.',
          ],
          answer: '1. A constant such as 9 gives a warning, but a value from the input is cut without a word.',
        },
        {
          title: 'The largest date',
          ask: 'Which day, month and year fill the most bits?',
          algo: 'pl-c-str-bits',
          input: { d: '31', m: '12', y: '127' },
          answer: '31 and 127 fill theirs completely. The month could still go up to 15.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The internet', 'Each IPv4 packet begins with one byte: 4 bits version, 4 bits length.'],
        ['Rights of a file', '`chmod 755`: three bits each for the owner, the group and all others.'],
        ['Small devices', 'One bit switches one motor.'],
      ],
      avoid: [
        'A handful of values in memory: an `int` each is quicker and simpler.',
      ],
    },
    { t: 'breakit', id: 'lift', title: 'Which floor?', say: 'The lift stops on floor 9, so it should print 9.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `int month : 4;`.', 'One bit goes to the sign, so with gcc month 9 comes back as −7.', '`unsigned month : 4;`'],
        ['Writing `&d.month`.', 'The compiler refuses: an address leads to a byte, not to a bit.', 'Copy it into a variable.'],
      ],
      points: [
        'n bits hold 2ⁿ different values.',
        'Bit-fields inside the program, shifts for the outside.',
        '`|` puts together, `>>` and `&` take apart.',
        'Always write unsigned.',
      ],
    },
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
