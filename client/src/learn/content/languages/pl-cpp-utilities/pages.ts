import type { Page } from '@/learn/types'

/* pair, tuple, optional and ranges: the shared words. The C++ is in in/cpp.ts. */

const pair: Page = {
  id: 'pair',
  title: 'pair: two values in one',
  summary: 'When a function has two answers.',
  blocks: [
    {
      t: 'start',
      title: 'Why two values travel together',
      scene: 'The weather report gives two numbers for a day: the lowest and the highest temperature. One alone tells you little, so they come together.',
      before: 'A function can return only one value. For two, you call two functions or fill variables from outside.',
      trouble: 'Two calls walk through the data twice. And two loose numbers are easily mixed up.',
      idea: 'Put both into **one** value with two parts. Now one `return` hands back both.',
      like: [
        ['sun', 'The highest', '`second`'],
        ['moon', 'The lowest', '`first`'],
        ['parcel', 'One report with both', 'the **pair**'],
      ],
      but: 'A report says which number is which. In a pair you have to remember it.',
      terms: [
        ['Pair', 'One value made of two parts, called `first` and `second`. Their types may differ.'],
        ['Structured binding', '`auto [lo, hi] = …` gives each part a name of its own.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-uti-pair', caption: 'You met pairs already: every item of a map is one.' },
    { t: 'syntax', id: 'pair', title: 'Put together, take apart' },
    {
      t: 'recipe',
      title: 'How to give two answers, and why each step is there',
      steps: [
        ['Say it in the return type: `std::pair<int, int>`.', 'The caller sees that two values will come.'],
        ['Return both: `return {lo, hi};`.', 'The braces build the pair for you.'],
        ['Take it apart with `auto [lo, hi] = f(v);`.', 'From here on the parts have names that say something.'],
        ['To change the parts of an existing pair, write `auto&`.', 'Without the `&` you change a copy.'],
      ],
    },
    {
      t: 'lab',
      id: 'order',
      title: 'Sorting pairs',
      ask: {
        q: 'Which pair is first after sort?',
        options: ['2 a', '1 z', '2 b'],
        miss: ['2 is more than 1, so the letter does not matter.', '', 'Both the number and the letter are larger than in "1 z".'],
        answer: 1,
        why: 'The first parts are compared first. The letters matter only when the numbers are equal.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Put three pairs in order.',
      lab: 'order',
      rows: [
        { do: 'Three pairs of a number and a letter.', now: { v: '2 b, 1 z, 2 a' } },
        { do: 'The first parts are compared first. 1 is the smallest, so 1 z goes to the front.', out: '1 z' },
        { do: 'The other two both begin with 2. Now the second parts decide: a comes before b.', out: '2 a' },
        { do: '2 b is left.', out: '2 b' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every item of a map', 'It is a pair: the key is `first`, the value is `second`.'],
        ['Functions with two answers', '`insert` of a set tells you where the item is, and whether it is new.'],
        ['Sorting by a value you worked out', 'Pair the value with the name, then sort: no function needed.'],
      ],
      avoid: [
        'The two parts have real names and are used in many places. Write a small `struct`.',
        'There are three or more parts. `first` and `second` don’t reach that far.',
      ],
    },
    { t: 'breakit', id: 'copy', title: 'Ten more of each', say: 'It should print 13 and 15.' },
    {
      t: 'recap',
      mistakes: [
        ['Mixing up the order: `{hi, lo}`.', 'It compiles if both are numbers, and all answers are swapped.', 'Write the names at the return type, or use a struct.'],
        ['Reading `p.first()` with brackets.', 'It does not compile: it is a part, not a function.', 'Write `p.first`.'],
      ],
      points: [
        'A pair is one value with two parts.',
        '`auto [a, b]` copies the parts, `auto& [a, b]` names the real ones.',
        'Pairs are compared by `first`, and only then by `second`.',
      ],
    },
    { t: 'arrange', id: 'most', title: 'The most common word', goal: 'Print the word used most often and how often: tea 3.' },
    {
      t: 'make',
      id: 'results',
      title: 'The result list',
      task: 'Read lines with a name and a mark until the input ends. Print the names, **best mark first**. For equal marks, order them by name.',
      tests: [
        { input: 'Ravi 70\nAsha 90\nZoya 70\n', output: 'Asha\nRavi\nZoya\n' },
        { input: 'Zoya 50\nMeera 50\nRavi 50\n', output: 'Meera\nRavi\nZoya\n' },
        { input: 'Asha 1\n', output: 'Asha\n' },
      ],
      hints: ['Collect pairs of mark and name in a vector, then sort them.', 'sort puts the smallest first. How can the best mark become the smallest number?', 'Store `{-mark, name}`: best mark first, and names still from A to Z.'],
      slips: [
        { id: 'worst-first', out: ['Ravi\nZoya\nAsha\n', 'Meera\nRavi\nZoya\n', 'Asha\n'], say: 'The lowest mark comes first. sort goes from small to large, so the best mark has to look small.' },
        { id: 'names-back', out: ['Asha\nZoya\nRavi\n', 'Zoya\nRavi\nMeera\n', 'Asha\n'], say: 'The marks are right, but equal marks have their names from Z to A. Turning the whole order round turns both parts.' },
      ],
    },
    { t: 'check', ids: ['uti-pa-less', 'uti-pa-ref', 'uti-pa-map'] },
    {
      t: 'deeper',
      title: 'A pair or a struct?',
      blocks: [
        {
          t: 'md',
          md: `\`p.first\` and \`p.second\` say nothing about what they hold. For something that lives longer than a few lines, write a struct with real names. It can be taken apart with square brackets just the same:

\`\`\`cpp
struct Ends { int lo, hi; };
auto [lo, hi] = ends(v);
\`\`\`

The C++ Core Guidelines ask for this in [F.21](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rf-out-multi). Read more: Josuttis, *The C++ Standard Library*, chapter 5.`,
        },
      ],
    },
  ],
}

const tuple: Page = {
  id: 'tuple',
  title: 'tuple: many in one',
  summary: 'And how to compare by several things.',
  blocks: [
    {
      t: 'start',
      title: 'Why compare part by part',
      scene: 'Which day comes first, 14 March 2026 or 2 May 2026? The years are equal, so you compare the months. You never look at the days.',
      before: 'Written by hand, this is a chain: if the years differ, else if the months differ, else the days.',
      trouble: 'With each part the chain grows, and one wrong `else` gives an order that is wrong now and then.',
      idea: 'Put the parts in a row, the most important first, and compare the **rows**. The library does the chain.',
      like: [
        ['calendar', 'Year, month, day', 'the parts of the **tuple**'],
        ['ordered', 'The year counts most', 'the part that stands first'],
        ['skip', 'You never look at the days', 'the comparison stops early'],
      ],
      but: 'A date always has three parts. A tuple can have any number of them, each of its own type.',
      terms: [
        ['Tuple', 'A pair with any number of parts.'],
        ['`std::tie`', 'A tuple of references: it compares your variables without copying them.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-uti-tuple', caption: 'Make the years differ. How many parts are looked at then?' },
    { t: 'syntax', id: 'tuple', title: 'Places are fixed at compile time' },
    {
      t: 'recipe',
      title: 'How to compare by several things, and why like this',
      steps: [
        ['Write the parts in the order of their weight.', 'The first difference decides, and the rest is not read.'],
        ['Tie them: `std::tie(a.year, a.month, a.day)`.', 'You get a tuple without building new values.'],
        ['Compare with the same parts of b, in the **same** order.', 'Otherwise months would be compared with days.'],
        ['Read one part with `std::get<0>(t)`.', 'The number stands in the type brackets, as each part may have another type.'],
      ],
    },
    {
      t: 'lab',
      id: 'tie',
      title: 'Compare two versions',
      ask: {
        q: 'Version 2.9.1 against version 2.10.0. Which one is newer?',
        options: ['2.9.1, because 9 > 1', '2.10.0, because 10 > 9', 'They count as equal'],
        miss: ['The 1 is looked at only when the parts before it are equal.', '', 'The middle parts differ: 9 and 10.'],
        answer: 1,
        why: 'These are numbers, not text. The first parts are equal, then 9 is less than 10.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Is version 2.9.1 older than 2.10.0?',
      lab: 'tie',
      rows: [
        { do: 'Two versions, each with three numbers.', now: { a: '2 9 1', b: '2 10 0' } },
        { do: 'The first parts: 2 and 2. Equal, so go on.' },
        { do: 'The second parts: 9 and 10. 9 is less, so a is older.' },
        { do: 'The third parts, 1 and 0, are never compared.', out: '2.10.0 is newer' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Version numbers', 'The rule on semver.org is the same: major, then minor, then patch.'],
        ['Tables with several sort keys', 'Class, then last name, then first name.'],
        ['Dates and times', 'From the largest part to the smallest.'],
      ],
      avoid: [
        'The parts belong together for good. Write a `struct`: `d.month` says more than `std::get<1>(d)`.',
        'All the members are to be compared in the order they stand. `= default` for `<=>` does that.',
      ],
    },
    { t: 'breakit', id: 'index', title: 'Read the first part', say: 'It should print Asha.' },
    {
      t: 'recap',
      mistakes: [
        ['Tying in a different order on the two sides.', 'It compiles, and the order is nonsense.', 'Copy the line and change only a to b.'],
        ['Comparing versions as text.', '"2.9" comes after "2.10", as the letter 9 is larger than 1.', 'Compare numbers.'],
      ],
      points: [
        'The first part that differs decides.',
        '`std::tie` makes a comparison by several things one line long.',
        'Parts are read by a number known while compiling.',
      ],
    },
    {
      t: 'make',
      id: 'earliest',
      title: 'The first bus',
      task: 'Read times as three numbers, **hour minute second**, until the input ends. Print the earliest one with spaces between.',
      tests: [
        { input: '9 30 0\n8 45 20\n8 45 5\n', output: '8 45 5\n' },
        { input: '7 59 59\n8 0 0\n', output: '7 59 59\n' },
        { input: '12 0 1\n', output: '12 0 1\n' },
      ],
      hints: ['Make a `std::tuple<int, int, int>` of the three numbers.', 'Tuples can be compared with `<`, part by part.', 'Collect them in a vector and use `std::min_element`, or keep the best so far.'],
      slips: [
        { id: 'each-part', out: ['8 30 0\n', '7 0 0\n', '12 0 1\n'], say: 'Nobody typed this time. You took the smallest hour, minute and second one by one; keep the three together.' },
        { id: 'hours-only', out: ['8 45 20\n', '7 59 59\n', '12 0 1\n'], say: 'The hour is right, but a later minute or second won. Equal hours need a look at the next part.' },
      ],
    },
    { t: 'check', ids: ['uti-tu-get', 'uti-tu-tie', 'uti-tu-less'] },
  ],
}

const optional: Page = {
  id: 'optional',
  title: 'optional: maybe nothing',
  summary: 'An honest way to say "there is none".',
  blocks: [
    {
      t: 'start',
      title: 'Why "nothing" needs a type of its own',
      scene: 'You ask a shop how many umbrellas are left. "None left" and "we don’t sell umbrellas" are two different answers. A 0 could mean either.',
      before: 'Without a type for it, a special number says "nothing": often -1 or 0.',
      trouble: 'One day -1 is a real value. Or somebody forgets the rule and adds it to a sum.',
      idea: 'Return a **box** that holds one value or is empty. To get at the value, you must open the box.',
      like: [
        ['box', 'The box you get back', 'the **optional**'],
        ['question', 'Is there something inside?', '`has_value()`'],
        ['gift', 'Take it out', '`*box` or `value()`'],
        ['umbrella', 'A spare one, just in case', '`value_or`'],
      ],
      but: 'Shake a box, and you hear whether it is empty. `*box` on an empty one gives no sign.',
      terms: [
        ['Optional', 'A value that may be missing. Its type is `std::optional<T>`.'],
        ['`std::nullopt`', 'The way to write "nothing" when you return an empty one.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-uti-optional', caption: 'Ask for one above 99. The way back looks different.' },
    { t: 'syntax', id: 'optional', title: 'Fill it, ask it, open it' },
    {
      t: 'recipe',
      title: 'How to say "maybe", and why each step is there',
      steps: [
        ['Return `std::optional<int>` and not `int`.', 'The type itself says: there may be none.'],
        ['Return the value if you have it, else `std::nullopt`.', 'No number has to be given up to mean "nothing".'],
        ['Ask before you open: `if (box)`.', 'It is true if there is a value, even if that value is 0.'],
        ['Take the value with `*box`, or use `value_or(5)`.', 'The second one gives the spare value if the box is empty.'],
      ],
    },
    {
      t: 'lab',
      id: 'or',
      title: 'With a spare value',
      ask: {
        q: 'The box holds 0. What does value_or(5) give?',
        options: ['5: 0 means nothing', '0: there is a value', 'It stops with an error'],
        miss: ['0 is a value. An empty box is something else.', '', 'value_or never stops. That is `value()` on an empty box.'],
        answer: 1,
        why: '0 is a value like any other. Only an empty box gives the spare one.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Open a box with 0 inside, and one with nothing.',
      lab: 'or',
      rows: [
        { do: 'One box holds the number 0. The other holds nothing.', now: { full: '0', empty: 'nothing' } },
        { do: 'full has a value, and it is 0. So 0 comes out, not the spare 5.', out: '0' },
        { do: 'empty has none. Now the spare value is used.', out: '5' },
      ],
    },
    {
      t: 'use',
      good: [
        ['A search that may fail', 'The first number above 40, the user with this name.'],
        ['A setting nobody has to give', 'No value means: use the usual one.'],
        ['Reading input', 'A text that should be a number, and perhaps is not one.'],
      ],
      avoid: [
        'The caller needs to know why there is none. Throw an exception, or use `std::expected` from C++23.',
        'It is a list. An empty vector already says "nothing found".',
      ],
    },
    { t: 'breakit', id: 'empty-value', title: 'Zoya\'s mark', say: 'Zoya is not in the list, so it should print 0.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking `if (*box)` and not `if (box)`.', 'A value of 0 counts as "nothing", and an empty box is undefined behaviour.', 'Leave out the star.'],
        ['Calling `*box` without asking.', 'Undefined behaviour, and no message.', 'Ask first, or call `value()`, which throws.'],
      ],
      points: [
        'An optional holds one value or none.',
        '0, `false` and "" are values like any other.',
        '`value()` throws when empty, `*` checks nothing.',
        '`value_or(x)` brings a spare.',
      ],
    },
    { t: 'arrange', id: 'digits', title: 'Only the digits', goal: 'Add up the digits in the text and skip everything else: 15.' },
    {
      t: 'make',
      id: 'repeat',
      title: 'Seen before',
      task: 'Read numbers. Print the **first one that came earlier already**, or `none`.',
      tests: [
        { input: '4 7 9 7 4\n', output: '7\n' },
        { input: '1 2 3\n', output: 'none\n' },
        { input: '5 0 8 0\n', output: '0\n' },
        { input: '6 6 6\n', output: '6\n' },
      ],
      hints: ['Write a function that returns a `std::optional<int>`.', 'Remember the numbers in a `std::set`. The first one that is in it already is the answer.', 'After the loop: `return std::nullopt;`. In main, test the box before you open it.'],
      slips: [
        { id: 'zero', out: ['7\n', 'none\n', 'none\n', '6\n'], say: '0 came twice, and you printed none. An answer of 0 is not the same as no answer.' },
        { id: 'last', out: ['4\n', 'none\n', '0\n', '6\n'], say: 'You went on after the first find, and a later one took its place. Hand the answer back at once.' },
      ],
    },
    { t: 'check', ids: ['uti-op-box', 'uti-op-size', 'uti-op-when'] },
    {
      t: 'deeper',
      title: 'Before optional, and after it',
      blocks: [
        {
          t: 'md',
          md: `Older code used a special number, such as -1 or \`std::string::npos\`, and everyone had to remember it. An optional puts "maybe nothing" into the type, so the compiler reminds the reader.

Two relatives: \`std::variant<int, std::string>\` holds **one of several types**, and \`std::expected<int, Error>\` (C++23) holds a value **or the reason** why there is none.

Read more: Stroustrup, *A Tour of C++*, chapter 15. [eel.is/c++draft/optional](https://eel.is/c++draft/optional).`,
        },
      ],
    },
  ],
}

const ranges: Page = {
  id: 'ranges',
  title: 'ranges: a pipe of steps',
  summary: 'The work waits until you ask.',
  blocks: [
    {
      t: 'start',
      title: 'Why work can wait',
      scene: 'In a small kitchen, a dish is cooked when someone orders it. Nobody makes all fifty dishes in the morning, in case they are wanted.',
      before: 'Step by step, you filter everything into a new vector, then change everything into one more.',
      trouble: 'If you only need the first two results, nearly all of that work was for nothing.',
      idea: 'Describe the steps as a **pipe**. An item goes through only when somebody asks for the next one.',
      like: [
        ['list', 'The menu', 'the **view**: a description'],
        ['person', 'A guest orders', 'the loop asks for an item'],
        ['pin', 'One dish is made', 'one item goes through the pipe'],
      ],
      but: 'A kitchen can keep a dish that was made too early. A view keeps nothing, and works it out again next time.',
      terms: [
        ['View', 'A light object that says where the items are and what is done with them. It owns none.'],
        ['Lazy', 'The work is done when a result is needed, not before.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-uti-ranges', caption: 'Ask for 4. Now the pipe has to look further.' },
    { t: 'syntax', id: 'views', title: 'Read it from left to right' },
    {
      t: 'recipe',
      title: 'How to build a pipe, and why in this order',
      steps: [
        ['Begin with the container: `v`.', 'The view only looks at it, so v has to stay alive.'],
        ['Filter: `| std::views::filter(test)`.', 'Fewer items reach the steps behind.'],
        ['Change: `| std::views::transform(f)`.', 'It is called only for items that are asked for.'],
        ['Limit: `| std::views::take(2)`.', 'After two items the pipe says "end".'],
        ['Walk over it with a range-for.', 'Only now does the work begin.'],
      ],
    },
    {
      t: 'lab',
      id: 'lazy',
      title: 'When does it run?',
      ask: {
        q: 'What is printed first?',
        options: ['"looking at 1"', '"pipe built"', '"got 2"'],
        miss: ['The pipe does nothing yet when it is built.', '', 'To get 2 it must first look at 1.'],
        answer: 1,
        why: 'Building the pipe looks at nothing. The loop starts the work, and 3 and 4 are never looked at.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Find the first even number, and see when each step runs.',
      lab: 'lazy',
      rows: [
        { do: 'A pipe is built from v and a filter. Nothing is printed: no item has been looked at.', now: { v: '1 2 3 4' } },
        { do: 'The next line prints.', out: 'pipe built' },
        { do: 'The loop asks for its first item. The filter looks at 1. It is odd.', out: 'looking at 1' },
        { do: 'So it looks at 2. That one is even, and goes through.', out: 'looking at 2' },
        { do: 'The loop gets the 2 and breaks off. 3 and 4 are never looked at.', now: { x: '2' }, out: 'got 2' },
      ],
    },
    {
      t: 'use',
      good: [
        ['The first few of many', 'Stop as soon as you have enough.'],
        ['Several small steps', 'You read them from left to right, in the order they happen.'],
        ['Views that are ready', '`reverse`, `drop`, `keys` and `values` need no function from you.'],
      ],
      avoid: [
        'You need the result several times. Put it into a vector, or the work is done again each time.',
        'Your compiler is older than C++20. The algorithms with `begin` and `end` do the same work.',
      ],
    },
    { t: 'breakit', id: 'into-vector', title: 'Keep the result', say: 'It should print 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Returning a view of a local vector.', 'Undefined behaviour: the vector is gone when the function ends.', 'Return the vector.'],
        ['Putting `take(2)` before the filter.', 'You get the even ones among the first two, not the first two even ones.', 'Read the pipe from left to right.'],
      ],
      points: [
        'Building a pipe does no work.',
        'Each item goes through all the steps before the next one starts.',
        'A view owns nothing, so the container must outlive it.',
      ],
    },
    {
      t: 'make',
      id: 'even-squares',
      title: 'The first few squares',
      task: 'Read `n`, then numbers until the input ends. Print the **squares of the first n even ones**, or of all even ones if there are fewer.',
      tests: [
        { input: '2\n1 4 3 6 8\n', output: '16 36\n' },
        { input: '3\n2 5\n', output: '4\n' },
        { input: '1\n10 2\n', output: '100\n' },
      ],
      hints: ['Three steps: filter, take, transform.', 'The order matters. First keep the even ones, then count them.', '`v | std::views::filter(even) | std::views::take(n) | std::views::transform(square)`'],
      slips: [
        { id: 'take-first', out: ['16 \n', '4 \n', '100 \n'], say: 'You took the first n numbers and then looked for even ones among them. Swap two steps of the pipe.' },
        { id: 'drop', out: ['64 \n', '\n', '4 \n'], say: 'These are the ones after the first n. drop skips items; you want to keep them.' },
      ],
    },
    { t: 'check', ids: ['uti-ra-order', 'uti-ra-copy', 'uti-ra-dangle'] },
    {
      t: 'deeper',
      title: 'A view owns nothing',
      blocks: [
        {
          t: 'md',
          md: `A view remembers where the items are and what to do with them. It copies none. That makes it cheap to hand around, and it means the vector has to live at least as long as the view.

One surprise: after its last item, \`take(n)\` behind a \`filter\` still looks for the next match before it stops. It is correct, but it does a little extra work.

C++23 adds the missing last step, \`v | … | std::ranges::to<std::vector>()\`, and more views such as \`enumerate\` and \`zip\`.

Read more: Josuttis, *C++20 – The Complete Guide*, chapters 6 to 8. [eel.is/c++draft/range.adaptors](https://eel.is/c++draft/range.adaptors).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [pair, tuple, optional, ranges]
