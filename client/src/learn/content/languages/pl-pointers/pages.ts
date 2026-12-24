import type { Page } from '@/learn/types'

/* Pointers, for C and C++ readers. The programs are in in/c.ts and in/cpp.ts. */

const address: Page = {
  id: 'address',
  title: 'Addresses and *',
  summary: '& takes an address, * follows it.',
  blocks: [
    { t: 'viz', algo: 'pl-ptr-deref' },
    { t: 'syntax', id: 'address', title: 'The two signs' },
    {
      t: 'lab',
      id: 'two',
      title: 'Two pointers at work',
      ask: {
        q: 'a is 1, b is 2. p points to a, q to b. What are a and b at the end?',
        options: ['1 5', '2 5', '5 5'],
        miss: ['*p = *q wrote something into a.', '', 'a got the 2 before b became 5.'],
        answer: 1,
        why: '*p = *q copies the number, not the link. A later change of b does not reach a.',
      },
    },
    { t: 'breakit', id: 'copy', title: 'Copy b into a', say: 'a should be 2 at the end.' },
    { t: 'arrange', id: 'larger', title: 'Zero for the larger one', goal: 'Let p point to the larger number, and set that one to 0. It prints 3 0.' },
    {
      t: 'make',
      id: 'split',
      title: 'Two answers from one call',
      task: 'Write `split`: it turns minutes into hours and minutes, and stores both through its pointers.',
      tests: [
        { input: '135\n', output: '2 15\n' },
        { input: '60\n', output: '1 0\n' },
        { input: '59\n', output: '0 59\n' },
      ],
      hints: ['Hours: total / 60. The rest: total % 60.', 'The two pointers lead to the variables in main.', '`*hours = total / 60;` and the same with `*minutes`.'],
      slips: [
        { id: 'crossed', out: ['15 2\n', '0 1\n', '59 0\n'], say: 'Both numbers are right, and each is in the place of the other.' },
        { id: 'no-star', out: ['0 0\n', '0 0\n', '0 0\n'], say: 'main still has its zeros. Did you change the pointers, or what they point to?' },
      ],
    },
    { t: 'check', ids: ['ptr-adr-out', 'ptr-adr-which', 'ptr-adr-decl'] },
    {
      t: 'deeper',
      title: 'What an address looks like',
      blocks: [
        {
          t: 'md',
          md: `On today's machines an address has 8 bytes, whatever it leads to. So \`sizeof(char *)\` and \`sizeof(double *)\` are both 8. The type of a pointer says how many bytes to read there, and what they mean.

An address is different on every run: the system puts programs at random places, to make attacks harder.`,
        },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'To see one, write `printf("%p\\n", (void *)p);`. Never build a program on its value.\n\nRead more: Kernighan and Ritchie, *The C Programming Language*, 5.1 and 5.2. King, *C Programming: A Modern Approach*, chapter 11. [Pointer declaration](https://en.cppreference.com/w/c/language/pointer) on cppreference.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'To see one, write `std::cout << p;`. A `char*` prints as text instead, so cast it to `const void*` first.\n\nRead more: Stroustrup, *A Tour of C++*, 1.7. Lippman, Lajoie and Moo, *C++ Primer*, 2.3. [Pointer declaration](https://en.cppreference.com/w/cpp/language/pointer) on cppreference.' }] },
      ],
    },
  ],
}

const arithmetic: Page = {
  id: 'arithmetic',
  title: 'Pointers and arrays',
  summary: 'p + 1 is the next item, not the next byte.',
  blocks: [
    { t: 'viz', algo: 'pl-ptr-arith' },
    { t: 'syntax', id: 'arithmetic', title: 'Start, end, and between' },
    {
      t: 'lab',
      id: 'between',
      title: 'Pointer minus pointer',
      ask: {
        q: 'a holds 10 20 30 40 50. p points to the 20, q to the 50. What is q - p?',
        options: ['3', '12', '30'],
        miss: ['', 'That is the distance in bytes. Pointers count items.', 'That is 50 − 20. The question is about the places.'],
        answer: 0,
        why: 'From place 1 to place 4 there are 3 items.',
      },
    },
    { t: 'breakit', id: 'first-three', title: 'Only the first three', say: 'The sum of the first three numbers should be 60.' },
    { t: 'arrange', id: 'turn', title: 'Turn it round', goal: 'One pointer at each end. Swap, and move both towards the middle. It prints 4 3 2 1.' },
    {
      t: 'make',
      id: 'largest',
      title: 'Not the value: the place',
      task: 'Write `largest`: it hands back a pointer to the largest number. main prints the number and its place.',
      tests: [
        { input: '3 9 4\n', output: '9 at 1\n' },
        { input: '5\n', output: '5 at 0\n' },
        { input: '-4 -1 -7 -2\n', output: '-1 at 1\n' },
      ],
      hints: ['Keep the best so far as a pointer: `int *best = a;`', 'Walk with p from a to a + n.', '`if (*p > *best) best = p;` and at the end, hand back best.'],
      slips: [
        { id: 'smallest', out: ['3 at 0\n', '5 at 0\n', '-7 at 2\n'], say: 'That is the smallest one.' },
        { id: 'writes', out: ['9 at 0\n', '5 at 0\n', '-1 at 0\n'], say: 'The right number, always at place 0. You copied the number to best, where the pointer should move.' },
      ],
    },
    { t: 'check', ids: ['ptr-ari-addr', 'ptr-ari-same', 'ptr-ari-out'] },
    {
      t: 'deeper',
      title: 'How far may p go?',
      blocks: [
        {
          t: 'md',
          md: `From the first item to one place past the last. That last place may be held and compared, but never read. Anything further is undefined, even if you only work out the address. And only pointers into the same array may be subtracted, or compared with \`<\`.

An array is not a pointer. \`sizeof a\` gives all its bytes, and \`a = p\` does not compile. But in most places its name turns into the address of the first item, and in a parameter list \`int a[]\` is simply \`int *a\`.`,
        },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'Read more: Kernighan and Ritchie, 5.3 and 5.4. King, chapter 12. SEI CERT C, [ARR30-C](https://wiki.sei.cmu.edu/confluence/display/c/ARR30-C.+Do+not+form+or+use+out-of-bounds+pointers+or+array+subscripts).' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'The iterators of the library are made in this picture: `v.begin()` and `v.end()` are a start and one past the end, and `for (int x : v)` walks between them.\n\nRead more: Stroustrup, *A Tour of C++*, 1.7. Lippman, Lajoie and Moo, *C++ Primer*, 3.5. [Pointer arithmetic](https://en.cppreference.com/w/cpp/language/operator_arithmetic) on cppreference.' }] },
      ],
    },
  ],
}

