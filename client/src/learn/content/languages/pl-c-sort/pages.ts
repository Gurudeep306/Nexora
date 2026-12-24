import type { Page } from '@/learn/types'

/* Sorting and searching in C: function pointers, compare functions, qsort, two keys, bsearch. The C is in in/c.ts. */

const functions: Page = {
  id: 'functions',
  title: 'A function in a variable',
  summary: 'Hand one function to another.',
  blocks: [
    {
      t: 'start',
      title: 'One worker, any task',
      scene: 'A gardener walks past every plant. Today you say “water the dry ones”, tomorrow “cut the high ones”. The walk stays the same. The task changes.',
      before: 'Without this, you write one loop to count the even numbers, one for the big ones, one for the negative ones.',
      trouble: 'All of them are the same but for one line. A fault in the walk has to be repaired in each.',
      idea: 'Write the walk once, and hand it the task as a **function**. Its code has an address, and a variable can keep that.',
      like: [
        ['steps', 'The walk past all plants', 'the loop in `count`'],
        ['note', 'The note with today’s task', '`int (*test)(int)`'],
        ['hand', 'Doing it at each plant', 'the call `test(xs[i])`'],
      ],
      terms: [
        ['Function pointer', 'A variable that holds the address of a function.'],
        ['Callback', 'A function that you hand over, for another one to call.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-srt-fp' },
    { t: 'syntax', id: 'functions', title: 'Read it from the name outwards' },
    {
      t: 'recipe',
      title: 'How to hand over a function, and why',
      steps: [
        ['Write the declaration of the function.', 'The pointer must have the same parameters and the same result.'],
        ['Put `(*name)` where the name was.', 'The brackets matter: `int *op(int)` is a function that returns a pointer.'],
        ['Store the function without `()`.', '`add` is its address, `add(3, 4)` would call it now.'],
        ['Call it through the variable: `op(3, 4)`.', 'Which function runs is decided only now.'],
      ],
    },
    {
      t: 'lab',
      id: 'table',
      title: 'An array of functions',
      ask: {
        q: 'ops holds add, sub and mul. What does ops[2](6, 3) give?',
        options: ['3', '9', '18'],
        miss: ['That is sub, at place 1.', 'That is add, at place 0.', ''],
        answer: 2,
        why: 'ops[2] is mul, and the brackets after it call it. 6 × 3.',
      },
    },
    {
      t: 'worked',
      title: 'Other numbers, step by step',
      goal: 'The same call with 6 and 2, for two functions.',
      algo: 'pl-c-srt-fp',
      input: { a: '6', b: '2' },
    },
    {
      t: 'use',
      good: [
        ['Sorting', 'qsort asks your function which of two comes first. That is the next page.'],
        ['At the end of a program', '`atexit(f)` keeps your function, and calls it when the program ends.'],
        ['Menus', 'A table of names and functions replaces a long `switch`.'],
      ],
      avoid: [
        'There is only one task: call the function by its name. That is easier to follow.',
      ],
    },
    { t: 'breakit', id: 'evens', title: 'How many are even?', say: 'In 1, 2, 3, 4 there are two even numbers.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `count(xs, n, is_even(4))`.', 'The compiler complains: that is a number, not a function.', 'No brackets: `is_even`.'],
        ['A function of another shape.', 'The call is undefined, even if it seems to work.', 'Parameters and result must match exactly.'],
      ],
      points: [
        'The name without `()` is the address.',
        '`int (*f)(int)`: read it from the name outwards.',
        'The walk stays, the task is handed in.',
        'Give long types a name with typedef.',
      ],
    },
    {
      t: 'make',
      id: 'count-if',
      title: 'Count what passes the test',
      task: 'Write `count`: it hands back how many of the numbers pass the test it was given. main asks for the even ones, then for the big ones.',
      tests: [
        { input: '1 2 3 4\n', output: 'even 2\nbig 0\n' },
        { input: '15 20 7\n', output: 'even 1\nbig 2\n' },
        { input: '8\n', output: 'even 1\nbig 0\n' },
      ],
      hints: ['test is a function. Call it like any other.', 'Give it the number, not its place: `test(xs[i])`.', '`if (test(xs[i])) n++;` with a new name for your counter.'],
      slips: [
        { id: 'fixed', out: ['even 2\nbig 2\n', 'even 1\nbig 1\n', 'even 1\nbig 1\n'], say: 'Both lines count the even ones. You wrote is_even inside. Use the test you were given.' },
        { id: 'place', out: ['even 2\nbig 0\n', 'even 2\nbig 0\n', 'even 1\nbig 0\n'], say: '15 and 20 are big, and you found none. Did you test the numbers, or their places?' },
      ],
    },
    { t: 'check', ids: ['cso-fn-type', 'cso-fn-call', 'cso-fn-wrong'] },
    {
      t: 'deeper',
      title: 'Names for such types',
      blocks: [
        {
          t: 'md',
          md: `\`typedef int (*Test)(int);\` gives the type a name, and then \`int count(int xs[], int n, Test test)\` reads like any other line.

C has no closures: a function pointer is only an address, and carries no variables along. Libraries that need more take an extra \`void *\` and hand it back to your function with every call.

The whole shape must fit. Calling a function through a pointer of another shape is undefined behaviour, even if both seem to work.

Read more: Kernighan and Ritchie, *The C Programming Language*, 5.11 and 5.12. King, *C Programming: A Modern Approach*, 17.7. [Pointers to functions](https://en.cppreference.com/w/c/language/pointer) on cppreference.`,
        },
      ],
    },
  ],
}

