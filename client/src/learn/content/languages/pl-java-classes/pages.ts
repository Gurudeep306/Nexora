import type { Page } from '@/learn/types'

/* Classes and objects in Java: the shared words. The Java is in in/java.ts. */

const objects: Page = {
  id: 'objects',
  title: 'Objects and arrows',
  summary: 'A variable points. It never holds.',
  blocks: [
    { t: 'viz', algo: 'pl-java-cl-arrows', caption: 'How often does new run? That is how many Cups there are.' },
    { t: 'syntax', id: 'class', title: 'A plan, and two objects' },
    {
      t: 'lab',
      id: 'print-object',
      title: 'Print an object',
      ask: {
        q: 'Cup a says what its text is, in `toString`. What do `a` and `a == b` print, for two cups of 5 ml?',
        options: ['5 ml, true', '5 ml, false', 'Cup@1b6d3586, false'],
        miss: ['== compares arrows, and there are two objects.', '', 'That is what you get without a toString of your own.'],
        answer: 1,
        why: 'println calls toString. == asks if both arrows lead to one object.',
      },
    },
    { t: 'breakit', id: 'refill', title: 'Refill the cup', say: 'The cup should be full again: 50.' },
    { t: 'arrange', id: 'two-cups', title: 'A real copy', goal: 'b gets a Cup of its own, as full as a’s. b drinks 3. Print 10 7.' },
    {
      t: 'make',
      id: 'lift',
      title: 'A lift',
      task: 'Finish the class `Lift`: `up()` goes one floor up, `down()` one floor down, but **never below 0**. main reads `u` and `d` and prints the floor.',
      tests: [
        { input: 'u u d u\n', output: '2\n' },
        { input: 'd d u\n', output: '1\n' },
        { input: 'u d d\n', output: '0\n' },
      ],
      hints: ['Both methods change the field `floor`.', 'down should do nothing on floor 0.', '`void down() { if (floor > 0) floor--; }`'],
      slips: [
        { id: 'cellar', out: ['2\n', '-1\n', '-1\n'], say: 'The lift goes below 0. Check the floor before going down.' },
        { id: 'own-variable', out: ['0\n', '0\n', '0\n'], say: 'The lift never moves. `int floor` inside a method makes a new variable that is gone at the end.' },
      ],
    },
    { t: 'check', ids: ['cl-ob-count', 'cl-ob-null', 'cl-ob-copy'] },
    {
      t: 'deeper',
      title: 'Pass by value, always',
      blocks: [
        {
          t: 'md',
          md: `Java copies every argument. For an object, the thing that is copied is the arrow. So a method can change the object behind it, but it can never make your variable point somewhere else.

An object without any arrow to it is garbage, and its memory is taken back some time later. The chapter on the JVM shows how.

Read more: Horstmann, *Core Java*, Volume I, on method parameters. Sierra, Bates and Gee, *Head First Java*, draws references as remote controls.`,
        },
      ],
    },
  ],
}

const constructors: Page = {
  id: 'constructors',
  title: 'Born complete',
  summary: 'What a constructor is for.',
  blocks: [
    { t: 'viz', algo: 'pl-java-cl-birth', caption: 'Pour 80 into a cup that holds 50.' },
    { t: 'syntax', id: 'constructor', title: 'Same name as the class, no result' },
    {
      t: 'lab',
      id: 'chain',
      title: 'One calls the other',
      ask: {
        q: '`new Box()` calls `this(1)`. In which order do the lines come?',
        options: ['small, then any', 'any, then small', 'Only small'],
        miss: ['this(1) is the first line, so the other one runs first.', '', 'this(…) runs the other constructor completely.'],
        answer: 1,
        why: 'this(1) hands over to the other constructor. After that, the rest of the first one runs.',
      },
    },
    { t: 'breakit', id: 'same-name', title: 'What is her name?', say: 'It should print Asha.' },
    {
      t: 'make',
      id: 'rectangle',
      title: 'Rectangle or square',
      task: 'Finish the two constructors of `Rect`: one gets two sides, the other **one side**, for a square. main reads lines with one or two numbers, and prints the areas.',
      tests: [
        { input: '3 4\n5\n', output: '12\n25\n' },
        { input: '1\n', output: '1\n' },
        { input: '2 9\n6\n10 1\n', output: '18\n36\n10\n' },
      ],
      hints: ['Two constructors may stand side by side if their parameters differ.', 'A square is a rectangle with twice the same side.', '`Rect(int side) { this(side, side); }`'],
      slips: [
        { id: 'half-born', out: ['12\n0\n', '0\n', '18\n0\n10\n'], say: 'A square has the area 0: one of its sides was never set.' },
        { id: 'one-wide', out: ['12\n5\n', '1\n', '18\n6\n10\n'], say: 'A square of 5 is 5 times 5, not 5 times 1.' },
      ],
    },
    { t: 'check', ids: ['cl-co-default', 'cl-co-final', 'cl-co-order'] },
    {
      t: 'deeper',
      title: 'Named ways to make an object',
      blocks: [
        {
          t: 'md',
          md: `A static method can make objects too, and it has a name: \`LocalDate.of(2027, 2, 6)\`, \`List.of(1, 2)\`, \`Optional.empty()\`. It may also give back an object that exists already. A constructor can't do either.

If there are many optional values, look up the *builder* pattern.

Read more: Bloch, *Effective Java*, Items 1 and 2. The exact order of a birth is in the [Java Language Specification, 12.5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.5).`,
        },
      ],
    },
  ],
}

