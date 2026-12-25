import type { Page } from '@/learn/types'

/* Pointers, for C and C++ readers. The programs are in in/c.ts and in/cpp.ts. */

const address: Page = {
  id: 'address',
  title: 'Addresses and *',
  summary: '& takes an address, * follows it.',
  blocks: [
    {
      t: 'start',
      title: 'Give the address, not the house',
      scene: 'A painter is to paint your house. You don’t carry the house to the shop. You write its address on a slip, and the painter goes there.',
      before: 'A function gets copies of what you hand over. It can give back only one result.',
      trouble: 'It can’t swap two of your numbers, or fill your array of a million items without a copy.',
      idea: 'A pointer holds **the address of a variable**. `*p` means: go there, and read or change what you find.',
      like: [
        ['house', 'The house', 'the variable `x`'],
        ['note', 'The slip with its address', '`p = &x`'],
        ['steps', 'Going there', '`*p`'],
      ],
      but: { any: 'A wrong slip leads to a wrong house, and you notice. A wrong pointer may go unnoticed.' },
      terms: [
        ['Memory', 'A long row of bytes, each with a number.'],
        ['Address', 'The number of the byte where something begins.'],
        ['Pointer', 'A variable that holds an address.'],
      ],
    },
    { t: 'viz', algo: 'pl-ptr-story-painter', caption: 'Then write the same number on both slips.' },
    {
      t: 'reason',
      steps: [
        ['What do I want?', 'Another function should change a variable of mine.'],
        ['What does a function get when I hand over x?', 'A copy of its value. It can paint its copy, and mine stays as it was.'],
        ['What could I hand over instead?', 'Something that says where mine is. The function goes there itself.'],
        ['Does a variable have a “where”?', 'Yes. It lies in memory, and every byte there has a number.'],
        ['How do I get that number, and how do I use it?', '`&x` gives it. `*p` goes to the place whose number is in p.'],
        ['What is a variable that keeps such a number?', 'A **pointer**. It is small, and copying it does no harm: every copy leads to the same place.'],
      ],
    },
    { t: 'viz', algo: 'pl-ptr-deref' },
    { t: 'syntax', id: 'address', title: 'The two signs' },
    {
      t: 'recipe',
      title: 'How to let a function change your variable',
      steps: [
        [{ any: 'Write the parameter with a star: `int *p`.', cpp: 'Write the parameter with a star: `int* p`.' }, 'It takes an address, not a number.'],
        ['Call it with `&x`.', 'The `&` takes the address of your variable.'],
        ['In the function, write `*p = 20`.', 'The star follows the address, so your x changes.'],
        ['Without the star, only the slip changes: `p = &y`.', 'Then p leads somewhere else, and x stays as it was.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Other numbers, step by step',
      goal: 'x is 1 and y is 2. Which one changes at each line?',
      algo: 'pl-ptr-deref',
      input: { x: '1', y: '2' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A score in a game',
          ask: '`void win(int *score) { *score += 10; }`. How do you call it for `int ravi = 5;`?',
          work: [
            'win wants an address, not a number.',
            '`&ravi` is the address of ravi.',
            '`*score` is then ravi itself: 5 + 10.',
          ],
          answer: '`win(&ravi);`, and ravi is 15.',
        },
        {
          title: 'Two at one door',
          ask: '`p = &x; q = p; *q = 9;`. What is `*p`?',
          work: [
            'q = p copies the address.',
            'So both lead to x.',
            '*q = 9 makes x 9.',
          ],
          answer: '9. p did not change, but the place it leads to did.',
        },
        {
          title: 'Below zero',
          ask: 'Does it matter what number stands in the variable?',
          algo: 'pl-ptr-deref',
          input: { x: '-7', y: '0' },
          answer: 'No. The pointer holds the place, whatever lies there.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Results through parameters', { any: '`scanf("%d", &x)` needs to know where to put the number.', cpp: 'The C library does it: `std::frexp(x, &e)` stores a second result in e.' }],
        ['Large data', 'An address has 8 bytes, whatever it leads to.'],
        ['Lists and trees', 'One item holds the address of the next.'],
      ],
      avoid: [
        'One small value goes in, one comes out: pass it and return it.',
        { any: 'Sharing without need: with two ways to one variable, changes are harder to follow.', cpp: 'A parameter that is never null: C++ has references, `int& x`.' },
      ],
    },
    { t: 'breakit', id: 'copy', title: 'Copy b into a', say: 'a should be 2 at the end.' },
    {
      t: 'recap',
      mistakes: [
        ['Reading `*p` before p was set.', 'A crash, or a strange number: it leads anywhere.', { any: 'Set it at once: `int *p = &x;`.', cpp: 'Set it at once: `int* p = &x;`.' }],
        [{ any: 'Writing `int *p, q;` for two pointers.', cpp: 'Writing `int* p, q;` for two pointers.' }, 'q is a plain int.', 'One variable in each line.'],
      ],
      points: [
        '`&x`: where is x?',
        '`*p`: what is there?',
        '`p = …` changes the slip, `*p = …` the house.',
        'The type says what lies at the address.',
      ],
    },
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
    {
      t: 'start',
      title: 'Along the street',
      scene: 'All houses in the street are 10 metres wide. “Two houses further” means 20 metres, and you don’t have to measure.',
      before: 'You could count bytes: an int has 4, so item 2 starts 8 bytes on.',
      trouble: 'For a `double` it is 16. Change the type, and every such number in the program is wrong.',
      idea: '`p + 1` is the address of **the next item**. The compiler multiplies by the size for you.',
      like: [
        ['house', 'A house', 'an item of the array'],
        ['steps', 'One house further', '`p++`'],
        ['flag', 'The place behind the last house', '`a + n`, where you stop'],
      ],
      terms: [
        ['One past the end', 'The address behind the last item. You may hold it, not follow it.'],
      ],
    },
    { t: 'viz', algo: 'pl-ptr-story-streets', caption: 'The same words, and another number of metres.' },
    {
      t: 'reason',
      steps: [
        ['What do I know about an array?', 'Its items lie side by side, and all have the same size.'],
        ['If I am at one item, where is the next?', 'As many bytes further as one item has: 4 for an int here, 8 for a double.'],
        ['Do I have to add those bytes myself?', 'I could. But then the number 4 stands in my program, and it is wrong for the next type.'],
        ['Who knows the size?', 'The compiler. A pointer has a type, so it knows what lies there.'],
        ['Where do I stop, then?', 'Just behind the last item. That address may be compared with, but nobody may look there.'],
        ['What is counting in items called?', '**Pointer arithmetic**: `p + 1` is the next item, and `q - p` says how many lie between.'],
      ],
    },
    { t: 'viz', algo: 'pl-ptr-arith' },
    { t: 'syntax', id: 'arithmetic', title: 'Start, end, and between' },
    {
      t: 'recipe',
      title: 'How to walk over an array, and why',
      steps: [
        ['Start at `p = a`.', 'The name of an array turns into the address of its first item.'],
        ['Stop when `p == a + n`.', 'That place is behind the last item.'],
        ['Use `*p` in the body.', 'p is an address. The star gives the item.'],
        ['Subtract for the place: `p - a`.', 'It counts items, not bytes.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three items, step by step',
      goal: 'Walk over 7, 8 and 9, and look at the addresses.',
      algo: 'pl-ptr-arith',
      input: { a: '7 8 9' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How far is it?',
          ask: '`double d[10];` begins at byte 3000. At which byte is `d + 3`, if a double has 8 bytes?',
          work: [
            'Three items further.',
            '3 × 8 = 24.',
            '3000 + 24.',
          ],
          answer: 'At 3024. You write 3, and the compiler makes 24 of it.',
        },
        {
          title: 'Two ways to write it',
          ask: 'Is `*(a + 2)` something else than `a[2]`?',
          work: [
            'a stands for the address of the first item.',
            'a + 2 is the address of item 2.',
            'The star takes what is there.',
          ],
          answer: 'No, it is the same. The brackets are only a shorter way to say it.',
        },
        {
          title: 'A short walk',
          ask: 'How often does p move for two items?',
          algo: 'pl-ptr-arith',
          input: { a: '5 5' },
          answer: 'Twice. After the second time it stands behind the last one, and the loop ends.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Texts', { any: 'Functions such as `strlen` walk with a pointer to the end mark.', cpp: 'A `const char*` walks to the end mark.' }],
        ['Part of an array', { any: '`sum(a + 2, 3)` hands over three items from the middle, without a copy.' }],
        [{ any: 'Buffers', cpp: 'Iterators' }, { any: 'Start and end say what is in use.', cpp: '`begin()` and `end()` are this idea, for every container.' }],
      ],
      avoid: [
        'You need the number of the item: `a[i]` says it more clearly.',
      ],
    },
    { t: 'breakit', id: 'first-three', title: 'Only the first three', say: 'The sum of the first three numbers should be 60.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `p + 4` for the next int.', 'You are four items on.', '`p + 1`: the size is already in it.'],
        ['Asking `sizeof` for the size of an array parameter.', 'It gives 8, the size of a pointer.', 'Hand over n as well.'],
      ],
      points: [
        '`a[i]` and `*(a + i)` are the same.',
        'From the first to one past the last.',
        'Pointers into one array may be compared and subtracted.',
        'Nobody checks the end for you.',
      ],
    },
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
    {
      t: 'start',
      title: 'No such house',
      scene: 'You ask for a friend’s address. There are two bad answers: an empty slip, or the address of a house that was pulled down last year.',
      before: 'Without a sign for “nothing”, a search that fails could hand back any address.',
      trouble: 'The caller follows it, and changes a number that has nothing to do with it.',
      idea: 'An empty slip is **null**: you can see it, and ask. An old address looks fine and leads to **something that is gone**.',
      like: [
        ['note', 'An empty slip', { any: '`NULL`', cpp: '`nullptr`' }],
        ['question', 'Looking before you go', { any: '`if (p != NULL)`', cpp: '`if (p != nullptr)`' }],
        ['house', 'The house that is gone', 'a **dangling** pointer'],
      ],
      terms: [
        ['Null pointer', 'It leads nowhere, and says so.'],
        ['Dangling pointer', 'It leads to something that no longer exists.'],
        ['Lifetime', 'From when a variable is made until it is gone.'],
      ],
    },
    { t: 'viz', algo: 'pl-ptr-story-friend', caption: 'Then try 1. Which of the two bad slips is worse?' },
    {
      t: 'reason',
      steps: [
        ['What does a search hand back when it succeeds?', 'The address of what it found.'],
        ['And when it finds nothing?', 'It still has to hand back something. Any real address would be a lie.'],
        ['What is needed, then?', 'One value that is never the address of anything, and that both sides know.'],
        ['What does the caller have to do with it?', 'Compare with it before following. That takes one `if`.'],
        ['Does the same `if` help with an address that was right once?', 'No. When the variable is gone, the address stays as it is. Nothing about it looks wrong.'],
        ['What are the two called?', { any: '`NULL` is the **null pointer**: you can see it. An old address is a **dangling pointer**: you can’t, so don’t keep one.', cpp: '`nullptr` is the **null pointer**: you can see it. An old address is a **dangling pointer**: you can’t, so don’t keep one.' }],
      ],
    },
    { t: 'viz', algo: 'pl-ptr-null', caption: 'Now look for 25.' },
    { t: 'syntax', id: 'null', title: 'Ask before you follow' },
    {
      t: 'recipe',
      title: 'How to stay safe, and why',
      steps: [
        [{ any: 'No address yet? Set the pointer to `NULL`.', cpp: 'No address yet? Set the pointer to `nullptr`.' }, 'An unset pointer leads anywhere, and no test can see that.'],
        ['Ask before you follow one that may be null.', 'Following it is a crash.'],
        ['Never return the address of a local variable.', 'It is gone when the function ends.'],
        [{ any: 'After `free(p)`, set `p = NULL`.', cpp: 'After `delete p`, set `p = nullptr`.' }, 'A mistake then crashes at once, and you find it.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'A number that is not there',
      goal: 'Look for 9 in 5, 6 and 7. What comes back, and what does the caller do?',
      algo: 'pl-ptr-null',
      input: { a: '5 6 7', want: '9' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A file ending',
          ask: "`strrchr(name, '.')` finds the last dot. The name is `notes`. What must you do before you print what follows?",
          work: [
            'There is no dot in notes.',
            'So a null pointer comes back.',
            'One place further than nowhere is nonsense.',
          ],
          answer: 'Ask first. If it is null, the file has no ending, and there is nothing to print.',
        },
        {
          title: 'The address of a local variable',
          ask: '`int *f(void) { int x = 5; return &x; }`. What is wrong with it?',
          work: [
            'x lives only while f runs.',
            'After that, its place is used for other things.',
          ],
          answer: 'The caller gets a dangling pointer. The compiler warns. Return the number, or let the caller bring the place.',
        },
        {
          title: 'The very first one',
          ask: 'How many looks does the search take when the first number is the right one?',
          algo: 'pl-ptr-null',
          input: { want: '10' },
          answer: 'One. What comes back is the address of the array itself, and that is not null.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['“Not found”', { any: '`strchr`, `bsearch` and `getenv` return NULL.', cpp: '`std::strchr` and `std::getenv` return a null pointer.' }],
        ['The end of a list', 'The last node leads nowhere.'],
        ['“Nothing chosen yet”', 'No file open, no player selected.'],
      ],
      avoid: [
        'There is always a value: then a null would only be one more case to check.',
        'Tony Hoare, who invented null in 1965, called it his billion-dollar mistake.',
      ],
    },
    { t: 'breakit', id: 'seven', title: 'A seven from a function', say: 'It should print 7.' },
    {
      t: 'recap',
      mistakes: [
        [{ any: 'Writing `if (*p != NULL)`.', cpp: 'Writing `if (*p != nullptr)`.' }, 'It follows p first. Too late.', 'Ask about p, not about `*p`.'],
        ['Trusting an address because it is not null.', 'It works in the test and fails later.', 'Know who owns the thing, and how long it lives.'],
      ],
      points: [
        'Null: nowhere, and you can see it.',
        'Dangling: gone, and you can’t.',
        'Ask first, then follow.',
        'Locals end with their function.',
      ],
    },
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
    {
      t: 'start',
      title: '“Ask my boss”',
      scene: 'Ravi can’t answer your question. “Ask my boss,” he says. You go to the boss, and may hear the same again, until you reach the top.',
      before: 'A person could hold a whole copy of their boss, with name and age.',
      trouble: 'Meena has a birthday, and only one of the copies gets older.',
      idea: 'A pointer to a struct leads to the whole of it. `p->boss` means: **go there, and take that field**.',
      like: [
        ['person', 'A person', 'a **struct**'],
        ['steps', 'Going to them', 'the arrow `->`'],
        ['id', '“My boss is Meena”', 'a field that is a pointer'],
      ],
      terms: [
        ['Struct', 'Several values under one name, each in a field.'],
        ['Arrow', '`p->x` is a short way to write `(*p).x`.'],
      ],
    },
    { t: 'viz', algo: 'pl-ptr-story-boss', caption: 'Then start with 3: Om, who has no boss.' },
    {
      t: 'reason',
      steps: [
        ['Can a person hold their boss?', 'Not as a copy. Then there would be two of the boss, and only one gets older.'],
        ['What does a person need to know about their boss?', 'Only where to find them.'],
        ['What is “where to find them” in C?', 'An address. So the field is a pointer to a struct of the same kind.'],
        ['How do I get from p to a field?', 'First go there: `*p` is the struct. Then take the field: `(*p).boss`.'],
        ['Is there a shorter way for that?', 'Yes, since it is needed all the time: `p->boss`.'],
        ['And how do I go up the whole chain?', '`p = p->boss`, as long as the boss is not null. This is **following pointers through structs**.'],
      ],
    },
    { t: 'viz', algo: 'pl-ptr-arrow' },
    { t: 'syntax', id: 'structs', title: 'The arrow' },
    {
      t: 'recipe',
      title: 'How to work with one, and why',
      steps: [
        ['Take the address: `p = &a`.', 'Now p leads to a, and nothing was copied.'],
        ['Use `p->x` to read or change a field.', 'You change a itself.'],
        ['Use the dot when you have the struct itself: `a.x`.', 'There is nothing to follow.'],
        ['For a chain, ask for null at each step.', 'The person at the top has no boss.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'From another start',
      goal: 'Now begin with meena. How often does the loop go round?',
      algo: 'pl-ptr-arrow',
      input: { who: 'meena' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'One birthday',
          ask: 'Asha and Ravi both have Meena as their boss. `asha.boss->age++;` runs. What does `ravi.boss->age` show?',
          work: [
            'Both fields hold the same address.',
            'There is one Meena, and she is a year older now.',
          ],
          answer: 'The new age. Nothing had to be told to Ravi.',
        },
        {
          title: 'The boss of the boss',
          ask: 'Ravi’s boss is Meena, and Meena has none. What does `ravi.boss->boss->name` do?',
          work: [
            '`ravi.boss` is Meena.',
            'Her `boss` is null.',
            'The next arrow follows null.',
          ],
          answer: 'Usually a crash. Each arrow needs its own question.',
        },
        {
          title: 'Dot or arrow?',
          ask: '`Person a; Person *p = &a;`. How do you write the age, with a and with p?',
          work: [
            'a is a struct: `a.age`.',
            'p is an address: `p->age`.',
            'Both are the same int.',
          ],
          answer: 'A dot after a struct, an arrow after a pointer.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Lists and trees', 'Each node leads to others of its kind.'],
        ['Changing the caller’s struct', { any: '`mktime(&t)` puts your date in order.', cpp: '`std::mktime(&t)` puts your date in order.' }],
        ['One thing, many who know it', 'Two orders of the same customer.'],
      ],
      avoid: [
        { any: 'A small struct that nobody changes: hand over the struct.', cpp: 'A parameter that is never null: use a reference.' },
      ],
    },
    { t: 'breakit', id: 'dot', title: 'Move it by ten', say: 'It should print 11.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `*p.x`.', 'The compiler refuses: the dot goes first.', '`p->x`.'],
        ['Following a chain without asking.', 'A crash at the end of it.', { any: '`if (p->boss != NULL)` first.', cpp: '`if (p->boss != nullptr)` first.' }],
      ],
      points: [
        'Arrow for an address, dot for the struct.',
        { any: '`struct Point b = *p` copies it, `q = p` does not.', cpp: '`Point b = *p` copies it, `q = p` does not.' },
        'A field can lead to another struct.',
      ],
    },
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
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'A big struct is handed to a function as `const struct Big *b`: 8 bytes instead of a full copy, and a promise not to change it.\n\nRead more: Kernighan and Ritchie, 6.4 and 6.5. King, 17.5. [Records that point to records](/learn/languages/pl-c-linked) goes on from here.' }] },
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
    {
      t: 'start',
      title: 'Look, but don’t touch',
      scene: 'In a museum you may walk from picture to picture. You may not paint on them. The guard may paint a label, but has to stay at one place.',
      before: 'You could write “does not change your text” into a comment.',
      trouble: 'Nobody checks a comment. A year later somebody adds one line, and it does.',
      idea: 'There are two things to protect: **what p leads to**, and **p itself**. `const` before the star guards the first, behind it the second.',
      like: [
        ['eye', 'A visitor: walks, never paints', { any: '`const int *p`', cpp: '`const int* p`' }],
        ['pin', 'The guard: paints, never walks', { any: '`int *const p`', cpp: '`int* const p`' }],
        ['map', 'A note saying where the visitor stands', { any: '`int **pp`', cpp: '`int** pp`' }],
      ],
      terms: [
        ['const', 'May not be changed by this name. The compiler checks it.'],
        ['Pointer to a pointer', 'The address of a variable that holds an address.'],
      ],
    },
    { t: 'viz', algo: 'pl-ptr-story-museum', caption: 'Two rules: one about walking, one about writing.' },
    {
      t: 'reason',
      steps: [
        ['What can a line do with a pointer?', 'Two things: move it to another place, or change what is there.'],
        ['Which of the two should a function that only reads be able to do?', 'Move, yes. Change, no.'],
        ['Who makes sure of that?', 'A comment does not. The compiler can, if I say it in the type.'],
        ['Where do I say which of the two is forbidden?', 'The star is in the middle. Left of it stands what p leads to, right of it stands p itself.'],
        ['And if a function should move a pointer of mine?', 'Then my pointer is the thing to be changed. As always, I hand over its address.'],
        ['What are these called?', 'Left of the star a **pointer to const**, right of it a **const pointer**. The address of a pointer is a **pointer to a pointer**.'],
      ],
    },
    { t: 'viz', algo: 'pl-ptr-twice' },
    { t: 'syntax', id: 'const', title: 'Read it from right to left' },
    {
      t: 'recipe',
      title: 'How to decide, and why',
      steps: [
        ['Does the function only read? Put `const` first.', 'The caller sees that nothing will change.'],
        [{ any: 'Must it move the caller’s pointer? Take `int **pp`.', cpp: 'Must it move the caller’s pointer? Take `int** pp`, or `int*& p`.' }, 'To change a variable, a function needs its address. A pointer is a variable too.'],
        ['Call it with `&p`.', 'That is the address of the pointer itself.'],
        ['Inside, `*pp` is the caller’s pointer.', 'One star more leads to the number.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another number, step by step',
      goal: 'x is 3. Which of the two calls can change p in main?',
      algo: 'pl-ptr-twice',
      input: { x: '3' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Looking on',
          ask: '`int x = 5; const int *p = &x; x = 6;`. Is the last line allowed?',
          work: [
            'const stands left of the star: nothing may be changed through p.',
            'The line uses the name x, not p.',
          ],
          answer: 'Yes, and `*p` is 6 now. const forbids a way, it does not freeze the variable.',
        },
        {
          title: 'Swapping two names',
          ask: '`char *a` and `char *b` should be swapped by a function. What does it take?',
          work: [
            'The things to change are the two pointers.',
            'Their type is `char *`.',
            'The address of a `char *` is a `char **`.',
          ],
          answer: '`void swap(char **p, char **q)`, called with `swap(&a, &b)`.',
        },
        {
          title: 'A nought behind it',
          ask: 'Is a pointer to 0 the same as a null pointer?',
          algo: 'pl-ptr-twice',
          input: { x: '0' },
          answer: 'No. At first p leads to x, and x happens to be 0. Only afterwards does p lead nowhere.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reading functions', { any: '`strlen(const char *s)` promises to leave your text alone.', cpp: '`std::strlen(const char* s)` promises to leave your text alone.' }],
        ['Reading on', '`strtol(s, &end, 10)` moves your pointer behind the number.'],
        ['A new block', 'A function that asks for memory can store its address in your pointer.'],
      ],
      avoid: [
        'One pointer as the result: return it. A second star is harder to read.',
      ],
    },
    { t: 'breakit', id: 'skip', title: 'Cut off the spaces', say: 'skip should move s to the first letter. It should print [chai].' },
    {
      t: 'recap',
      mistakes: [
        [{ any: 'Reading `const int *p` as “p can’t move”.', cpp: 'Reading `const int* p` as “p can’t move”.' }, 'p may lead elsewhere. Only the int is safe from it.', { any: 'A fixed pointer is `int *const p`.', cpp: 'A fixed pointer is `int* const p`.' }],
        ['Casting const away to make an error go.', 'A text in quotes is changed: a crash.', 'Make a copy, and change that.'],
      ],
      points: [
        'Read from the name to the left.',
        '`const` before the star: the thing is safe.',
        '`const` behind the star: the pointer is fixed.',
        'To change it, take its address.',
      ],
    },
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
