import type { Page } from '@/learn/types'

/* pair, tuple, optional and ranges: the shared words. The C++ is in in/cpp.ts. */

const pair: Page = {
  id: 'pair',
  title: 'pair: two values in one',
  summary: 'When a function has two answers.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-uti-pair', caption: 'You met pairs already: every item of a map is one.' },
    { t: 'syntax', id: 'pair', title: 'Put together, take apart' },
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
    { t: 'breakit', id: 'copy', title: 'Ten more of each', say: 'It should print 13 and 15.' },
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
  title: 'tuple: as many as you like',
  summary: 'And a short way to compare by several things.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-uti-tuple', caption: 'Make the years differ. How many parts are looked at then?' },
    { t: 'syntax', id: 'tuple', title: 'Places are fixed at compile time' },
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
    { t: 'breakit', id: 'index', title: 'Read the first part', say: 'It should print Asha.' },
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
    { t: 'viz', algo: 'pl-cpp-uti-optional', caption: 'Ask for one above 99. The way back looks different.' },
    { t: 'syntax', id: 'optional', title: 'Fill it, ask it, open it' },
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
    { t: 'breakit', id: 'empty-value', title: 'Zoya\'s mark', say: 'Zoya is not in the list, so it should print 0.' },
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
  title: 'ranges: steps joined by a pipe',
  summary: 'Say what should happen to each item. The work waits until you ask.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-uti-ranges', caption: 'Ask for 4. Now the pipe has to look further.' },
    { t: 'syntax', id: 'views', title: 'Read it from left to right' },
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
    { t: 'breakit', id: 'into-vector', title: 'Keep the result', say: 'It should print 2.' },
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