const guarded: Page = {
  id: 'private',
  title: 'The guard at the door',
  summary: 'private fields, public methods.',
  blocks: [
    { t: 'viz', algo: 'pl-java-cl-guard', caption: 'Try to pay 0, or −50. What would happen without the guard?' },
    { t: 'syntax', id: 'access', title: 'Who may touch what' },
    {
      t: 'lab',
      id: 'leak',
      title: 'A door left open',
      ask: {
        q: 'Team keeps a private list and hands it out with `players()`. Someone clears what they got. How many players has the team?',
        options: ['2', '0', 'It does not compile'],
        miss: ['private protects the field, not the list that was handed out.', '', 'players() is public, so the call is fine.'],
        answer: 1,
        why: 'The arrow to the real list went outside. Hand out `List.copyOf(players)` instead.',
      },
    },
    { t: 'breakit', id: 'no-entry', title: 'Fill the tank', say: 'It should print 40.' },
    { t: 'arrange', id: 'setter', title: 'Write the guard', goal: 'set takes only 0 to 100. main sets 70, then 500, and prints 70.' },
    {
      t: 'make',
      id: 'account',
      title: 'A careful account',
      task: 'Finish `Account`. `pay(x)` takes x off if there is enough, and gives true. Otherwise it **changes nothing** and gives false. The first number is the balance; for each other one, main prints `ok` or `no`, and the balance at the end.',
      tests: [
        { input: '100 30 80 70\n', output: 'ok\nno\nok\n0\n' },
        { input: '10 11\n', output: 'no\n10\n' },
        { input: '50 -5 50\n', output: 'no\nok\n0\n' },
      ],
      hints: ['Two things must hold: x is above 0, and x is not above balance.', 'If one fails, `return false` before anything has changed.', '`if (x <= 0 || x > balance) return false;` then `balance -= x; return true;`'],
      slips: [
        { id: 'minus-pays', out: ['ok\nno\nok\n0\n', 'no\n10\n', 'ok\nok\n5\n'], say: 'Paying −5 makes you richer. Turn away everything that is not above 0.' },
        { id: 'to-the-last', out: ['ok\nno\nno\n70\n', 'no\n10\n', 'no\nno\n50\n'], say: 'You may spend everything: a payment equal to the balance is fine.' },
      ],
    },
    { t: 'check', ids: ['cl-pr-who', 'cl-pr-why', 'cl-pr-same'] },
    {
      t: 'deeper',
      title: 'Not every field needs a getter',
      blocks: [
        {
          t: 'md',
          md: `Make every field private, and add a getter only when someone needs it. A class with a getter and a setter for each field guards nothing.

Better than a setter: a method that says what happens. \`account.pay(30)\`, not \`account.setBalance(account.getBalance() - 30)\`.

And if a field never changes, make it \`final\`. Then there is nothing left to guard.

Read more: Bloch, *Effective Java*, Items 15 to 17 and 50.`,
        },
      ],
    },
  ],
}

const statics: Page = {
  id: 'static',
  title: 'static: one for all',
  summary: 'It belongs to the class.',
  blocks: [
    { t: 'viz', algo: 'pl-java-cl-static', caption: 'Which number changes at each new, and which never?' },
    { t: 'syntax', id: 'static', title: 'Ask the class, not an object' },
    {
      t: 'lab',
      id: 'both-counts',
      title: 'Two counters',
      ask: {
        q: 'a.hit() runs twice, b.hit() once. What are a’s own count and the shared total?',
        options: ['2 and 3', '3 and 3', '2 and 2'],
        miss: ['', 'count belongs to each object. b’s hit is not in a’s.', 'total is one for all, so b’s hit counts as well.'],
        answer: 0,
        why: 'count is one per object, total one per class.',
      },
    },
    { t: 'breakit', id: 'from-main', title: 'Say hello', say: 'It should print Hello.' },
    {
      t: 'make',
      id: 'tickets',
      title: 'Numbers without gaps',
      task: 'main reads names and makes a `Ticket` for each. Give each ticket the **next number**: 1, 2, 3 … It prints `number name`. Finish the class; leave main as it is.',
      tests: [
        { input: 'asha ravi meera\n', output: '1 asha\n2 ravi\n3 meera\n' },
        { input: 'dev\n', output: '1 dev\n' },
        { input: 'b a\n', output: '1 b\n2 a\n' },
      ],
      hints: ['Someone has to remember how many there are. Not one ticket, but the class.', '`private static int made = 0;`', 'In the constructor: `no = ++made;`'],
      slips: [
        { id: 'all-one', out: ['1 asha\n1 ravi\n1 meera\n', '1 dev\n', '1 b\n1 a\n'], say: 'Everyone gets 1. Each ticket counts for itself: the counter has to be shared.' },
        { id: 'all-last', out: ['3 asha\n3 ravi\n3 meera\n', '1 dev\n', '2 b\n2 a\n'], say: 'Everyone has the last number. The number itself is shared now. Share only the counter.' },
      ],
    },
    { t: 'check', ids: ['cl-st-which', 'cl-st-this', 'cl-st-const'] },
  ],
}

export const pages: Page[] = [objects, constructors, guarded, statics]