const nowhere: Page = {
  id: 'null',
  title: 'Null and dangling pointers',
  summary: 'Nowhere, or somewhere that is gone.',
  blocks: [
    { t: 'viz', algo: 'pl-ptr-null', caption: 'Now look for 25.' },
    { t: 'syntax', id: 'null', title: 'Ask before you follow' },
    {
      t: 'lab',
      id: 'dot',
      title: 'Found, and not found',
      ask: {
        q: 'strchr looks for a letter in a text. There is no x in photo.jpg. What comes back?',
        options: ['a null pointer', '-1', 'the end of the text'],
        miss: ['', 'It hands back a pointer, not a place.', 'That would look like a hit.'],
        answer: 0,
        why: 'It is the usual way in C to say "nothing" where an address is expected.',
      },
    },
    { t: 'breakit', id: 'seven', title: 'A seven from a function', say: 'It should print 7.' },
    { t: 'arrange', id: 'every', title: 'Every a', goal: 'Print the text from each a on: anana, ana, a. Stop when there is none.' },
    {
      t: 'make',
      id: 'negative',
      title: 'The first below zero',
      task: 'Write `first_negative`: a pointer to the first number below 0, or a null pointer if there is none.',
      tests: [
        { input: '3 5 -4 -1\n', output: '-4 at 2\n' },
        { input: '1 2\n', output: 'none\n' },
        { input: '-9\n', output: '-9 at 0\n' },
      ],
      hints: ['Walk with p from a to a + n.', 'As soon as `*p < 0`, hand back p.', 'Only after the loop do you know that there is none.'],
      slips: [
        { id: 'last', out: ['-1 at 3\n', 'none\n', '-9 at 0\n'], say: 'Below zero, but not the first one. What do you do once you have found one?' },
        { id: 'gives-up', out: ['none\n', 'none\n', '-9 at 0\n'], say: 'You give up after the first number. When do you know that there is none?' },
      ],
    },
    { t: 'check', ids: ['ptr-nul-check', 'ptr-nul-dangle', 'ptr-nul-free'] },
    {
      t: 'deeper',
      title: 'The worse of the two',
      blocks: [
        {
          t: 'md',
          md: `A null pointer that is followed crashes at once, and a debugger shows the line. That is the friendly case.

A **dangling** pointer is not null. It still holds the address of something that is gone: a local of a function that has ended, or a block that was freed. No if can see that. Reading through it may even work for a while, until something else is put there.`,
        },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'So do not hand out addresses of locals. After `free(p)`, write `p = NULL;`: a slip through p then crashes at once. C23 also has `nullptr`.\n\nRead more: Kernighan and Ritchie, 5.4. King, 17.1 and 17.4. SEI CERT C, [EXP34-C](https://wiki.sei.cmu.edu/confluence/display/c/EXP34-C.+Do+not+dereference+null+pointers) and [DCL30-C](https://wiki.sei.cmu.edu/confluence/display/c/DCL30-C.+Declare+objects+with+appropriate+storage+durations).' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'A vector that grows moves its items, and an old `&v[0]` dangles. A reference can dangle too.\n\nWrite `nullptr`, not `NULL` or `0`: those are numbers, and may pick the wrong overload. If there may be no answer, `std::optional` says so in the type.\n\nRead more: Meyers, *Effective Modern C++*, item 8. Stroustrup, *A Tour of C++*, 1.7. The [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines), ES.47 and ES.65.' }] },
      ],
    },
  ],
}