const compare: Page = {
  id: 'compare',
  title: 'Minus, zero, plus',
  summary: 'A compare function answers one question.',
  blocks: [
    {
      t: 'start',
      title: 'Only one question: who comes first?',
      scene: 'Two children stand back to back: the left one is shorter, both are the same, or the right one is. That is enough to line up a class.',
      before: 'You could write a sort for ints, one for prices, one for names.',
      trouble: 'All of them move items in the same way. Only the question “which first?” differs.',
      idea: 'Any order can be told by **one answer about two items**: below 0, 0, or above 0.',
      like: [
        ['people', 'The two who are compared', '`a` and `b`'],
        ['scale', 'Shorter, same, taller', 'below 0, 0, above 0'],
        ['ordered', 'The whole class in a row', 'what `qsort` makes of it'],
      ],
      terms: [
        ['`const void *`', 'The address of something, without saying of what. You must not change it.'],
        ['Cast', 'Telling the compiler which type is meant, as in `(const int *)a`.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-srt-cmp' },
    { t: 'syntax', id: 'compare', title: 'From an address to a number' },
    {
      t: 'recipe',
      title: 'How to write one, and why',
      steps: [
        ['Take two `const void *`.', 'qsort knows nothing of your type, so it hands over plain addresses.'],
        ['Cast, and follow: `int x = *(const int *)a;`', 'Only you know what lies there.'],
        ['Return below 0 if a comes first.', 'Above 0 if b does, and 0 if it does not matter.'],
        ['Use `(x > y) - (x < y)`, not `x - y`.', 'A difference of large numbers does not fit into an int.'],
      ],
    },
    {
      t: 'lab',
      id: 'signs',
      title: 'Three pairs',
      ask: {
        q: 'cmp gets 3 and 7, then 5 and 5, then 7 and 3. What is printed?',
        options: ['1 0 -1', '-1 0 1', '-4 0 4'],
        miss: ['For 3 and 7: x > y is 0 and x < y is 1. 0 − 1 is −1.', '', 'That would be x − y. Here two comparisons are taken apart.'],
        answer: 1,
        why: 'A comparison in C is the number 0 or 1. So the result is −1, 0 or 1.',
      },
    },
    {
      t: 'worked',
      title: 'Other pairs, step by step',
      goal: 'Go through 2, 9, 9 and 4, two neighbours at a time.',
      algo: 'pl-c-srt-cmp',
      input: { a: '2 9 9 4' },
    },
    {
      t: 'use',
      good: [
        ['Any order you can explain', 'Price, then name. Days of the week. Even before odd.'],
        ['Searching', 'bsearch asks the same function whether to go left or right.'],
      ],
      avoid: [
        'A yes-or-no function is something else: it can’t say “equal”, and qsort needs that.',
      ],
    },
    { t: 'breakit', id: 'minus', title: 'Short, and often seen', say: 'Smallest first: it should print −2000000000, 5, 2000000000.' },
    {
      t: 'recap',
      mistakes: [
        ['Returning `x > y`.', 'It says 1 or 0, never below 0, and the order may come out wrong.', 'All three answers must be possible.'],
        ['Turning the order round by accident.', 'The largest stands in front.', 'Test with two items: smaller first must give below 0.'],
      ],
      points: [
        'Below 0: a first. Above 0: b first. 0: the same.',
        'Only the sign counts.',
        'For the other direction, swap x and y.',
        'Never subtract to compare.',
      ],
    },
    { t: 'arrange', id: 'best', title: 'The best one, whatever best means', goal: 'Find the largest number, asking only cmp. It prints 9.' },
    {
      t: 'make',
      id: 'even-first',
      title: 'Even numbers in front',
      task: 'Write `cmp`: the even numbers come first, then the odd ones. In each group the smaller one comes first.',
      tests: [
        { input: '5 2 8 1 4\n', output: '2 4 8 1 5\n' },
        { input: '3 1 2\n', output: '2 1 3\n' },
        { input: '6 4\n', output: '4 6\n' },
      ],
      hints: ['`x % 2` is 0 for an even number and 1 for an odd one (none is negative here).', 'If these two differ, their difference is the answer: `return x % 2 - y % 2;`', 'If not, compare x and y as in the box above.'],
      slips: [
        { id: 'rising', out: ['1 2 4 5 8\n', '1 2 3\n', '4 6\n'], say: 'Sorted, but even and odd are mixed. Ask first: is one even and the other odd?' },
        { id: 'no-tie', out: ['2 8 4 5 1\n', '2 3 1\n', '6 4\n'], say: 'The even ones are in front. But for two even numbers you always say equal.' },
      ],
    },
    { t: 'check', ids: ['cso-cm-minus', 'cso-cm-void', 'cso-cm-odd'] },
    {
      t: 'deeper',
      title: 'It must not contradict itself',
      blocks: [
        {
          t: 'md',
          md: `A compare function makes a promise: if a comes before b, then b comes after a. And if a comes before b, and b before c, then a comes before c. If it breaks the promise, qsort may put things anywhere, and in some libraries even read outside the array.

\`x - y\` breaks it for big numbers, because the difference does not fit into an int. For \`double\` it is worse still: 0.4 as an int is 0, and that says equal.

Read more: Kernighan and Ritchie, 5.11. SEI CERT C, [INT32-C](https://wiki.sei.cmu.edu/confluence/display/c/INT32-C.+Ensure+that+operations+on+signed+integers+do+not+result+in+overflow). Seacord, *Effective C*, chapter 3. The study "[Bug in qsort](https://www.openwall.com/lists/oss-security/2024/01/30/7)" by Qualys shows the damage.`,
        },
      ],
    },
  ],
}

const qsort: Page = {
  id: 'qsort',
  title: 'Let qsort do the work',
  summary: 'It sorts anything, if you can compare it.',
  blocks: [
    {
      t: 'start',
      title: 'Let someone else do the sorting',
      scene: 'You bring a pile of forms to an office. They sort anything. They only ask you, again and again: “Of these two, which goes first?”',
      before: 'You could write the sorting loops yourself, each time.',
      trouble: 'It takes twenty lines, faults hide at the edges, and simple loops are slow for long lists.',
      idea: '`qsort` knows how to sort. **You** know what comes first. It asks your function, and moves the items.',
      like: [
        ['boxes', 'The pile, and how many there are', '`xs` and `n`'],
        ['ruler', 'How large one form is', '`sizeof xs[0]`'],
        ['question', '“Which one first?”', 'your `cmp`'],
      ],
      terms: [
        ['Generic', 'Made for every type, because the type’s part is handed in.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-srt-qsort' },
    { t: 'syntax', id: 'qsort', title: 'Where, how many, how big, which order' },
    {
      t: 'recipe',
      title: 'How to call it, and why',
      steps: [
        ['Hand over the address of the first item.', 'For an array, that is its name.'],
        ['Say how many items there are.', 'An address does not tell where the array ends.'],
        ['Say how many bytes one has: `sizeof xs[0]`.', 'qsort moves bytes. It does not know that they are ints.'],
        ['Hand over your compare function, without `()`.', 'qsort calls it, often.'],
      ],
    },
    {
      t: 'lab',
      id: 'only-three',
      title: 'Not the whole array',
      ask: {
        q: 'xs is 9 7 5 3 1, and qsort is told: 3 items. What is printed?',
        options: ['5 7 9 3 1', '1 3 5 7 9', '1 3 5 9 7'],
        miss: ['', 'It sorts what you say: three items from the start.', 'It takes the first three, not the smallest three.'],
        answer: 0,
        why: 'qsort sees an address and a count. It cannot know that the array goes on.',
      },
    },
    {
      t: 'worked',
      title: 'Another list, step by step',
      goal: 'Sort 3, 1 and 2. The answers of cmp decide each move.',
      algo: 'pl-c-srt-qsort',
      input: { a: '3 1 2' },
    },
    {
      t: 'use',
      good: [
        ['Reports and lists', 'By price, by date, by name: only cmp changes.'],
        ['Finding doubles', 'After sorting, equal items are neighbours.'],
        ['The middle value', 'Sort, then take the item in the middle.'],
      ],
      avoid: [
        'Only the largest is wanted: one loop is enough.',
        'Linked records: qsort needs items side by side.',
      ],
    },
    { t: 'breakit', id: 'inside', title: 'Sort it in a function', say: 'It should print 1 2 3 4 5 6.' },
    {
      t: 'recap',
      mistakes: [
        ['Giving the bytes of the whole array as the count.', 'It sorts far past the end. Often a crash.', '`sizeof xs / sizeof xs[0]`, or n.'],
        ['Hoping that equal items keep their order.', 'They may change places.', 'Compare a second thing on a tie.'],
      ],
      points: [
        'Four things: where, how many, how large, which first.',
        'It changes the array itself.',
        'In a function, sizeof an array parameter is that of a pointer.',
        'One qsort, any type.',
      ],
    },
    { t: 'arrange', id: 'doubles', title: 'Prices', goal: 'Sort three prices, the smallest first. It prints 0.5 9.9 12.0.' },
    {
      t: 'make',
      id: 'different',
      title: 'How many different ones?',
      task: 'Count how many different numbers there are. Sort first: then equal ones stand side by side.',
      tests: [
        { input: '3 1 3 2 1\n', output: '3\n' },
        { input: '5 5 5\n', output: '1\n' },
        { input: '4 9\n', output: '2\n' },
      ],
      hints: ['`qsort(xs, n, sizeof xs[0], cmp);`', 'Walk along: a number is new if it differs from the one before it.', 'The very first one has nobody before it, and is always new.'],
      slips: [
        { id: 'not-sorted', out: ['5\n', '1\n', '2\n'], say: 'You count a change at every place, because equal numbers are not side by side yet.' },
        { id: 'first', out: ['2\n', '0\n', '1\n'], say: 'Always one less than it should be. Who counts the first number?' },
      ],
    },
    { t: 'check', ids: ['cso-qs-args', 'cso-qs-name', 'cso-qs-equal'] },
    {
      t: 'deeper',
      title: 'What qsort does not promise',
      blocks: [
        {
          t: 'md',
          md: `Despite its name, it need not be quicksort. The standard says neither how it sorts nor how fast, nor whether equal items keep their order. In practice all common ones need about n log n comparisons.

If the old order of equal items matters, put it into the compare function: give each record its number, and compare that last.

In C++, \`std::sort\` is often faster, because the compiler can put the comparison right into the loop. qsort has to call it through a pointer every time.

Read more: King, 17.7 and 26.2. Bentley and McIlroy, "[Engineering a Sort Function](https://doi.org/10.1002/spe.4380231105)". [qsort](https://en.cppreference.com/w/c/algorithm/qsort) on cppreference.`,
        },
      ],
    },
  ],
}

const records: Page = {
  id: 'records',
  title: 'Sort records and words',
  summary: 'On a tie, ask the next question.',
  blocks: [
    {
      t: 'start',
      title: 'Two with the same marks',
      scene: 'Asha and Ravi both have 85 marks. Who stands above on the list? The school has a rule: then the alphabet decides.',
      before: 'You could sort by marks only.',
      trouble: 'Students with the same marks then stand in any order, and it may change from one machine to the next.',
      idea: 'Ask the most important question first. **Only on a tie** ask the next one.',
      like: [
        ['trophy', 'More marks go first', '`q->marks - p->marks`'],
        ['scale', 'The same marks', 'the `if` that does not leave'],
        ['letters', 'Then the alphabet', '`strcmp(p->name, q->name)`'],
      ],
      terms: [
        ['Key', 'What you sort by.'],
        ['Tie', 'Two items with the same key.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-srt-keys' },
    { t: 'syntax', id: 'records', title: 'Two keys' },
    {
      t: 'recipe',
      title: 'How to sort by two keys, and why',
      steps: [
        ['Point at the two records: `const Student *p = a, *q = b;`', 'From `void *`, no cast is needed in C.'],
        ['If the first key differs, return at once.', 'The second key must not have a say then.'],
        ['Else return the comparison of the second key.', 'You only get here on a tie.'],
        ['For “highest first”, swap the two sides.', 'What comes first must give an answer below 0.'],
      ],
    },
    {
      t: 'lab',
      id: 'words',
      title: 'An array of texts',
      ask: {
        q: 'tea, Rice and milk are sorted with strcmp. What is printed?',
        options: ['Rice milk tea', 'milk Rice tea', 'tea Rice milk'],
        miss: ['', 'strcmp compares the codes of the letters, and R is 82, m is 109.', 'That is the order they started in.'],
        answer: 0,
        why: 'Capital letters have the smaller codes, so they come first.',
      },
    },
    {
      t: 'worked',
      title: 'Another class, step by step',
      goal: 'dev 70, asha 90 and ravi 70. Which pair needs the alphabet?',
      algo: 'pl-c-srt-keys',
      input: { s: 'dev 70 asha 90 ravi 70' },
    },
    {
      t: 'use',
      good: [
        ['Leaderboards', 'Points first, then who was quicker.'],
        ['Phone contacts', 'Family name, then first name.'],
        ['Timetables', 'By time, then by platform.'],
      ],
      avoid: [
        'Records are large and there are many: sort an array of pointers to them.',
      ],
    },
    { t: 'breakit', id: 'one-star', title: 'It compiles without a word', say: 'It should print idli milk tea.' },
    {
      t: 'recap',
      mistakes: [
        ['Handing the item itself to strcmp for `char *words[]`.', 'A mixed-up order, without any warning.', 'Follow once: `*(const char *const *)a`.'],
        ['Returning a difference of `double` marks.', '91.5 and 91.2 count as equal.', 'Compare with `>` and `<`.'],
      ],
      points: [
        'First key, and only on a tie the next.',
        'cmp gets addresses of items.',
        'An item that is a pointer needs one star more.',
        'Subtracting is safe only for small numbers such as marks.',
      ],
    },
    {
      t: 'make',
      id: 'board',
      title: 'The leaderboard',
      task: 'Print the names: highest marks first. With the same marks, by the alphabet.',
      tests: [
        { input: 'ravi 85\nasha 85\nmeena 91\n', output: 'meena\nasha\nravi\n' },
        { input: 'om 40\nira 70\n', output: 'ira\nom\n' },
        { input: 'zoya 60\nkabir 60\nanu 50\n', output: 'kabir\nzoya\nanu\n' },
      ],
      hints: ['`const Student *p = a, *q = b;`', 'Highest first: if `p->marks > q->marks`, p comes first, so answer −1.', 'On a tie: `return strcmp(p->name, q->name);`'],
      slips: [
        { id: 'no-tie', out: ['meena\nravi\nasha\n', 'ira\nom\n', 'zoya\nkabir\nanu\n'], say: 'Marks are right. But asha and ravi both have 85, and they stand as they came in.' },
        { id: 'lowest', out: ['asha\nravi\nmeena\n', 'om\nira\n', 'anu\nkabir\nzoya\n'], say: 'The lowest marks are on top. Which one should come first when p has more?' },
      ],
    },
    { t: 'check', ids: ['cso-re-stars', 'cso-re-tie', 'cso-re-index'] },
    {
      t: 'deeper',
      title: 'Sort the pointers instead',
      blocks: [
        {
          t: 'md',
          md: `For a \`char *words[]\` the items are pointers. qsort hands over the address of an item, so the address of a pointer: one star to get the pointer, and then strcmp. With \`char words[][20]\` the item is the text itself, and \`strcmp(a, b)\` is right.

qsort moves whole items. If a record is large, make an array of pointers to the records and sort that. Only small pointers move, and the records stay where they are. So one list can be kept in several orders at the same time.

Read more: Kernighan and Ritchie, 5.6 and 5.11. King, 17.7. [strcmp](https://en.cppreference.com/w/c/string/byte/strcmp) on cppreference.`,
        },
      ],
    },
  ],
}

const search: Page = {
  id: 'search',
  title: 'Find it with bsearch',
  summary: 'Sorted once, found in a few steps.',
  blocks: [
    {
      t: 'start',
      title: 'A word in a thick dictionary',
      scene: 'You look for “mango”. You open the book in the middle and see “lamp”. The whole first half is out. You never read page by page.',
      before: 'You could look at each item from the front.',
      trouble: 'In a million items, that takes half a million looks on average.',
      idea: 'In sorted data, one look at the middle throws away **half** of what is left.',
      like: [
        ['book', 'A dictionary in order', 'a **sorted** array'],
        ['eye', 'One look at the middle', 'one call of `cmp`'],
        ['split', 'Half of the book is out', 'left or right goes'],
      ],
      but: 'You open a dictionary near the M. bsearch knows no letters: it always takes the middle.',
      terms: [
        ['Key', 'What you are looking for.'],
      ],
    },
    { t: 'viz', algo: 'pl-c-srt-bsearch', caption: 'Try a number that is not there.' },
    { t: 'syntax', id: 'search', title: 'It gives an address, or NULL' },
    {
      t: 'recipe',
      title: 'How to search, and why',
      steps: [
        ['Sort first, with the same `cmp`.', 'In another order, the wrong half is thrown away.'],
        ['Call `bsearch` with the address of the key.', 'It compares addresses of things, as qsort does.'],
        ['Ask for `NULL`.', 'NULL means: not there.'],
        ['Subtract the array for the place: `p - xs`.', 'You got an address, not a number.'],
      ],
    },
    {
      t: 'lab',
      id: 'million',
      title: 'One in a million',
      ask: {
        q: 'xs has a million numbers. About how often is cmp called to find one?',
        options: ['a million times', '1000 times', '20 times'],
        miss: ['Only if it looked at each one in turn.', 'It halves each time. How often can you halve a million?', ''],
        answer: 2,
        why: 'A million halved twenty times is less than one.',
      },
    },
    {
      t: 'worked',
      title: 'A number that is not there',
      goal: 'Look for 10 in the same seven numbers.',
      algo: 'pl-c-srt-bsearch',
      input: { a: '3 8 12 20 31 44 57', key: '10' },
    },
    {
      t: 'use',
      good: [
        ['Large tables', 'A million items: about 20 looks.'],
        ['Git', 'It finds an object among very many by halving a sorted list of names.'],
      ],
      avoid: [
        'A single search in an unsorted list: a plain loop is quicker than sorting.',
        'Items come and go all the time: keeping them sorted costs too much. A tree or a hash table fits.',
      ],
    },
    { t: 'breakit', id: 'shelf', title: 'It is there, I can see it', say: 'xs holds 40, so it should print found.' },
    {
      t: 'recap',
      mistakes: [
        ['Searching before sorting.', 'It says “not there” for an item you can see.', 'qsort, then bsearch, with one and the same cmp.'],
        ['Using the result without asking.', 'A crash when the key is missing.', '`if (p == NULL)` first.'],
      ],
      points: [
        'Sorted, or it does not work.',
        'Each look halves what is left.',
        'You get an address, or NULL.',
        'Twice as many items cost one look more.',
      ],
    },
    {
      t: 'make',
      id: 'price',
      title: 'What does it cost?',
      task: 'The last word of the input is what someone wants. Print its price, or `not sold`. The list comes in any order.',
      tests: [
        { input: '3 tea 10 milk 28 rice 60 tea\n', output: '10\n' },
        { input: '3 tea 10 milk 28 rice 60 pen\n', output: 'not sold\n' },
        { input: '2 salt 20 dal 90 salt\n', output: '20\n' },
      ],
      hints: ['Sort the items by name. bsearch can use the same `by_name`.', 'The key is an Item too: `Item key = {.price = 0};` and copy the word into `key.name`.', 'bsearch gives `Item *p`. Ask whether it is NULL before you use `p->price`.'],
      slips: [
        { id: 'not-sorted', out: ['not sold\n', 'not sold\n', 'not sold\n'], say: 'tea is on the list, and you say not sold. bsearch needs the list in order.' },
        { id: 'no-null', out: ['10\n', { stops: 'Segmentation' }, '20\n'], say: 'Nobody sells a pen, so bsearch gave NULL. You looked for a price there.' },
      ],
    },
    { t: 'check', ids: ['cso-se-order', 'cso-se-place', 'cso-se-once'] },
    {
      t: 'deeper',
      title: 'When it pays',
      blocks: [
        {
          t: 'md',
          md: `Sorting costs more than one search from front to back. It pays when you search often. For a single search, a plain loop is simpler and faster.

If the key is there more than once, bsearch may find any of them, not always the first. To find the first one, or the place where a new one belongs, write the loop yourself: [Binary search](/courses/dsa/binary-search) shows how to get it right.

Read more: Kernighan and Ritchie, 3.3 and 6.4. King, 26.2. Bentley, *Programming Pearls*, column 4, on how many people get it wrong. [bsearch](https://en.cppreference.com/w/c/algorithm/bsearch) on cppreference.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [functions, compare, qsort, records, search]
