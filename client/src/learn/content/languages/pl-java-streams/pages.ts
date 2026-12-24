import type { Page } from '@/learn/types'

/* Streams and Optional: the shared words. The Java is in in/java.ts. */

const collect: Page = {
  id: 'collect',
  title: 'Into groups',
  summary: 'collect ends a stream in a map.',
  blocks: [
    { t: 'viz', algo: 'pl-java-st-group', caption: 'Which words make a group with only one in it?' },
    { t: 'syntax', id: 'collectors', title: 'Four ways to end' },
    {
      t: 'lab',
      id: 'counting',
      title: 'Count in each group',
      ask: {
        q: 'fig, egg and plum are grouped by length, with `counting()`. What is printed?',
        options: ['{3=[fig, egg], 4=[plum]}', '{3=2, 4=1}', '{fig=3, egg=3, plum=4}'],
        miss: ['That is groupingBy alone. The second argument replaces the lists.', '', 'The key is the length, not the word.'],
        answer: 1,
        why: 'The second collector says what to do with each group. Here: count it.',
      },
    },
    { t: 'breakit', id: 'same-key', title: 'The length of each word', say: 'It should print {tea=3, egg=3}.' },
    { t: 'arrange', id: 'join', title: 'One line of names', goal: 'Drop the short names, and join the others: Meera, Priya.' },
    {
      t: 'make',
      id: 'totals',
      title: 'Sales by city',
      task: 'The program reads sales: a city and an amount. Print `city total`, one line per city, **in alphabetical order**. Use one stream.',
      tests: [
        { input: 'pune 10 agra 5 pune 7\n', output: 'agra 5\npune 17\n' },
        { input: 'delhi 1 delhi 1\n', output: 'delhi 2\n' },
        { input: 'pune 3 agra 4 goa 5\n', output: 'agra 4\ngoa 5\npune 3\n' },
      ],
      hints: ['groupingBy can take three things: the key, the kind of map, and what to do with each group.', 'The kind of map is `TreeMap::new`. The last one is `Collectors.summingInt(Sale::amount)`.', '`sales.stream().collect(Collectors.groupingBy(Sale::city, TreeMap::new, Collectors.summingInt(Sale::amount)))`'],
      slips: [
        { id: 'counts', out: ['agra 1\npune 2\n', 'delhi 2\n', 'agra 1\ngoa 1\npune 1\n'], say: 'This is the number of sales. Add up their amounts instead of counting them.' },
        { id: 'last-one', out: ['agra 5\npune 7\n', 'delhi 1\n', 'agra 4\ngoa 5\npune 3\n'], say: 'Only the last sale of each city is left. They need to be added.' },
        { id: 'hash-order', out: ['agra 5\npune 17\n', 'delhi 2\n', 'goa 5\nagra 4\npune 3\n'], say: 'The sums are right, the order is not. Without a kind of map, groupingBy makes a HashMap, and that has no order.' },
      ],
    },
    { t: 'check', ids: ['st-co-match', 'st-co-two', 'st-co-list'] },
    {
      t: 'deeper',
      title: 'More collectors',
      blocks: [
        {
          t: 'md',
          md: `Collectors fit into each other: \`groupingBy(City::state, mapping(City::name, joining(", ")))\` gives one line of names per state. \`partitioningBy\` makes exactly two groups, true and false, even if one is empty.

\`toList()\` on the stream gives a list you can't change. Need one you can? \`collect(Collectors.toCollection(ArrayList::new))\`.

Read more: Bloch, *Effective Java*, Item 46. The [Collectors API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html).`,
        },
      ],
    },
  ],
}

const one: Page = {
  id: 'one-pass',
  title: 'One at a time',
  summary: 'What runs when, and only once.',
  blocks: [
    { t: 'viz', algo: 'pl-java-st-one', caption: 'Now set sorted to yes. Who is printed first, and when?' },
    { t: 'syntax', id: 'infinite', title: 'Streams without an end' },
    {
      t: 'lab',
      id: 'peek',
      title: 'Who gets looked at?',
      ask: {
        q: 'peek prints each item that comes by. How many of 1, 2, 3, 4, 5 does it print here?',
        options: ['All 5', '3', 'None'],
        miss: ['findFirst has what it wants long before.', '', 'findFirst starts the stream, so some have to come.'],
        answer: 1,
        why: '3 is the first above 2. findFirst takes it, and nobody asks for 4 and 5.',
      },
    },
    { t: 'breakit', id: 'twice', title: 'Count, then print', say: 'It should print 2, then [7, 9].' },
    { t: 'arrange', id: 'doubling', title: 'Powers of two', goal: 'Print the first five powers of two above 10: [16, 32, 64, 128, 256].' },
    {
      t: 'make',
      id: 'primes',
      title: 'The first primes',
      task: 'Read `n` and `from`. Print the first n **prime numbers** that are `from` or larger, one per line. `isPrime` is there.',
      tests: [
        { input: '3 1\n', output: '2\n3\n5\n' },
        { input: '2 11\n', output: '11\n13\n' },
        { input: '1 24\n', output: '29\n' },
      ],
      hints: ['Start an endless stream: `IntStream.iterate(from, x -> x + 1)`.', 'First keep the primes, then take n of them.', '`.filter(Main::isPrime).limit(n).forEach(System.out::println);`'],
      slips: [
        { id: 'limit-first', out: ['2\n3\n', '11\n', ''], say: 'limit comes too early: it takes n numbers, and only some of those are prime.' },
        { id: 'after-from', out: ['2\n3\n5\n', '13\n17\n', '29\n'], say: '11 is prime, and it is not smaller than 11. It should be in the list.' },
      ],
    },
    { t: 'check', ids: ['st-on-order', 'st-on-lazy', 'st-on-store'] },
    {
      t: 'deeper',
      title: 'Loop or stream? And parallel?',
      blocks: [
        {
          t: 'md',
          md: `Take a stream when you pick, change and collect. Take a loop when you need \`break\` in the middle, change a variable outside, or call something with a checked exception.

\`.parallel()\` splits the work over the cores. It pays only for a lot of pure computing on data that is easy to cut, such as an array. For short lists it is slower. Measure before you use it.

Read more: Bloch, *Effective Java*, Items 45 and 48. The [package description of java.util.stream](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html) is short and good.`,
        },
      ],
    },
  ],
}