const structs: Page = {
  id: 'structs',
  title: 'Pointers to structs',
  summary: 'p->x: follow p, then take the field x.',
  blocks: [
    { t: 'viz', algo: 'pl-ptr-arrow' },
    { t: 'syntax', id: 'structs', title: 'The arrow' },
    {
      t: 'lab',
      id: 'both',
      title: 'Through p, and in a copy',
      ask: {
        q: 'a is (1, 2), p points to it, b is a copy. p->x = 10, b.y = 20. What is a?',
        options: ['(1, 2)', '(10, 2)', '(10, 20)'],
        miss: ['p leads to a itself, not to a copy.', '', 'The 20 went into b, which is separate.'],
        answer: 1,
        why: 'p->x is the x of a. b = *p has copied the whole struct before.',
      },
    },
    { t: 'breakit', id: 'dot', title: 'Move it by ten', say: 'It should print 11.' },
    { t: 'arrange', id: 'chain', title: 'Two steps away', goal: 'Asha knows Ravi, and Ravi knows Meena. Reach Meena from Asha, make her 31, and print it.' },
    {
      t: 'make',
      id: 'later',
      title: 'What time is it then?',
      task: 'Write `add_minutes`: it moves the Time behind t on by some minutes. After 23:59 comes 00:00.',
      tests: [
        { input: '22 50 15\n', output: '23:05\n' },
        { input: '23 50 20\n', output: '00:10\n' },
        { input: '9 0 0\n', output: '09:00\n' },
      ],
      hints: ['All of it in minutes: `t->h * 60 + t->m + add`.', 'The new minute is that % 60.', 'The new hour is that / 60 % 24.'],
      slips: [
        { id: 'no-carry', out: ['22:05\n', '23:10\n', '09:00\n'], say: 'The minutes start again at 0, but the hour does not move on.' },
        { id: 'day', out: ['23:05\n', '24:10\n', '09:00\n'], say: 'There is no 24:10. What comes after hour 23?' },
      ],
    },
    { t: 'check', ids: ['ptr-str-arrow', 'ptr-str-out', 'ptr-str-why'] },
    {
      t: 'deeper',
      title: 'Why the arrow exists',
      blocks: [
        {
          t: 'md',
          md: `The dot binds more tightly than the star. So \`*p.x\` means \`*(p.x)\`, and you would have to write \`(*p).x\` each time. The arrow is a short way to say exactly that.

In Java, Python and JavaScript every variable for an object holds an address already. Their \`person.boss.name\` is the \`person->boss->name\` of C, and their null and None are the null pointer.`,
        },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'A big struct is handed to a function as `const struct Big *b`: 8 bytes instead of a full copy, and a promise not to change it.\n\nRead more: Kernighan and Ritchie, 6.4 and 6.5. King, 17.5. [Records that point to records](/courses/languages/pl-c-linked) goes on from here.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'For a parameter that is never null, C++ prefers a reference: `void add_minutes(Time& t, int add)`, or `const Big& b` to read only. A pointer then says "there may be none".\n\nRead more: Stroustrup, *A Tour of C++*, 2.2. The [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines), F.60.' }] },
      ],
    },
  ],
}

