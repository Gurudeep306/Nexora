import type { Page } from '@/learn/types'

/* The collections family tree: the shared words. The Java is in in/java.ts. */

const family: Page = {
  id: 'family',
  title: 'Four families',
  summary: 'List, Set, Queue, and Map beside them.',
  blocks: [
    {
      t: 'opening',
      title: 'What this part is for',
      points: [
        ['book', 'What you can do already', 'Variables, loops, methods and arrays: you can write a whole program.'],
        ['question', 'What is missing', 'Real programs keep thousands of things, are written by many people, and run for years. Arrays and loops alone get in the way.'],
        ['flag', 'Why Java was made', 'Sun Microsystems began it in 1991 for small devices of many kinds. One program had to run on all of them.'],
        ['shield', 'What it is good at', 'Large programs that last. The compiler finds many mistakes before anything runs, and old programs still work.'],
        ['puzzle', 'What is different here', 'Almost everything is an object of some class, and the library that comes with Java is huge.'],
      ],
      stops: [
        ['Library', 'You can pick the right collection, sort it, and ask it questions in one line.'],
        ['Types and OOP', 'You can build your own types, and let the compiler guard them.'],
        ['Only in Java', 'You know what the JVM does with your program, with errors and with threads.'],
      ],
    },
    {
      t: 'start',
      title: 'Four needs, four families',
      scene: 'A tea stall notes each sale: tea, milk, tea. How many sales were there? How many different things? Who is next? What does milk cost?',
      before: 'Java’s first version had arrays, `Vector` and `Hashtable`. Each library added its own kinds of list.',
      trouble: 'Different names for the same job. Code written for one kind did not fit the others.',
      idea: 'First ask what you **need** from the data. Then pick the family that is made for it.',
      like: [
        ['ordered', 'A row of seats, each with a number', '`List`: items by position'],
        ['people', 'A guest list: each guest once', '`Set`: no repeats'],
        ['ticket', 'The line at a counter', '`Queue`: first in, first out'],
        ['phone', 'A phone book', '`Map`: from a key to its value'],
      ],
      terms: [
        ['Collection', 'One object that holds many others.'],
        ['Key and value', 'What you look up, and what you find there.'],
        ['Interface', 'A list of what an object can do. The class behind it does the work.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-col-story-stall', caption: 'The same sales, and two different answers. Sell only tea, and look again.' },
    {
      t: 'reason',
      steps: [
        ['What will I ask later?', 'Four things: how many sales, which different things, who is next, and what one thing costs.'],
        ['Can one notebook answer them all?', 'A list of all sales could. But for each question I would have to read it from top to bottom.'],
        ['What does each question need?', 'All sales in order. Each thing once. Who came first. And a price, found by its name.'],
        ['So what do I decide first?', 'Not what I store, but what I will ask. The same tea can stand in a list, in a set or in a map.'],
        ['Does somebody have to build these four?', 'No. Java brings them: **List, Set, Queue and Map**, and at least one ready class for each.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-col-tree', caption: 'Try all four needs. Most programs get by with these four classes.' },
    { t: 'syntax', id: 'four', title: 'One of each' },
    {
      t: 'recipe',
      title: 'How to choose, and why',
      steps: [
        ['Ask how you will look things up.', 'The need decides, not the kind of data.'],
        ['By key? Take a Map. Each once? A Set.', 'They find an item without walking through all of them.'],
        ['Next in line? A Queue. Otherwise, a List.', 'A List keeps everything in order, so it is the safe first choice.'],
        ['Write the interface on the left, the class after `new`.', 'Then you can change the class later in one place.'],
      ],
    },
    {
      t: 'lab',
      id: 'same-adds',
      title: 'The same three adds',
      ask: {
        q: 'tea, milk and tea go into a list and into a set. Which sizes are printed?',
        options: ['3 3', '3 2', '2 2'],
        miss: ['The set has tea already when it comes again.', '', 'A list takes everything, repeats too.'],
        answer: 1,
        why: 'The list keeps all three. The set turns the second tea away.',
      },
    },
    {
      t: 'worked',
      title: 'One day at the tea stall',
      goal: 'Put the same three sales into a list and a set, and count both.',
      lab: 'same-adds',
      rows: [
        { do: 'Make a list and a set. Both are empty.', now: { list: '[]', set: '{}' } },
        { do: 'tea comes. Both take it.', now: { list: '[tea]', set: '{tea}' } },
        { do: 'milk comes. It is new for both.', now: { list: '[tea, milk]', set: '{tea, milk}' } },
        { do: 'tea again. The list takes it. The set has it already, and stays as it is.', now: { list: '[tea, milk, tea]', set: '{tea, milk}' } },
        { do: 'Print the two sizes: three sales, two different things.', now: { list: '[tea, milk, tea]', set: '{tea, milk}' }, out: '3 2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Seats on a bus',
          ask: 'You store who sits on seat 1, 2, 3 and so on. Which family?',
          work: ['You will ask: who sits on seat 12?', 'A seat number is a position, and the order matters.', 'Two people may have the same name, so repeats must be allowed.'],
          answer: 'A `List`. `get(11)` is seat 12, because positions start at 0.',
        },
        {
          title: 'Who has voted?',
          ask: 'Nobody may vote twice. At the door you type the voter’s number. Which family?',
          work: ['You will ask only one thing: is this number there already?', 'The order of the voters plays no part.', 'Each number should be in there once.'],
          answer: 'A `Set`. `add` even answers: false means that the number was there.',
        },
        {
          title: 'Marks by roll number',
          ask: 'Teachers type a roll number, and want to see the marks. Which family?',
          work: ['Two things belong together: a number, and marks.', 'You ask with one, and want the other.'],
          answer: 'A `Map`, from roll number to marks.',
        },
        {
          title: 'Next in line',
          ask: 'In the animation, choose “next in line”. Which family, and which class?',
          algo: 'pl-java-col-tree',
          input: { s: 'next in line' },
          answer: 'A `Queue`, and usually an `ArrayDeque`.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The lines of a file', '`Files.readAllLines` gives a `List`: the order matters, and lines may repeat.'],
        ['The settings of your computer', '`System.getenv()` gives a `Map` from each name to its value.'],
        ['All time zones', '`ZoneId.getAvailableZoneIds()` gives a `Set`: each name once.'],
      ],
      avoid: [
        'A fixed number of plain ints: an `int[]` is smaller and faster.',
      ],
    },
    { t: 'breakit', id: 'walk-map', title: 'Who is how old?', say: 'It should print Asha 21.' },
    {
      t: 'recap',
      mistakes: [
        ['You call `add` on a map.', 'It does not compile: a map takes two things at once.', 'Write `put(key, value)`.'],
        ['You ask a set for its first item with `get(0)`.', 'It does not compile: a set has no positions.', 'If you need positions, take a List.'],
      ],
      points: [
        'List: order and positions. Set: each once. Queue: next in line. Map: by key.',
        'Start with ArrayList, HashSet, ArrayDeque and HashMap.',
        'List, Set and Queue are Collections. Map stands beside them.',
      ],
    },
    { t: 'arrange', id: 'guests', title: 'Who came?', goal: 'Asha rings twice. Print `true` for the first time, `false` for the second, then the number of guests, 1.' },
    {
      t: 'make',
      id: 'words',
      title: 'All, and different',
      task: 'Read words until the input ends. Print how many there are, then how many **different** ones.',
      tests: [
        { input: 'tea milk tea\n', output: '3 2\n' },
        { input: 'a a a a\n', output: '4 1\n' },
        { input: 'one two\n', output: '2 2\n' },
      ],
      hints: ['One collection keeps everything, another keeps each word once.', 'Add each word to a `List<String>` and to a `Set<String>`.', 'Then print `list.size()` and `set.size()`.'],
      slips: [
        { id: 'both-lists', out: ['3 3\n', '4 4\n', '2 2\n'], say: 'Both numbers count every word. Which family refuses what it already has?' },
        { id: 'swapped', out: ['2 3\n', '1 4\n', '2 2\n'], say: 'The right numbers in the wrong order. All words come first.' },
      ],
    },
    { t: 'check', ids: ['col-fa-map', 'col-fa-pick', 'col-fa-class'] },
    {
      t: 'deeper',
      title: 'Why Map stands alone',
      blocks: [
        {
          t: 'md',
          md: `A \`Collection\` holds single items: \`add(item)\`. A map needs two things at once, \`put(key, value)\`, so its methods don't fit. It can still be looked at as collections: \`map.keySet()\`, \`map.values()\` and \`map.entrySet()\`.

Since Java 21 there is a level in between, \`SequencedCollection\`: everything with a fixed order. It gives lists, deques and linked sets the same \`getFirst()\`, \`getLast()\` and \`reversed()\`.

Read more: Horstmann, *Core Java*, Volume I, the chapter on collections. The [overview of the collections framework](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html) in the official documentation.`,
        },
      ],
    },
  ],
}

const plug: Page = {
  id: 'interface',
  title: 'Say what, not how',
  summary: 'The interface on the left, the class on the right.',
  blocks: [
    {
      t: 'start',
      title: 'One socket for every charger',
      scene: 'Two friends keep the same shopping list: one in a notebook, one on loose cards. Do they hold the same items? You only read them out.',
      before: 'Without a shared name, you write the method once for each class: one for ArrayList, one for LinkedList.',
      trouble: 'The same lines twice. And whoever changes the class has to change every method that takes it.',
      idea: 'Ask for **what it can do**, not for how it is made. Then everything that can do it fits.',
      like: [
        ['plug', 'The shape of the socket', '`List`, the interface'],
        ['phone', 'The phone that is plugged in', '`ArrayList` or `LinkedList`, the class'],
        ['checked', 'Whatever fits gets power', 'a method that takes a `List`'],
      ],
      but: 'A socket is a thing. An interface is only a promise, which the compiler checks.',
      terms: [
        ['Class', 'The plan of an object: what it holds, and how it works.'],
        ['Implements', 'A class says: I can do all that this interface lists.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What do I do with the shopping list?', 'I read it out, item by item. I never look at how it is bound.'],
        ['So what do I need from it?', 'That it can give me the next item. A notebook can do that, and loose cards can too.'],
        ['What happens if I ask for a notebook?', 'Then a friend with cards is sent away, though the cards would do.'],
        ['Can I ask for the ability alone?', 'Yes, if it has a name that everyone knows. In Java, `List` is such a name: things in order, with positions.'],
        ['Who does the work, then?', 'Some class that says it can. I name what I need, the **interface**, and leave the class to whoever makes the object.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-col-plug', caption: 'Now hand over a HashSet.' },
    { t: 'syntax', id: 'declare', title: 'Two names in one line' },
    {
      t: 'recipe',
      title: 'How to declare it, and why',
      steps: [
        ['On the left, write the interface: `List<String>`.', 'The rest of the program sees only that.'],
        ['After `new`, write a class: `new ArrayList<>()`.', 'An interface has no code of its own, so something must do the work.'],
        ['In parameters, ask for the least you need.', 'The less you ask for, the more fits.'],
      ],
    },
    {
      t: 'lab',
      id: 'equal-lists',
      title: 'Two kinds of list',
      ask: {
        q: 'An ArrayList and a LinkedList hold the same items. What does a.equals(b) say?',
        options: ['false: they are different classes', 'It does not compile', 'true'],
        miss: ['Both are Lists, and a list is compared by its items.', 'equals takes any object.', ''],
        answer: 2,
        why: 'List promises: two lists are equal if they have the same items in the same order. The class plays no part.',
      },
    },
    {
      t: 'worked',
      title: 'Two lists, compared',
      goal: 'Find out if a notebook and a stack of cards hold the same items.',
      lab: 'equal-lists',
      rows: [
        { do: 'Make an ArrayList. The variable a is only a List.', now: { a: '[tea, milk]' } },
        { do: 'Make a LinkedList with the same items. b is a List too.', now: { a: '[tea, milk]', b: '[tea, milk]' } },
        { do: '`a.equals(b)` compares the items one by one: tea with tea, milk with milk.', now: { a: '[tea, milk]', b: '[tea, milk]' } },
        { do: 'All are equal, and both end here. The classes were never asked.', now: { a: '[tea, milk]', b: '[tea, milk]' }, out: 'true' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Any collection will do',
          ask: 'A method prints all items. Should it ask for an `ArrayList`, a `List` or a `Collection`?',
          work: ['It walks through the items, and does nothing else.', 'Every List and every Set can be walked.', 'The name for all of them is `Collection`.'],
          answer: 'A `Collection`. Ask for the least that is enough.',
        },
        {
          title: 'The third item',
          ask: 'Another method prints the third item. Is a `Collection` still enough?',
          work: ['The third one: that is a position.', 'A Set is a Collection, and it has no positions.', '`Collection` therefore has no `get`.'],
          answer: 'No. Ask for a `List`.',
        },
        {
          title: 'An ArrayList goes in',
          ask: 'In the animation, make an `ArrayList`. Does anything change for `show`?',
          algo: 'pl-java-col-plug',
          input: { s: 'ArrayList' },
          answer: 'Nothing. `show` asks for a List, and gets one.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Sorting', '`Collections.sort` is written once, and takes every kind of `List`.'],
        ['Starting another program', '`ProcessBuilder` takes its command as a `List<String>`. Which class, you choose.'],
      ],
      avoid: [
        'You need something that only the class has, such as `ensureCapacity`. Then name the class.',
      ],
    },
    { t: 'breakit', id: 'new-list', title: 'An empty shopping list', say: 'It should print [tea].' },
    {
      t: 'recap',
      mistakes: [
        ['You write `ArrayList<String>` as the parameter.', 'A call with a LinkedList or with `List.of(…)` does not compile.', 'Ask for `List<String>`.'],
        ['You call `getFirst()` on a `Collection`.', 'It does not compile, though the object could do it.', 'The type on the left decides. Ask for a `List`.'],
      ],
      points: [
        'Interface on the left, class after `new`.',
        'The type of the variable decides what you may call.',
        'Two Lists are equal if their items are, in the same order.',
      ],
    },
    {
      t: 'make',
      id: 'total',
      title: 'One method for both',
      task: 'main has the numbers in a list and in a set, and calls `total` for each. Finish `total`, so that it takes **both** and gives the sum.',
      tests: [
        { input: '5 3 5\n', output: '13 8\n' },
        { input: '2 2 2 2\n', output: '8 2\n' },
        { input: '7\n', output: '7 7\n' },
      ],
      hints: ['List and Set have a parent. Ask for that one.', 'The parameter is a `Collection<Integer> xs`.', 'Walk it with `for (int x : xs)` and add up. Every collection can be walked.'],
      slips: [
        { id: 'counts', out: ['3 2\n', '4 1\n', '1 1\n'], say: 'You counted the items. Add up their values.' },
        { id: 'last', out: ['5 5\n', '2 2\n', '7 7\n'], say: 'Only one item is left in the sum. Does `sum = x` keep what was there before?' },
      ],
    },
    { t: 'check', ids: ['col-in-left', 'col-in-method', 'col-in-swap'] },
    {
      t: 'deeper',
      title: 'How general should it be?',
      blocks: [
        {
          t: 'md',
          md: `Ask for the least you need. \`Collection\` if you only walk the items, \`List\` if you use positions, \`ArrayList\` almost never. Then callers are free to choose, and so are you, later.

The other way round, the name on the left decides what you may call. After \`List<String> xs = new LinkedList<>()\`, neither \`xs.push("tea")\` nor \`xs.poll()\` compiles. The object can do both, but List doesn’t promise them.

Read more: Bloch, *Effective Java*, Item 64: refer to objects by their interfaces.`,
        },
      ],
    },
  ],
}

const boxes: Page = {
  id: 'boxes',
  title: 'Numbers in boxes',
  summary: 'int outside, Integer inside.',
  blocks: [
    {
      t: 'start',
      title: 'A coin has to go into a box',
      scene: 'A courier takes parcels only. To send a single coin you put it into a small box, and the other side takes it out again.',
      before: 'Until 2004 you wrote it by hand: `new Integer(5)` to put a number in, `intValue()` to take it out.',
      trouble: 'A lot of text for one number. And two boxes with the same number are still two boxes.',
      idea: 'Collections hold only **objects**. So Java puts each int into an Integer for you, and takes it out again.',
      like: [
        ['coins', 'The coin', '`int`, the bare number'],
        ['parcel', 'The box around it', '`Integer`, the object'],
        ['truck', 'The courier who takes boxes only', '`List<Integer>`'],
      ],
      terms: [
        ['Primitive', 'A bare value such as int, double or boolean. It is no object.'],
        ['Boxing', 'Putting a primitive into its object. Unboxing takes it out.'],
        ['Reference', 'The way to an object. A list holds references, not the objects.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What does a courier accept?', 'Parcels. A thing with a shape that can be carried, stacked and handed over.'],
        ['And what does a collection accept?', 'Objects. It keeps the way to each object, not the object itself.'],
        ['Is an int an object?', 'No. It is just a number, with nothing around it. So a list has no way to it that it could keep.'],
        ['Then how do numbers get into lists?', 'As with the coin: put the number into a small object, and keep that.'],
        ['Do I have to do this by hand?', 'Not any more. Java packs an int into an `Integer`, and unpacks it, by itself: **boxing** and unboxing.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-col-box', caption: 'Try 127, then 128.' },
    { t: 'syntax', id: 'boxing', title: 'In and out of the box' },
    {
      t: 'recipe',
      title: 'How to work with numbers in a list',
      steps: [
        ['Declare `List<Integer>`.', '`List<int>` is refused: an int is no object.'],
        ['Add and read as if they were ints.', 'Java puts in the boxing for you.'],
        ['Compare with `equals`, never with `==`.', '`==` asks if it is the same box, not the same number.'],
        ['Take the number out first if you calculate: `int n = xs.get(0)`.', 'With an int, `==` compares numbers again.'],
      ],
    },
    {
      t: 'lab',
      id: 'two-ways',
      title: 'Two hundreds, two thousands',
      ask: {
        q: 'The list holds 100, 100, 1000, 1000. What do the two == say?',
        options: ['true true', 'true false', 'false false'],
        miss: ['The two 1000s sit in two different boxes.', '', '100 is small: Java hands out the same box twice.'],
        answer: 1,
        why: 'Boxes for −128 to 127 are shared. All others are made new, and == compares boxes.',
      },
    },
    {
      t: 'worked',
      title: 'The same list, box by box',
      goal: 'Compare two hundreds and two thousands, by box and by number.',
      lab: 'two-ways',
      rows: [
        { do: 'Four numbers go in. The two 100s share one ready-made box, each 1000 gets its own.', now: { xs: '[100, 100, 1000, 1000]' } },
        { do: '`==` on the two 100s: the same box.', out: 'true' },
        { do: '`==` on the two 1000s: two boxes, so no.', out: 'false' },
        { do: '`equals` on the two 1000s looks inside: the same number.', out: 'true' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Follow the boxes',
          ask: 'The list `xs` holds 4. What happens in `int y = xs.get(0) + 1`?',
          work: ['`get(0)` hands over an Integer: the box with 4.', 'A box can’t be added to, so Java takes the 4 out.', '4 + 1 is 5, a plain int again, and it goes into y.'],
          answer: 'Out of the box, then add. y is 5, and the list still holds 4.',
        },
        {
          title: 'A price that nobody knows',
          ask: 'A price may be unknown. Is an `int` enough, or do you need an `Integer`?',
          work: ['An int always holds a number. 0 would mean: it is free.', 'An Integer is an object, so the variable may also hold null.'],
          answer: 'An `Integer` can say “unknown”. But ask for null before you calculate with it.',
        },
        {
          title: 'The last shared box',
          ask: 'In the animation, take 127, not 1000. How many boxes are there?',
          algo: 'pl-java-col-box',
          input: { n: '127' },
          answer: 'One. 127 is the last number whose box Java promises to share.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Counting', 'A count per word is a `Map<String, Integer>`: the numbers live in boxes.'],
        ['A number that may be missing', '`Integer.getInteger("port")` gives null if nobody set it. An int can’t say that.'],
      ],
      avoid: [
        'Millions of numbers: an `int[]` has no boxes, and takes far less memory.',
      ],
    },
    { t: 'breakit', id: 'remove-ten', title: 'Without the 10', say: 'It should print [20, 30].' },
    {
      t: 'recap',
      mistakes: [
        ['You write `int n = map.get("x")` for a key that is missing.', 'A NullPointerException: null has no number to take out.', 'Use `getOrDefault("x", 0)`.'],
        ['You test `==` with small numbers, and it works.', 'From 128 on it says false.', 'Compare with `equals`, or take the ints out.'],
      ],
      points: [
        'A collection holds objects, so ints travel in Integer boxes.',
        'Java boxes and unboxes by itself.',
        '`equals` compares the numbers, `==` the boxes.',
      ],
    },
    { t: 'arrange', id: 'same-number', title: 'First and last', goal: 'Print `same` if the first and the last number of the list are equal. Here they are.' },
    {
      t: 'make',
      id: 'take-out',
      title: 'Take one out',
      task: 'Read `x`, then a list. Remove the **first number that is x**, and print the list.',
      tests: [
        { input: '2\n7 2 4 9\n', output: '[7, 4, 9]\n' },
        { input: '3\n3 5 3 8\n', output: '[5, 3, 8]\n' },
        { input: '1\n6 4 1\n', output: '[6, 4]\n' },
      ],
      hints: ['There are two `remove`: one takes a position, one takes an object.', 'An `int` picks the one with the position.', '`xs.remove(Integer.valueOf(x))` hands over a box, so it looks for the value.'],
      slips: [
        { id: 'position', out: ['[7, 2, 9]\n', '[3, 5, 3]\n', '[6, 1]\n'], say: 'The item at position x is gone, not the number x. An `int` means a position here.' },
        { id: 'all', out: ['[7, 4, 9]\n', '[5, 8]\n', '[6, 4]\n'], say: 'Every x is gone. Only the first one should leave.' },
      ],
    },
    { t: 'check', ids: ['col-bo-null', 'col-bo-which', 'col-bo-range'] },
    {
      t: 'deeper',
      title: 'What a box costs',
      blocks: [
        {
          t: 'md',
          md: `An \`int\` takes 4 bytes. An \`Integer\` is an object with a header, usually 16 bytes, and the list keeps a reference to it as well. For millions of numbers, an \`int[]\` is far smaller and faster.

Boxing in a loop is easy to miss: with \`Long sum = 0L; sum += i;\`, every round makes a new box. Write \`long sum\`.

The shared boxes for −128 to 127 are promised by the language itself: [JLS 5.1.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7). A JVM may share more.

Read more: Bloch, *Effective Java*, Item 61: prefer primitive types to boxed primitives.`,
        },
      ],
    },
  ],
}

const readonly: Page = {
  id: 'read-only',
  title: 'Read only: view or copy?',
  summary: 'Who can still change it?',
  blocks: [
    {
      t: 'start',
      title: 'Behind glass, or a photo?',
      scene: 'The class list hangs behind glass at school. You can look through the glass, or take a photo home. Tomorrow the teacher adds a name.',
      before: 'Without protection, you hand out the list itself.',
      trouble: 'Whoever gets it can clear it. And you never find out who did.',
      idea: 'A **view** is the glass: nobody changes it from outside, but it shows every change. A **copy** is the photo.',
      like: [
        ['shield', 'The glass in front of the list', '`Collections.unmodifiableList(xs)`'],
        ['copy', 'The photo on your phone', '`List.copyOf(xs)`'],
        ['pencil', 'The teacher with the key', 'the code that still has `xs`'],
      ],
      terms: [
        ['View', 'An object that holds nothing itself, and shows another one.'],
        ['Copy', 'A new object with the same items.'],
        ['final', 'The variable always leads to the same object. The object may change.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-col-story-glass', caption: 'The glass shows the list of today. The photo shows the list of yesterday.' },
    {
      t: 'reason',
      steps: [
        ['What do I want to give away?', 'What is in my list. Not the right to change it.'],
        ['What happens if I hand out the list?', 'The other side gets the way to my own list. If they clear it, mine is empty.'],
        ['Which two things can I protect?', 'That nobody else changes it. And, if I like, that it stays as it is now, even when I change mine.'],
        ['What is enough for the first one?', 'Something they look through, which refuses to change anything. My later changes still show.'],
        ['And for both?', 'A sheet of its own. So there are two answers: a **view** to look through, and a **copy** to keep.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-col-view', caption: 'A window shows what happens behind it. A photo stays as it was.' },
    { t: 'syntax', id: 'three-ways', title: 'Three lists you can’t change' },
    {
      t: 'recipe',
      title: 'How to hand out a list safely',
      steps: [
        ['Ask: may the other side change it?', 'If not, never hand out the list itself.'],
        ['Ask: should they see later changes?', 'Yes means a view. No means a copy.'],
        ['In doubt, take `List.copyOf(xs)`.', 'Nothing that happens later can reach it.'],
      ],
    },
    {
      t: 'lab',
      id: 'final-list',
      title: 'A final list',
      ask: {
        q: 'xs is final. Does adding to it work?',
        options: ['Yes, it prints [1, 2]', 'It does not compile', 'It stops with an error'],
        miss: ['', 'Only `xs = …` would be refused. The line changes the list, not xs.', 'An ArrayList can always grow.'],
        answer: 0,
        why: 'final locks the variable, not the object: xs will always lead to this list, and the list may change.',
      },
    },
    {
      t: 'worked',
      title: 'final, line by line',
      goal: 'See what final locks, and what it does not.',
      lab: 'final-list',
      rows: [
        { do: 'Make an empty list. xs is final: it will always lead to this list.', now: { xs: '[]' } },
        { do: 'Add 1. The list changes, not the variable, so it is allowed.', now: { xs: '[1]' } },
        { do: 'Add 2. The same again.', now: { xs: '[1, 2]' } },
        { do: 'Print it. A line such as `xs = other` would not even compile.', now: { xs: '[1, 2]' }, out: '[1, 2]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The score on the wall',
          ask: 'A screen shows the players of a game, and must always be up to date. View or copy?',
          work: ['The game goes on adding and removing players.', 'The screen should show each change.', 'But it must never change the list itself.'],
          answer: 'A view: `Collections.unmodifiableList(players)`.',
        },
        {
          title: 'The bill of yesterday',
          ask: 'An order is paid. Its items must stay as they were, whatever happens to the basket. View or copy?',
          work: ['The basket is filled again tomorrow.', 'A view would then show tomorrow’s things.', 'The bill needs the items of today.'],
          answer: 'A copy: `List.copyOf(basket)`.',
        },
        {
          title: 'Another number',
          ask: 'In the animation, add 40. Which of the lists knows it?',
          algo: 'pl-java-col-view',
          input: { n: '40' },
          answer: 'The list itself, and the view. The copy keeps the old items.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The settings of the computer', '`System.getenv()` hands out a map that nobody can change.'],
        ['Fixed choices', 'The sizes of a shirt: `List.of("S", "M", "L")`.'],
      ],
      avoid: [
        'A list that you go on filling yourself. That one stays an ArrayList inside your class.',
      ],
    },
    { t: 'breakit', id: 'list-of', title: 'One more colour', say: 'It should print [red, blue, green].' },
    {
      t: 'recap',
      mistakes: [
        ['You think that `final` makes a list read-only.', 'It still grows and shrinks.', 'Use `List.copyOf` or `List.of`.'],
        ['You hand out a view, and go on changing the list.', 'The other side sees numbers change while it works.', 'Hand out a copy.'],
      ],
      points: [
        'View: no changes through it, but it shows them all.',
        'Copy: it stays as it was.',
        '`final` locks the variable, not the list.',
      ],
    },
    {
      t: 'make',
      id: 'keep-order',
      title: 'Sorted, and as before',
      task: 'Read numbers. Print them from small to large. Then print them **in the order they came**.',
      tests: [
        { input: '5 1 4\n', output: '[1, 4, 5]\n[5, 1, 4]\n' },
        { input: '3 2\n', output: '[2, 3]\n[3, 2]\n' },
        { input: '1 9\n', output: '[1, 9]\n[1, 9]\n' },
      ],
      hints: ['Sorting changes the list itself.', 'So sort a copy: `new ArrayList<>(xs)` takes over all items.', '`Collections.sort(copy)`, then print `copy` and `xs`.'],
      slips: [
        { id: 'both-sorted', out: ['[1, 4, 5]\n[1, 4, 5]\n', '[2, 3]\n[2, 3]\n', '[1, 9]\n[1, 9]\n'], say: 'The old order is lost. `copy = xs` makes a second name for the same list, not a copy.' },
        { id: 'never-sorted', out: ['[5, 1, 4]\n[5, 1, 4]\n', '[3, 2]\n[3, 2]\n', '[1, 9]\n[1, 9]\n'], say: 'Neither line is sorted. Sort the copy before you print it.' },
      ],
    },
    { t: 'check', ids: ['col-ro-match', 'col-ro-deep', 'col-ro-final'] },
    {
      t: 'deeper',
      title: 'Give out copies, take in copies',
      blocks: [
        {
          t: 'md',
          md: `If a class returns its own list, everybody can change the inside of the object. \`return List.copyOf(items);\` keeps it safe. The same goes for a list that comes **in**: the caller still holds it.

\`List.copyOf\` costs nothing when its argument is already such a list: it hands back the same object. None of the \`of\` and \`copyOf\` methods accept \`null\`.

Read more: Bloch, *Effective Java*, Item 50: make defensive copies when needed. The API pages of [List](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html), "Unmodifiable Lists".`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [family, plug, boxes, readonly]
