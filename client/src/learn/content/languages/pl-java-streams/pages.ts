import type { Page } from '@/learn/types'

/* Streams and Optional: the shared words. The Java is in in/java.ts. */

const collect: Page = {
  id: 'collect',
  title: 'Into groups',
  summary: 'collect ends a stream in a map.',
  blocks: [
    {
      t: 'start',
      title: 'One bag for each town',
      scene: 'At a post office, letters are sorted into bags, one for each town. Nobody plans the bags. A town’s first letter opens its bag.',
      before: 'With a loop, you make the map, look for the group, make its list, and add.',
      trouble: 'Four lines of housekeeping around one idea, and the idea is hard to see.',
      idea: 'Say only **what is written on the bag**. The bags are opened, filled and handed to you.',
      like: [
        ['mail', 'The letters, one after another', 'the stream'],
        ['tag', 'The town on the letter', 'the function in `groupingBy`'],
        ['bag', 'The bag of one town', 'one key, with its list'],
      ],
      terms: [
        ['Stream', 'Items passing by one after another. It stores nothing.'],
        ['Collector', 'What gathers them at the end: a list, one text, or groups.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-st-story-post', caption: 'Send every letter to the same town. How many bags are opened?' },
    {
      t: 'reason',
      steps: [
        ['What do I look at on each letter?', 'Only the town. It decides which bag the letter goes into.'],
        ['Do I need to know the towns beforehand?', 'No. The first letter for a town opens the bag, the next ones find it there.'],
        ['Which part of this is always the same?', 'Look for the bag, open it if it is missing, put the letter in. It is the same for towns, months and prices.'],
        ['And what changes?', 'What is written on the bag. And sometimes what I want of each bag: all letters, or only how many.'],
        ['Can I say only that?', 'Yes: `groupingBy` takes the label, and Java does the rest. What gathers the items at the end is a **collector**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-st-group', caption: 'Which words make a group with only one in it?' },
    { t: 'syntax', id: 'collectors', title: 'Four ways to end' },
    {
      t: 'recipe',
      title: 'How to group',
      steps: [
        ['Start the stream: `words.stream()`.', 'The list stays as it is. The stream only reads it.'],
        ['Say the label: `groupingBy(String::length)`.', 'It is asked once per item, and the answer is the key.'],
        ['Say what to do with each group, such as `counting()`.', 'Without it, each group is a list.'],
        ['Order matters? Add `TreeMap::new` in the middle.', 'Otherwise, you get the order of a HashMap.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three words, two bags',
      goal: 'Count the words of each length.',
      lab: 'counting',
      rows: [
        { do: 'fig passes by. Its label is 3: a new group.', now: { groups: '{3=1}' } },
        { do: 'egg has the label 3 too. The group counts one more.', now: { groups: '{3=2}' } },
        { do: 'plum has the label 4: another group.', now: { groups: '{3=2, 4=1}' } },
        { do: 'The stream has ended, and collect hands out the map.', now: { groups: '{3=2, 4=1}' }, out: '{3=2, 4=1}' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'By first letter',
          ask: 'The words are ant, bee, ape. You group them with `w -> w.charAt(0)`. What is in the map?',
          work: ['ant: the label is a, so a new list.', 'bee: the label is b, another new list.', 'ape: a again, into the first list.'],
          answer: 'a leads to ant and ape, b leads to bee.',
        },
        {
          title: 'Passed or not',
          ask: 'The marks are 35, 80, 62. You want two groups: 40 or more, and the rest. What is the label?',
          work: ['The label may be any value, even a yes or a no.', '`m -> m >= 40` gives false, true, true.'],
          answer: 'false leads to 35, true to 80 and 62. There is a ready one for this: `partitioningBy`.',
        },
        {
          title: 'All alike',
          ask: 'In the animation, take `tea egg fig`. How many groups?',
          algo: 'pl-java-st-group',
          input: { s: 'tea egg fig' },
          answer: 'One: all have three letters. The map then has a single key.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reports', 'Sales per month, marks per class, visits per page.'],
        ['One line of text', '`Collectors.joining(", ")` puts the commas in between, and none at the end.'],
      ],
      avoid: [
        'One plain total: `mapToInt(…).sum()` is enough.',
        'You change something outside while it runs. Then write a loop.',
      ],
    },
    { t: 'breakit', id: 'same-key', title: 'The length of each word', say: 'It should print {tea=3, egg=3}.' },
    {
      t: 'recap',
      mistakes: [
        ['You expect an empty group for a length nobody has.', 'The key is missing, and `get` gives null.', 'Ask with `getOrDefault`.'],
        ['You add to the list from `toList()`.', 'An UnsupportedOperationException.', 'Copy it: `new ArrayList<>(xs)`.'],
      ],
      points: [
        'Label in, map out.',
        'The second collector says what happens in each group.',
        'Nothing is changed in the old list.',
      ],
    },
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
    {
      t: 'start',
      title: 'One orange at a time',
      scene: 'A juice stall doesn’t press the whole sack in the morning. A customer comes, and one orange is pressed. No customer, no work.',
      before: 'Three loops, one after another: first filter all, then change all, then take the first.',
      trouble: 'A thousand items are worked on, for the sake of one.',
      idea: 'The **end** of the chain asks for an item. Only then does one walk through all the steps.',
      like: [
        ['person', 'The customer', 'the end: `findFirst`, `toList`, `sum`'],
        ['steps', 'Wash, cut, press', '`filter`, `map`'],
        ['bag', 'The sack', 'the source: a list, or `iterate`'],
      ],
      terms: [
        ['Lazy', 'Nothing is done before somebody asks for it.'],
        ['End of a stream', 'The call that asks for the items, and gives a result.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-st-story-juice', caption: 'Set the customers to 0. How much work is done then?' },
    {
      t: 'reason',
      steps: [
        ['How would I work with a whole sack?', 'Wash all, then cut all, then press all. It is easy to plan, and all of it is done before anyone comes.'],
        ['What if only one customer comes?', 'Then nearly all the work was for nothing. The oranges are cut, and nobody wants them.'],
        ['Who knows how much is needed?', 'The one at the end: the customer. So the work should start there, not at the sack.'],
        ['What does that change?', 'One orange goes through all the steps, and only then the next one. If nobody asks, nothing happens.'],
        ['What do I call this?', 'Working only when asked is called **lazy**. The steps of a stream are only a plan, until its end asks for an item.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-st-one', caption: 'Now set sorted to yes. Who is printed first, and when?' },
    { t: 'syntax', id: 'infinite', title: 'Streams without an end' },
    {
      t: 'recipe',
      title: 'How to read a chain',
      steps: [
        ['Look at the end first.', 'It decides how many items are needed at all.'],
        ['Follow one item through all the steps.', 'Items walk through one by one, not step by step.'],
        ['For an endless source, add `limit` or `takeWhile`.', 'Otherwise the end never comes.'],
        ['Need the items twice? Make a second stream.', 'A stream runs only once.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Who was looked at?',
      goal: 'Find the first number above 2, and watch each item walk by.',
      lab: 'peek',
      rows: [
        { do: 'findFirst asks for an item. 1 comes, and is not above 2.', now: { x: '1' }, out: 'saw 1' },
        { do: 'It asks again. 2 comes, and fails too.', now: { x: '2' }, out: 'saw 2' },
        { do: '3 comes, and passes the filter.', now: { x: '3' }, out: 'saw 3' },
        { do: 'findFirst has what it wants. 4 and 5 were never touched.', now: { first: '3' }, out: 'first: 3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How many are looked at?',
          ask: 'A stream has 1 to 1000. `filter(x -> x > 3).limit(2)`. Which numbers does the filter see?',
          work: ['1, 2 and 3 are refused, one after another.', '4 passes: that is one.', '5 passes: that is two, and `limit` is content.'],
          answer: '1 to 5. The other 995 are never touched.',
        },
        {
          title: 'Nobody asks',
          ask: 'A line ends in `.map(x -> x * 2)`, and nothing follows. What is calculated?',
          work: ['`map` only adds a step to the plan.', 'There is no end that asks for an item.'],
          answer: 'Nothing at all. No error either. The end is missing, such as `toList()`.',
        },
        {
          title: 'One that waits for all',
          ask: 'In the animation, set sorted to `yes`. When is the first number printed?',
          algo: 'pl-java-st-one',
          input: { s: 'yes' },
          answer: 'After all have come. Nobody can say which is the smallest before the last one is there.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Large files', '`Files.lines` reads line by line, as far as you ask. The whole file never sits in memory.'],
        ['Search', '`anyMatch` stops at the first hit.'],
      ],
      avoid: [
        'Steps that change things outside. What nobody asks for never runs.',
        '`sorted` in the middle: it has to wait for all items.',
      ],
    },
    { t: 'breakit', id: 'twice', title: 'Count, then print', say: 'It should print 2, then [7, 9].' },
    {
      t: 'recap',
      mistakes: [
        ['You write only `stream().map(…)`, without an end.', 'Nothing happens at all, and no error comes.', 'Add an end, such as `toList()`.'],
        ['You write `filter` for an endless stream of growing numbers.', 'It searches on for ever.', '`takeWhile` stops at the first that fails.'],
      ],
      points: [
        'The end asks, then an item walks.',
        'One item goes through all steps before the next one starts.',
        'A stream runs once.',
      ],
    },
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
    {
      t: 'start',
      title: 'Empty all the bags',
      scene: 'Three friends come from the market, each with a bag. You want to know what there is to cook with. So you empty all bags onto one table.',
      before: 'With loops: one loop over the bags, a second one inside over the things, and a list to add to.',
      trouble: 'With `map` alone, you get a list of bags, not a list of things.',
      idea: 'Each item becomes **many**, and all of them stand in **one row**.',
      like: [
        ['bag', 'One shopping bag', 'one item that holds a list'],
        ['cart', 'Emptying it', 'the function that gives a stream'],
        ['table', 'The table', 'the one stream that comes out'],
      ],
      terms: [
        ['Nested', 'A list inside a list.'],
        ['Flat', 'No lists inside, only the items.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-st-story-bags', caption: 'The second bag is empty. Where do you see that on the table?' },
    {
      t: 'reason',
      steps: [
        ['What do I have?', 'Three bags. If I ask what there is, the honest answer is: three bags.'],
        ['What do I want?', 'The things inside them, in one row. The bags are only in my way.'],
        ['What does one bag turn into?', 'Into several things. Or one thing, or none, if it is empty.'],
        ['Why isn’t map enough?', '`map` puts exactly one thing in the place of each bag. That could be a list, and then I have three lists.'],
        ['So what is missing?', 'Tipping them all out onto one table. Changing each one, and then taking the borders away, is **flatMap**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-st-flat', caption: 'Leave one order empty: tea / / milk.' },
    { t: 'syntax', id: 'flat', title: 'One to many' },
    {
      t: 'recipe',
      title: 'map or flatMap?',
      steps: [
        ['Ask: what does one item become?', 'One thing, or several?'],
        ['One thing: `map`.', 'As many come out as went in.'],
        ['Several: `flatMap`, and give a stream for each.', 'Java joins the streams into one, in order.'],
        ['Double ones on the table? Add `distinct()`.', 'It lets each one through only once.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Lines, or words?',
      goal: 'Count what comes out of map, and what comes out of flatMap.',
      lab: 'map-or-flat',
      rows: [
        { do: 'Two lines go in.', now: { lines: '[to be, or not]' } },
        { do: 'map: each line becomes one array. Two arrays come out.', now: { a: '2' } },
        { do: 'flatMap: “to be” becomes the words to and be, on the table.', now: { table: 'to, be' } },
        { do: '“or not” adds or and not. Four words in one row.', now: { table: 'to, be, or, not', b: '4' } },
        { do: 'Print both counts.', now: { a: '2', b: '4' }, out: '2 4' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'All pupils of a school',
          ask: 'A school has classes, each class has a list of pupils. You want one list of all pupils.',
          work: ['One class becomes many pupils.', 'So `flatMap`, with a stream of the pupils for each class.'],
          answer: '`classes.stream().flatMap(c -> c.pupils().stream()).toList()`.',
        },
        {
          title: 'Names of the classes',
          ask: 'From the same school you want the names of the classes. `map` or `flatMap`?',
          work: ['One class has one name.', 'As many come out as went in.'],
          answer: '`map`. There is nothing to tip out.',
        },
        {
          title: 'An empty order',
          ask: 'In the animation, leave the middle order empty. What comes out for it?',
          algo: 'pl-java-st-flat',
          input: { s: 'tea / / milk' },
          answer: 'Nothing, not even a gap. Two items are left, side by side.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Words of a text', 'Each line becomes its words.'],
        ['Orders of a shop', 'All items of all orders, to count what sells best.'],
        ['Nothing or one', 'A function that gives an empty stream makes its item disappear.'],
      ],
      avoid: [
        'One to one: that is `map`.',
      ],
    },
    { t: 'breakit', id: 'chars', title: 'Letter by letter', say: 'It should print [a, b, c].' },
    {
      t: 'recap',
      mistakes: [
        ['You write `flatMap(l -> l.split(" "))`.', 'It does not compile: an array is no stream.', '`Arrays.stream(l.split(" "))`.'],
        ['You need to know which bag a thing came from.', 'After flatMap, that is lost.', 'Join both inside, before they leave the bag.'],
      ],
      points: [
        'map: one becomes one.',
        'flatMap: one becomes none, one or many.',
        'The function must give a stream.',
      ],
    },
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
    {
      t: 'start',
      title: 'This parcel may be empty',
      scene: 'You ask a friend for the number of a plumber. Perhaps there is none. A note that says “maybe nothing in here” makes you look first.',
      before: 'A method that found nothing gave back null. Its type did not say so.',
      trouble: 'Whoever forgot to check got a NullPointerException, often far away. Tony Hoare, who invented null, called it his billion-dollar mistake in 2009.',
      idea: 'Put the answer into a **box that may be empty**. The type itself now tells you to look.',
      like: [
        ['parcel', 'The box, full or empty', '`Optional<User>`'],
        ['question', 'And if it is empty?', '`orElse("nobody")`'],
        ['wrench', 'Work on what is inside', '`map(User::name)`'],
      ],
      terms: [
        ['null', 'A reference that leads to no object.'],
        ['Optional', 'A box with one value, or with none. It is never null itself.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What can my friend answer?', 'Here is the number. Or: I don’t know any. Both are normal answers, and I should be ready for both.'],
        ['What does Java do with “I don’t know”?', 'For a long time it was null. That looks like any other answer, until somebody uses it.'],
        ['Why do people forget to check?', 'Because nothing reminds them. The type says User, and not: a User, perhaps.'],
        ['Where should the “perhaps” stand?', 'In the type itself. Then I can’t get at the user without saying what happens if there is none.'],
        ['What does that look like?', 'A box that holds one value or none, and that I have to open: an **Optional**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-st-maybe', caption: 'Ask for more than 100. Follow the empty box.' },
    { t: 'syntax', id: 'opt', title: 'Open the box safely' },
    {
      t: 'recipe',
      title: 'How to open the box',
      steps: [
        ['Work on it while it is closed: `box.map(User::name)`.', 'If it is empty, nothing happens, and it stays empty.'],
        ['Open it with a spare: `orElse("nobody")`.', 'Then you always hold a value.'],
        ['The spare takes work to make? `orElseGet(() -> …)`.', 'It is made only if it is needed.'],
        ['Must it be there? `orElseThrow()`.', 'Then an empty box stops the program right here.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Who made a guest?',
      goal: 'Open a full box twice, and see when the spare is made.',
      lab: 'eager',
      rows: [
        { do: 'The box holds Asha.', now: { user: 'Asha' } },
        { do: '`orElse(guest())`: Java works out the argument first, needed or not.', now: { user: 'Asha' }, out: 'making a guest' },
        { do: 'The box is full, so the guest is thrown away.', now: { user: 'Asha' }, out: 'Asha' },
        { do: '`orElseGet` gets only the recipe. The box is full, so nobody runs it.', now: { user: 'Asha' }, out: 'Asha' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A nickname',
          ask: 'Some users have a nickname, others don’t. How do you greet each one in one line?',
          work: ['The nickname is a box that may be empty.', 'If it is empty, take the normal name.'],
          answer: '`user.nickname().orElse(user.name())`. Nobody is greeted as null.',
        },
        {
          title: 'Two steps on a closed box',
          ask: 'The box holds `" asha "`. What does `box.map(String::strip)`, then `.map(String::length)`, then `.orElse(0)` give?',
          work: ['The first map takes the spaces off: asha.', 'The second one gives its length: 4.', 'The box is full, so the spare 0 isn’t needed.'],
          answer: '4. With an empty box, both steps are left out, and it is 0.',
        },
        {
          title: 'Nothing fits',
          ask: 'In the animation, ask for more than 100. Where does the empty box go?',
          algo: 'pl-java-st-maybe',
          input: { x: '100' },
          answer: 'Through every step, still empty. Only at the end does the spare take its place.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Results of a search', '`findFirst`, `max` and `min` of a stream all give an Optional: there may be none.'],
        ['Your own look-ups', '`findUser(id)` tells every caller that the user may be missing.'],
      ],
      avoid: [
        'Lists: an empty list already says “nothing”.',
        'Fields and parameters. It was made for results.',
      ],
    },
    { t: 'breakit', id: 'get', title: 'Who has more than 90?', say: 'Nobody has, so it should print nobody.' },
    {
      t: 'recap',
      mistakes: [
        ['You write `Optional.of(x)`, and x is null.', 'A NullPointerException.', '`Optional.ofNullable(x)`.'],
        ['You write `if (box.isPresent()) … box.get()`.', 'It works, but it is the old null check in new clothes.', '`map` and `orElse`, or `ifPresent`.'],
      ],
      points: [
        'The type says: there may be nothing.',
        '`orElse` always makes the spare, `orElseGet` only if needed.',
        'For results, not for fields.',
      ],
    },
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