const constant: Page = {
  id: 'const',
  title: 'const, and pointers to pointers',
  summary: 'Who may change what.',
  blocks: [
    { t: 'viz', algo: 'pl-ptr-twice' },
    { t: 'syntax', id: 'const', title: 'Read it from right to left' },
    {
      t: 'lab',
      id: 'look',
      title: 'Which of the two is fixed?',
      ask: {
        q: 'look is a pointer to const int, and points to x. Is look = &y allowed?',
        options: ['yes', 'no'],
        miss: ['', 'const stands before int: it protects the number, not look.'],
        answer: 0,
        why: 'look may move. Only *look = 5 would be refused.',
      },
    },
    { t: 'breakit', id: 'skip', title: 'Cut off the spaces', say: 'skip should move s to the first letter. It should print [chai].' },
    { t: 'arrange', id: 'swap', title: 'Swap two texts', goal: 'Swap the two pointers, not the letters. It prints tea chai.' },
    {
      t: 'make',
      id: 'take',
      title: 'Read one number, move on',
      task: 'main adds up a text like 12+7+30. Write `take`: it reads the number at the front, and moves s behind it.',
      tests: [
        { input: '12+7+30\n', output: '49\n' },
        { input: '5\n', output: '5\n' },
        { input: '1+2+3+4\n', output: '10\n' },
      ],
      hints: ['`**s` is the letter where the s of main points now.', 'While it is a digit: `n = n * 10 + (**s - \'0\');`', 'Then on to the next letter: `(*s)++;`'],
      slips: [
        { id: 'stands', out: ['1200\n', '500\n', '100\n'], say: 'main got the first number a hundred times. Its s never moved.' },
        { id: 'digits', out: ['13\n', '5\n', '10\n'], say: 'From 12 you made 3. One more digit makes the number so far ten times larger.' },
      ],
    },
    { t: 'check', ids: ['ptr-con-which', 'ptr-con-pp', 'ptr-con-match'] },
    {
      t: 'deeper',
      title: 'Where you meet them',
      blocks: [
        {
          t: 'md',
          md: `\`char **argv\` in main is a pointer to the first of several texts, one per word of the command line.

Put \`const\` wherever a function only reads. It costs nothing, the compiler watches over it, and the reader of the first line knows what will not happen.`,
        },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: '`strtol(s, &end, 10)` is this page in the library: it reads a number and sets your pointer behind it. It also tells you when there was no number.\n\nRead more: Kernighan and Ritchie, 5.6 and 5.10. King, 17.6. Seacord, *Effective C*, chapter 2. [strtol](https://en.cppreference.com/w/c/string/byte/strtol) on cppreference.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'With `int*& p` a function can change your pointer without a second star. A reference is a second name for a thing: made once, never null, never moved to another.\n\nRead more: Meyers, *Effective C++*, item 3. Stroustrup, *A Tour of C++*, 1.6 and 1.7. [Reference declaration](https://en.cppreference.com/w/cpp/language/reference) on cppreference.' }] },
      ],
    },
  ],
}

export const pages: Page[] = [address, arithmetic, nowhere, structs, constant]