const flatten: Page = {
  id: 'flat-map',
  title: 'Lists inside lists',
  summary: 'flatMap opens them all.',
  blocks: [
    { t: 'viz', algo: 'pl-java-st-flat', caption: 'Leave one order empty: tea / / milk.' },
    { t: 'syntax', id: 'flat', title: 'One to many' },
    {
      t: 'lab',
      id: 'map-or-flat',
      title: 'map or flatMap?',
      ask: {
        q: 'Two lines: "to be" and "or not". Each is split into words. How many items come out of map, and how many of flatMap?',
        options: ['2 4', '4 4', '4 2'],
        miss: ['', 'map gives one thing per line: an array.', 'The other way round.'],
        answer: 0,
        why: 'map gives two arrays. flatMap empties both into the stream: four words.',
      },
    },
    { t: 'breakit', id: 'chars', title: 'Letter by letter', say: 'It should print [a, b, c].' },
    {
      t: 'make',
      id: 'vocabulary',
      title: 'All different words',
      task: 'The program reads lines of text. Print **every different word once**, in alphabetical order, one per line. Upper and lower case count as the same: print them small.',
      tests: [
        { input: 'To be or\nnot to be\n', output: 'be\nnot\nor\nto\n' },
        { input: 'Tea tea TEA\n', output: 'tea\n' },
        { input: 'b a\na c\n', output: 'a\nb\nc\n' },
      ],
      hints: ['Each line gives many words: that is flatMap.', '`.flatMap(l -> Arrays.stream(l.split(" ")))`, then make them small.', 'Then `.distinct().sorted().forEach(System.out::println);`'],
      slips: [
        { id: 'case', out: ['To\nbe\nnot\nor\nto\n', 'TEA\nTea\ntea\n', 'a\nb\nc\n'], say: 'To and to count as two words here. Make them small before distinct.' },
        { id: 'repeated', out: ['be\nbe\nnot\nor\nto\nto\n', 'tea\ntea\ntea\n', 'a\na\nb\nc\n'], say: 'Words come more than once. One more stage takes care of that.' },
      ],
    },
    { t: 'check', ids: ['st-fl-which', 'st-fl-count', 'st-fl-int'] },
  ],
}

const optional: Page = {
  id: 'optional',
  title: 'Maybe nothing: Optional',
  summary: 'A result that says: I may be empty.',
  blocks: [
    { t: 'viz', algo: 'pl-java-st-maybe', caption: 'Ask for more than 100. Follow the empty box.' },
    { t: 'syntax', id: 'opt', title: 'Open the box safely' },
    {
      t: 'lab',
      id: 'eager',
      title: 'Is the spare one made?',
      ask: {
        q: 'The box holds Asha. Is `guest()` still called in `orElse(guest())`?',
        options: ['No, the box is full', 'Yes, but its result is not used', 'Yes, and it prints Guest'],
        miss: ['Java works out arguments before the call. orElse has no say in that.', '', 'The value in the box wins. Asha is printed.'],
        answer: 1,
        why: 'guest() is an argument, so it always runs. `orElseGet(() -> guest())` runs only for an empty box.',
      },
    },
    { t: 'breakit', id: 'get', title: 'Who has more than 90?', say: 'Nobody has, so it should print nobody.' },
    {
      t: 'make',
      id: 'first-with',
      title: 'The first name with …',
      task: 'The program reads a line of names, then some starts of names. For each, print the **first name that starts with it**, in capitals. If there is none, print `-`.',
      tests: [
        { input: 'meera ravi rahul\nra m z\n', output: 'RAVI\nMEERA\n-\n' },
        { input: 'asha\na as ash b\n', output: 'ASHA\nASHA\nASHA\n-\n' },
        { input: 'dev devi\ndevi\n', output: 'DEVI\n' },
      ],
      hints: ['`names.stream().filter(n -> n.startsWith(start)).findFirst()` gives an Optional.', 'Work on it while it is in the box: `.map(String::toUpperCase)`.', 'Open it at the very end, with `.orElse("-")`.'],
      slips: [
        { id: 'last-match', out: ['RAHUL\nMEERA\n-\n', 'ASHA\nASHA\nASHA\n-\n', 'DEVI\n'], say: 'ra gives the last match, not the first. findFirst stops at the first one.' },
        { id: 'small', out: ['ravi\nmeera\n-\n', 'asha\nasha\nasha\n-\n', 'devi\n'], say: 'Right names, but in small letters. map can change what is in the box.' },
      ],
    },
    { t: 'check', ids: ['st-op-null', 'st-op-where', 'st-op-if'] },
    {
      t: 'deeper',
      title: 'Where Optional belongs',
      blocks: [
        {
          t: 'md',
          md: `Use it as the **result of a method** that may find nothing. Then nobody can forget the empty case.

Don't use it for fields or parameters, and never for a list: an empty list already says "nothing". And never write \`Optional<…> x = null\`.

For numbers there are OptionalInt, OptionalLong and OptionalDouble: \`IntStream.max()\` gives one.

Read more: Bloch, *Effective Java*, Item 55. The [Optional API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [collect, one, flatten, optional]
