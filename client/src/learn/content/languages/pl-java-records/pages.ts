import type { Page } from '@/learn/types'

/* Records, enums and sealed types: the shared words. The Java is in in/java.ts. */

const records: Page = {
  id: 'record',
  title: 'A record is its values',
  summary: 'A whole class in one line.',
  blocks: [
    {
      t: 'start',
      title: 'Any coin will do',
      scene: 'You lend a friend a 10-rupee coin, and get another one back. Is that fair? Of course. A coin is worth what is written on it.',
      before: 'A class for two values took dozens of lines: fields, constructor, getters, `equals`, `hashCode` and `toString`.',
      trouble: 'People left out `equals`, and then a set held the same point twice.',
      idea: 'A record **is its values**. You name the parts, and Java writes all the rest.',
      like: [
        ['coins', 'A 10-rupee coin', '`new Coin(10)`'],
        ['scale', 'Any other one is worth the same', '`equals` compares the parts'],
        ['stamp', 'Nobody can change what is on it', 'the parts are final'],
      ],
      terms: [
        ['Component', 'One part of a record, such as x and y of a point.'],
        ['Compared by value', 'Equal if all the parts are equal.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['Why is another coin just as good?', 'Because a coin is only what is written on it. There is nothing else to know about it.'],
        ['Is that so for everything?', 'No. My account is not yours, even if both hold 100. An account goes on living, and changes.'],
        ['Which things are like coins?', 'A point, a date, a sum of money, the name and price of an item. Same parts, same thing.'],
        ['What do they all need?', 'A place for each part, a way to read them, and a fair comparison. It is always the same code.'],
        ['Then why should I write it?', 'I shouldn’t. I name the parts in one line, Java writes the rest, and nothing can change later: a **record**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-re-value', caption: 'Change one part of q. Are they still equal?' },
    { t: 'syntax', id: 'record', title: 'Write one line, get five things' },
    {
      t: 'recipe',
      title: 'How to write one',
      steps: [
        ['Name the thing and its parts: `record Point(int x, int y) {}`.', 'That is the whole class.'],
        ['Read a part with `p.x()`.', 'It is a method with the name of the part.'],
        ['Want a changed one? Make a new one.', 'The old one stays right for all who hold it.'],
        ['Add methods that work things out from the parts.', 'More fields are not allowed: the parts are all it is.'],
      ],
    },
    {
      t: 'lab',
      id: 'as-key',
      title: 'Straight into a set',
      ask: {
        q: 'Three points go into a HashSet: (1, 2), (1, 2) and (2, 1). What size has it?',
        options: ['3', '2', '1'],
        miss: ['That would be a plain class without equals.', '', '(1, 2) and (2, 1) have different parts.'],
        answer: 1,
        why: 'equals and hashCode come with the record, so equal points are found.',
      },
    },
    {
      t: 'worked',
      title: 'Two points, or three?',
      goal: 'Put three points into a set, and see how many stay.',
      lab: 'as-key',
      rows: [
        { do: 'The set takes the point (1, 2).', now: { seen: '{(1, 2)}' } },
        { do: '(1, 2) again. Another object, but the same parts, so the set refuses it.', now: { seen: '{(1, 2)}' } },
        { do: '(2, 1) has the same numbers in another order. The parts differ, so it goes in.', now: { seen: '{(1, 2), (2, 1)}' } },
        { do: 'Print the size.', now: { seen: '{(1, 2), (2, 1)}' }, out: '2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Record or class?',
          ask: 'You store a shopping basket. Things are put in and taken out all day. Which one fits?',
          work: ['Is it only its values? Two baskets with the same things belong to two people.', 'It changes all the time.', 'A record never changes.'],
          answer: 'A class. The items in the basket can be records.',
        },
        {
          title: 'Two answers',
          ask: 'A method should give back the smallest **and** the largest number. How?',
          work: ['A method gives back one value.', 'So make one value with two parts.'],
          answer: '`record MinMax(int min, int max) {}`, and `return new MinMax(lo, hi);`.',
        },
        {
          title: 'One part differs',
          ask: 'In the animation, give q a y of 5. Are the two equal?',
          algo: 'pl-java-re-value',
          input: { z: '5' },
          answer: 'No. All parts must be equal, not most of them.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Two results from one method', '`record MinMax(int min, int max) {}` hands back both.'],
        ['Keys of a map', 'A cell of a board, or a day with a room.'],
        ['Messages', 'What one part of a program tells another.'],
      ],
      avoid: [
        'Something that changes over time, such as an account. Write a class.',
      ],
    },
    { t: 'breakit', id: 'assign', title: 'Move the point', say: 'It should print Point[x=5, y=4].' },
    {
      t: 'recap',
      mistakes: [
        ['You write `p.getX()`.', 'It does not compile.', '`p.x()`.'],
        ['You give it an array as a part.', 'Two records with the same numbers are not equal: arrays are compared by `==`.', 'Take a List.'],
      ],
      points: [
        'Name the parts, get the rest.',
        'Equal parts, equal records.',
        'It never changes. Make a new one.',
      ],
    },
    {
      t: 'make',
      id: 'money',
      title: 'Add up money',
      task: 'A `Money` has rupees and paise (0 to 99). Write `plus(other)`: it returns a **new** Money. 100 paise make a rupee. main adds all the pairs it reads.',
      tests: [
        { input: '1 50 2 75\n', output: '4.25\n' },
        { input: '0 99 0 1\n', output: '1.00\n' },
        { input: '3 10\n', output: '3.10\n' },
      ],
      hints: ['A record can have methods like any class.', 'Add up all in paise first: `100 * rupees + paise`.', 'Then `new Money(all / 100, all % 100)`.'],
      slips: [
        { id: 'no-carry', out: ['3.125\n', '0.100\n', '3.10\n'], say: 'There are more than 99 paise. Turn every 100 of them into a rupee.' },
        { id: 'lost-rupee', out: ['3.25\n', '0.00\n', '3.10\n'], say: 'The paise are right, but the rupee they made got lost.' },
      ],
    },
    { t: 'check', ids: ['re-va-get', 're-va-more', 're-va-when'] },
  ],
}

const compact: Page = {
  id: 'compact',
  title: 'Check it at the door',
  summary: 'The compact constructor.',
  blocks: [
    {
      t: 'start',
      title: 'The guard at the door',
      scene: 'At a concert, a guard checks each ticket at the door. Inside, nobody asks again: whoever is in has a good ticket.',
      before: 'Without a check at the door, every method has to ask: is this age possible? Is from before to?',
      trouble: 'The same check in ten places, and missing in the eleventh.',
      idea: 'Check **once, at birth**. And copy what others could still change, so it stays right.',
      like: [
        ['shield', 'The guard', 'the compact constructor'],
        ['cross', '“You can’t come in”', '`throw new IllegalArgumentException(…)`'],
        ['copy', 'The guard keeps a copy', '`List.copyOf(tags)`'],
      ],
      terms: [
        ['Compact constructor', 'The name without brackets. It runs before the parts are stored.'],
        ['Defensive copy', 'A copy of your own, so that nobody can change it behind your back.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-re-story-guard', caption: 'Try 1 and 50, then 0 and 51. Mistakes like to sit at the edge.' },
    {
      t: 'reason',
      steps: [
        ['Where could a ticket be checked?', 'At the bar, at the seat, at the toilet. Or once, where everyone has to pass.'],
        ['Why is the door the best place?', 'Whoever is inside has passed it. All others can rely on that, and ask nothing.'],
        ['Where is the door of an object?', 'Where it is made. There is no other way in, and a record can’t change afterwards.'],
        ['What can the guard do?', 'Send away what can’t be right. Straighten what is only untidy. And keep a copy of what others could still change.'],
        ['Do I have to write out the whole constructor?', 'No. The storing is always the same, so Java does it. I write only the check: a **compact constructor**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-re-leak', caption: 'Now with List.copyOf. Where does the arrow lead?' },
    { t: 'syntax', id: 'compact', title: 'A constructor without a list' },
    {
      t: 'recipe',
      title: 'What belongs in it',
      steps: [
        ['Refuse what can never be right.', 'An age below 0 is a mistake, so say it loudly and early.'],
        ['Repair what is only untidy: `name = name.strip()`.', 'You change the parameter. Java stores it afterwards.'],
        ['Copy lists: `tags = List.copyOf(tags)`.', 'The caller still holds the old list, and may change it.'],
        ['Don’t write `this.name = …`.', 'It is done for you at the end, and would not compile.'],
      ],
    },
    {
      t: 'lab',
      id: 'range',
      title: 'Put it right on the way in',
      ask: {
        q: 'Range swaps its two numbers if they are the wrong way round. What does `new Range(9, 2)` print?',
        options: ['Range[from=9, to=2]', 'Range[from=2, to=9]', 'An exception'],
        miss: ['The constructor changes from and to before they are stored.', '', 'It could throw, but this one repairs.'],
        answer: 1,
        why: 'In a compact constructor you change the parameters. The fields are set from them at the end.',
      },
    },
    {
      t: 'worked',
      title: 'The wrong way round',
      goal: 'Make a range from 9 to 2, and let the constructor put it right.',
      lab: 'range',
      rows: [
        { do: '`new Range(9, 2)`: the compact constructor gets both numbers.', now: { from: '9', to: '2' } },
        { do: '9 is above 2, so keep the 9 aside.', now: { from: '9', to: '2', t: '9' } },
        { do: 'Swap the two parameters.', now: { from: '2', to: '9', t: '9' } },
        { do: 'At its end, Java stores both parts. Print the record.', now: { from: '2', to: '9' }, out: 'Range[from=2, to=9]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'An email address',
          ask: 'A record `Email(String text)`. Someone types `"  Asha@Mail.in "`. What do you repair, what do you refuse?',
          work: ['Spaces at the ends are only untidy: `strip()`.', 'Capitals don’t matter here: `toLowerCase()`.', 'No @ in it? That can’t be repaired.'],
          answer: 'Repair the first two, and throw for the third. Every `Email` you meet later is clean.',
        },
        {
          title: 'Percent',
          ask: '`record Percent(int value)`: which numbers do you let in?',
          work: ['Below 0 makes no sense here.', 'Above 100: for a share of something, neither.', '0 and 100 themselves are fine.'],
          answer: '0 to 100: `if (value < 0 || value > 100) throw …`.',
        },
        {
          title: 'With a copy',
          ask: 'In the animation, let the record keep `List.copyOf(all)`. What does the later add change?',
          algo: 'pl-java-re-leak',
          input: { s: 'List.copyOf(all)' },
          answer: 'Only the list outside. The record has one of its own.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every record with a rule', 'A percentage from 0 to 100, a date range, an email with an @.'],
        ['Records that hold a list', 'Without a copy, the record can change after all.'],
      ],
      avoid: [
        'Work that may fail for reasons outside, such as asking a server. Do that before, and hand in the result.',
      ],
    },
    { t: 'breakit', id: 'shared-list', title: 'Two marks', say: 'The record was made with two marks. It should still print [4, 7].' },
    {
      t: 'recap',
      mistakes: [
        ['You print a warning, and go on.', 'The wrong object exists, and does its harm later.', 'Throw.'],
        ['You repair what you should refuse: age −5 becomes 0.', 'A typing mistake turns into a wrong fact.', 'Repair spaces. Refuse nonsense.'],
      ],
      points: [
        'No brackets after the name.',
        'Refuse, repair, copy: then Java stores.',
        'Whoever holds the record can trust it.',
      ],
    },
    {
      t: 'make',
      id: 'fractions',
      title: 'Equal fractions',
      task: '1/2 and 2/4 are the same. Make `Fraction` store the **shortest form**, so that equals works by itself. main prints how many different fractions it read. `gcd` is there.',
      tests: [
        { input: '1 2 2 4 3 9\n', output: '2\n' },
        { input: '3 6 6 9 2 3 5 10\n', output: '2\n' },
        { input: '7 7 1 1\n', output: '1\n' },
      ],
      hints: ['A compact constructor has no brackets behind the name: `Fraction { … }`.', 'Work out `int g = gcd(top, bottom);` first.', 'Then `top /= g; bottom /= g;`. The fields are set after that.'],
      slips: [
        { id: 'as-read', out: ['3\n', '4\n', '2\n'], say: '1/2 and 2/4 count as two. Divide both by their greatest common divisor.' },
        { id: 'only-halves', out: ['2\n', '4\n', '2\n'], say: '6/9 is not made shorter. Dividing by 2 is not enough: use gcd.' },
      ],
    },
    { t: 'check', ids: ['re-co-assign', 're-co-throw', 're-co-deep'] },
    {
      t: 'deeper',
      title: 'What a record can’t do',
      blocks: [
        {
          t: 'md',
          md: `A record can't extend a class, and no class can extend it. It has no other fields than its parts. It may implement interfaces, and have static fields and methods.

Its parts are all public. If you want to hide how something is stored, write a class.

Read more: Bloch, *Effective Java*, Items 17 and 50, on objects that don't change and on defensive copies. The [Java Language Specification, 8.10](https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.10).`,
        },
      ],
    },
  ],
}

const enums: Page = {
  id: 'enum',
  title: 'One of a few',
  summary: 'enum: a fixed set of objects.',
  blocks: [
    {
      t: 'start',
      title: 'No purple light',
      scene: 'A traffic light is red, yellow or green. Nobody has to plan for purple. If someone says “purple”, you know at once it’s a mistake.',
      before: 'People used numbers or texts: 0, 1, 2 or "RED", "red", "Red".',
      trouble: 'Then 7 is allowed as well, and so is “gren”. The compiler can’t see that it is nonsense.',
      idea: 'Write down **all the values there are**. Then nothing else can ever be there.',
      like: [
        ['checklist', 'Red, yellow, green', 'the constants of the enum'],
        ['tag', 'How long each one shines', 'a field with its own value'],
        ['branch', 'What you do at each colour', 'a `switch`'],
      ],
      terms: [
        ['Constant', 'One of the fixed values, such as `Size.S`.'],
        ['Exhaustive', 'Every possible value has its case.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['How many colours does the light have?', 'Three. Everybody knows them, and nobody adds one on a Tuesday.'],
        ['What if I use a text for it?', 'A text can be anything. “gren” is a perfectly good text, only not a colour of the light.'],
        ['And a number?', '7 is a perfectly good number. And who remembers if 1 was yellow or green?'],
        ['What do I really want to say?', 'It is one of these three, and nothing else exists.'],
        ['Can the compiler hold me to that?', 'Yes, if the values are written down as a type of their own: an **enum**. A wrong name then doesn’t compile.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-re-light', caption: 'How often must you call next() to be back where you were?' },
    { t: 'syntax', id: 'enum', title: 'Names, and what they know' },
    {
      t: 'recipe',
      title: 'How to use one',
      steps: [
        ['Write all values, in a sensible order.', 'Sorting and `values()` follow that order.'],
        ['Give each its data: `SMALL(10)`.', 'The price stands beside the size, not in some other list.'],
        ['Decide with `switch`, without `default`.', 'Add a value later, and the compiler shows you what is missing.'],
        ['Read from text with `valueOf`, and expect wrong input.', 'It throws if the name doesn’t fit exactly.'],
      ],
    },
    {
      t: 'lab',
      id: 'sizes',
      title: 'Which one is larger?',
      ask: {
        q: '`enum Size { S, M, L }`. A list [L, S, M] is sorted. What comes out?',
        options: ['[L, M, S]', '[S, M, L]', 'It does not compile'],
        miss: ['That is the alphabet. Enums don’t go by their names.', '', 'Every enum is Comparable.'],
        answer: 1,
        why: 'Enums compare by their ordinal: the order in which you wrote them.',
      },
    },
    {
      t: 'worked',
      title: 'Sorted by size, not by letter',
      goal: 'Sort L, S and M, and see which order Java takes.',
      lab: 'sizes',
      rows: [
        { do: 'The enum says S, M, L. So S is 0, M is 1 and L is 2.' },
        { do: 'The list as it came.', now: { xs: '[L, S, M]' } },
        { do: '`sort(null)` takes the natural order. For an enum, that is the order as written.', now: { xs: '[S, M, L]' } },
        { do: 'By letter it would have been L, M, S.', now: { xs: '[S, M, L]' }, out: '[S, M, L]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Enum or not?',
          ask: 'Which of these are good enums: the days of the week, the pupils of a class, the suits of a card game?',
          work: ['Days: seven, for ever.', 'Suits: four, for ever.', 'Pupils: they come and go, while the program runs.'],
          answer: 'Days and suits. Pupils belong in a list.',
        },
        {
          title: 'A price for each size',
          ask: 'S costs 10, M 12, L 15. Where do you write the prices?',
          work: ['In a `switch`, in each place that needs them? Then they are written many times.', 'Beside the size itself, they are written once.'],
          answer: '`S(10), M(12), L(15)`, with a field `price`.',
        },
        {
          title: 'Once round',
          ask: 'In the animation, start at RED, and call `next` three times. Where are you?',
          algo: 'pl-java-re-light',
          input: { s: 'RED', k: '3' },
          answer: 'Back at RED: three colours, three steps.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The state of an order', 'NEW, PAID, SENT.'],
        ['Days of the week', '`DayOfWeek` in Java is an enum, and `date.getDayOfWeek()` gives one.'],
      ],
      avoid: [
        'Values that people add while the program runs, such as cities. Keep them in a list or a database.',
      ],
    },
    { t: 'breakit', id: 'value-of', title: 'Read a size', say: 'The user typed small. It should print SMALL.' },
    {
      t: 'recap',
      mistakes: [
        ['You store `ordinal()` in a file.', 'Add a value in the middle, and the old files are wrong.', 'Store `name()`.'],
        ['You compare with a text: `size.equals("S")`.', 'Always false: a Size is no String.', '`size == Size.S`. Here `==` is right.'],
      ],
      points: [
        'All values are written down, and there are no others.',
        'Each may carry data and methods.',
        '`==` is fine: each exists only once.',
      ],
    },
    { t: 'arrange', id: 'days', title: 'Only the weekend', goal: 'Print the days that are weekend: SAT, then SUN.' },
    {
      t: 'make',
      id: 'operators',
      title: 'Operators that calculate',
      task: 'Each `Op` has a sign and a method `apply(a, b)`. Finish the enum: **PLUS**, **MINUS** and **TIMES**. main reads lines like `3 * 4`, and prints the results.',
      tests: [
        { input: '3 * 4\n10 - 4\n1 + 2\n', output: '12\n6\n3\n' },
        { input: '2 - 5\n', output: '-3\n' },
        { input: '0 * 9\n7 + 7\n', output: '0\n14\n' },
      ],
      hints: ['apply can look at which one it is: `switch (this)`.', '`case PLUS -> a + b;` and so on. No default is needed.', '`return switch (this) { case PLUS -> a + b; case MINUS -> a - b; case TIMES -> a * b; };`'],
      slips: [
        { id: 'other-way', out: ['12\n-6\n3\n', '3\n', '0\n14\n'], say: '10 − 4 gives −6: a and b are the wrong way round.' },
        { id: 'all-plus', out: ['7\n14\n3\n', '7\n', '9\n14\n'], say: 'Every line is added up. What apply does has to depend on `this`.' },
      ],
    },
    { t: 'check', ids: ['re-en-same', 're-en-ordinal', 're-en-map'] },
    {
      t: 'deeper',
      title: 'Never store the ordinal',
      blocks: [
        {
          t: 'md',
          md: `Write \`name()\` into a file or a database, not \`ordinal()\`. Put a new size between S and M, and every ordinal after it changes.

For keys, \`EnumMap\` and \`EnumSet\` are small and fast: an array inside, with the ordinal as index.

An enum with a single value is the safest way to have exactly one object of a kind.

Read more: Bloch, *Effective Java*, Items 34 to 37. The [Enum API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html).`,
        },
      ],
    },
  ],
}

const families: Page = {
  id: 'sealed',
  title: 'A closed family',
  summary: 'sealed, records and switch.',
  blocks: [
    {
      t: 'start',
      title: 'Card, cash or voucher',
      scene: 'A shop takes cards, cash and vouchers. The till has to handle all three. Now the shop adds a fourth way. Who remembers to teach the till?',
      before: 'An interface is open to everyone. The compiler can’t know who implements it.',
      trouble: 'So your switch needs a `default`, and a forgotten case goes in there without a sound.',
      idea: '**Close the family.** The compiler knows all members, and shows you each switch that forgets one.',
      like: [
        ['people', 'All ways to pay', '`sealed … permits`'],
        ['calculator', 'The till', 'the `switch`'],
        ['bell', '“You forgot the voucher!”', 'the compiler’s error'],
      ],
      terms: [
        ['sealed', 'Only the named types may belong to it.'],
        ['permits', 'The list of these types.'],
        ['Exhaustive', 'Every possible kind has its case.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-re-story-till', caption: 'Type a list with card and cash only. When may the shop open?' },
    {
      t: 'reason',
      steps: [
        ['What goes wrong at the till?', 'Somebody adds a way to pay, and the till is in another file. Nothing reminds them of it.'],
        ['Who could remind them?', 'The compiler, if it knew all ways to pay. It would go through the till, and see that one is missing.'],
        ['Why doesn’t it know them?', 'An interface is open. Anybody can add a class that implements it, even next year, in another program.'],
        ['What if I close the list?', 'Then “all” means something. These three, written down, and no others.'],
        ['And what do I get for that?', 'A `switch` over them needs no “otherwise”. The one I forget is an error I can read: a **sealed** type.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-re-sealed', caption: 'Which list of kinds makes the switch complete?' },
    { t: 'syntax', id: 'sealed', title: 'A switch that takes things apart' },
    {
      t: 'recipe',
      title: 'How to build a closed family',
      steps: [
        ['Write the interface: `sealed … permits Circle, Rect`.', 'Now the list is complete.'],
        ['Make each member a record.', 'The switch can then take it apart at once.'],
        ['Write a `switch` with one case for each.', 'Leave out `default`, or it swallows what you forget.'],
        ['Put special cases first, with `when`.', 'The first case that fits wins.'],
      ],
    },
    {
      t: 'lab',
      id: 'guard',
      title: 'With a condition',
      ask: {
        q: 'The cases are `Circle(int r) when r > 10` for "big", then `Circle c` for "small". What is Circle(10)?',
        options: ['big', 'small', 'Both'],
        miss: ['10 is not above 10.', '', 'The first case that fits wins, and only that one.'],
        answer: 1,
        why: 'The first case needs r > 10. So it goes on to the next one.',
      },
    },
    {
      t: 'worked',
      title: 'Two circles and a square',
      goal: 'Send three shapes through one switch.',
      lab: 'guard',
      rows: [
        { do: 'Circle(10): a circle, but is r above 10? No. The next case takes it.', now: { s: 'Circle(10)' }, out: 'small' },
        { do: 'Circle(11): a circle, and r is above 10.', now: { s: 'Circle(11)' }, out: 'big' },
        { do: 'Square(3): no circle, so both circle cases are passed over.', now: { s: 'Square(3)' }, out: 'square' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'An answer from a server',
          ask: 'It is either the data or an error text. How do you make sure that nobody forgets the error?',
          work: ['Two members: `Ok(String data)` and `Failed(String why)`.', 'The family is closed: `sealed interface Answer permits Ok, Failed`.', 'A `switch` must then have both.'],
          answer: 'Whoever looks at the answer has to handle the error, or it doesn’t compile.',
        },
        {
          title: 'Why no default?',
          ask: 'The switch has all the cases, and someone adds `default -> 0` “to be safe”. What is lost?',
          work: ['Today, nothing changes.', 'Tomorrow a new kind is added.', 'It goes into `default`, and counts as 0, without a sound.'],
          answer: 'The warning. Leave `default` out, so that the compiler can speak.',
        },
        {
          title: 'A complete list',
          ask: 'In the animation, permit only `Circle, Square`. Is the switch complete?',
          algo: 'pl-java-re-sealed',
          input: { s: 'Circle, Square' },
          answer: 'Yes. Each member of the family has its case.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Good or bad result', '`Success(value)` or `Failure(reason)`: the caller must handle both.'],
        ['Formulas', 'A number, a sum or a product: each one a record.'],
      ],
      avoid: [
        'A family that others should extend, such as plug-ins. Leave it open.',
      ],
    },
    { t: 'breakit', id: 'gap', title: 'The area of a line', say: 'A line has the area 0. It should print 9, then 0.' },
    {
      t: 'recap',
      mistakes: [
        ['You put the case with `when` last.', 'It does not compile: the plain case above takes everything.', 'The special one first.'],
        ['You add `default`, just to be safe.', 'The compiler no longer warns you about a new kind.', 'Leave it out.'],
      ],
      points: [
        'Nobody else can join.',
        'The compiler finds the forgotten case.',
        'Sealed family, records, switch: they belong together.',
      ],
    },
    { t: 'arrange', id: 'payment', title: 'How was it paid?', goal: 'Say how it was paid. Print: card 1234.' },
    {
      t: 'make',
      id: 'evaluate',
      title: 'Work out a formula',
      task: 'A formula is a `Num`, an `Add` or a `Mul`. The last two hold two formulas. Write `eval`. main builds the formula from its input (the sign stands **behind** its two parts) and prints the result.',
      tests: [
        { input: '2 3 + 4 *\n', output: '20\n' },
        { input: '7\n', output: '7\n' },
        { input: '1 2 3 * +\n', output: '7\n' },
      ],
      hints: ['One case for each kind, with its parts: `case Add(Expr l, Expr r)`.', 'The parts are formulas themselves. Who can work those out? eval.', '`case Mul(Expr l, Expr r) -> eval(l) * eval(r);`'],
      slips: [
        { id: 'only-add', out: ['9\n', '7\n', '6\n'], say: 'Mul adds, too. Its two results should be multiplied.' },
        { id: 'left-only', out: ['2\n', '7\n', '1\n'], say: 'Only the left part is worked out. An Add needs both.' },
      ],
    },
    { t: 'check', ids: ['re-se-who', 're-se-default', 're-se-choice'] },
    {
      t: 'deeper',
      title: 'Two ways to add something new',
      blocks: [
        {
          t: 'md',
          md: `With an ordinary interface, a new **kind** is easy: one more class. A new **operation** is hard: every class has to change.

With a sealed family and a switch, it is the other way round. A new operation is one more method. A new kind has to be added to every switch, but the compiler lists them for you.

So ask what will grow. Formulas, messages and results have few kinds and many operations: seal them.

Read more: Horstmann, *Core Java*, Volume I, on sealed classes. The [Java Language Specification, 14.11](https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.11).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [records, compact, enums, families]
