import type { Page } from '@/learn/types'

/* Interfaces and abstract classes: the shared words. The Java is in in/java.ts. */

const promises: Page = {
  id: 'interface',
  title: 'A promise',
  summary: 'interface and implements.',
  blocks: [
    { t: 'viz', algo: 'pl-java-if-promise', caption: 'Take away off(). What will the compiler say?' },
    { t: 'syntax', id: 'implements', title: 'Say what, then say how' },
    {
      t: 'lab',
      id: 'two-hats',
      title: 'Two promises at once',
      ask: {
        q: 'Phone implements Camera and Player. One call wants a Camera, the other a Player. Can both get the same phone?',
        options: ['Yes', 'No, only the first', 'Only with a cast'],
        miss: ['', 'A class may keep as many promises as it likes.', 'No cast is needed: a Phone is both.'],
        answer: 0,
        why: 'A class extends one class, but implements many interfaces.',
      },
    },
    { t: 'breakit', id: 'not-public', title: 'Switch it on', say: 'It should print on.' },
    {
      t: 'make',
      id: 'shapes',
      title: 'Two shapes, one loop',
      task: '`Shape` promises `area()`. Write the classes `Square` (one side) and `Rect` (two sides) that implement it. main reads shapes, and prints the sum of the areas.',
      tests: [
        { input: 'square 3 rect 2 5\n', output: '19\n' },
        { input: 'rect 1 7\n', output: '7\n' },
        { input: 'square 2 square 10\n', output: '104\n' },
      ],
      hints: ['Each class keeps its sides, and has a method `public int area()`.', 'A record can implement an interface too, and is short.', '`record Rect(int w, int h) implements Shape { public int area() { return w * h; } }`'],
      slips: [
        { id: 'around', out: ['26\n', '16\n', '48\n'], say: 'This is the way around the shape. The area is side times side.' },
        { id: 'one-kind', out: ['10\n', '7\n', '0\n'], say: 'The squares add nothing. Does their area() work out a number?' },
      ],
    },
    { t: 'check', ids: ['if-pr-new', 'if-pr-may', 'if-pr-public'] },
  ],
}

const defaults: Page = {
  id: 'default',
  title: 'default: a body for all',
  summary: 'How interfaces can grow.',
  blocks: [
    { t: 'viz', algo: 'pl-java-if-default', caption: 'Now make toggle a default method.' },
    { t: 'syntax', id: 'default', title: 'A little code in the interface' },
    {
      t: 'lab',
      id: 'who-wins',
      title: 'Class or interface?',
      ask: {
        q: 'Base has hi(). The interface Polite has a default hi(). `class Guest extends Base implements Polite {}`. Whose hi runs?',
        options: ['The one of Base', 'The one of Polite', 'It does not compile'],
        miss: ['', 'A default is only used if no class has one.', 'It would, with two interfaces. Between class and interface there is a rule.'],
        answer: 0,
        why: 'The class always wins. A default is the last resort.',
      },
    },
    { t: 'breakit', id: 'two-defaults', title: 'Both say hi', say: 'It should print Namaste.' },
    { t: 'arrange', id: 'both-hands', title: 'Build on the promise', goal: 'isEmpty can be answered for every Bag, from size() alone. Print true.' },
    {
      t: 'make',
      id: 'price-list',
      title: 'A total for every shop',
      task: '`Shop` promises only `price(item)`. Give it a **default** method `total(items)` that adds up the prices. It then works for both shops. main reads the shop and the items.',
      tests: [
        { input: 'flat a b c\n', output: '30\n' },
        { input: 'length tea milk\n', output: '7\n' },
        { input: 'length sugar\n', output: '5\n' },
      ],
      hints: ['In an interface, a method with a body starts with `default`.', 'It may call `price(…)`, although that has no body here.', '`default int total(List<String> items) { int sum = 0; for (String i : items) sum += price(i); return sum; }`'],
      slips: [
        { id: 'how-many', out: ['3\n', '2\n', '1\n'], say: 'This is the number of items. Add up what price gives for each.' },
        { id: 'only-last', out: ['10\n', '4\n', '5\n'], say: 'Only one price is left at the end. Add each one to the sum.' },
      ],
    },
    { t: 'check', ids: ['if-de-field', 'if-de-static', 'if-de-known'] },
  ],
}

const abstracts: Page = {
  id: 'abstract',
  title: 'A plan with a gap',
  summary: 'abstract classes share half an answer.',
  blocks: [
    { t: 'viz', algo: 'pl-java-if-plan', caption: 'Print a Letter. Which steps stay the same?' },
    { t: 'syntax', id: 'abstract', title: 'Partly done' },
    {
      t: 'lab',
      id: 'constructor-runs',
      title: 'Has it a constructor?',
      ask: {
        q: 'You can’t write `new Page()`, as Page is abstract. Does its constructor ever run?',
        options: ['Never', 'With each new Bill()', 'Once, at the start of the program'],
        miss: ['The Page part of a Bill has to be built too.', '', 'It runs per object, not per program.'],
        answer: 1,
        why: 'Bill extends Page, so super() runs the constructor of Page first.',
      },
    },
    { t: 'breakit', id: 'new-abstract', title: 'Print a page', say: 'It should print Total: 90.' },
    {
      t: 'make',
      id: 'drinks',
      title: 'Tea and coffee',
      task: '`Drink` has the plan: boil, then `add()`, then pour. Write `Tea` and `Coffee`, which only fill the gap: add prints `add tea leaves` or `add coffee`. main reads what to make.',
      tests: [
        { input: 'tea\n', output: 'boil\nadd tea leaves\npour\n' },
        { input: 'coffee\n', output: 'boil\nadd coffee\npour\n' },
        { input: 'coffee tea\n', output: 'boil\nadd coffee\npour\nboil\nadd tea leaves\npour\n' },
      ],
      hints: ['Both classes extend Drink and have one method.', 'It is `void add()`, with @Override above it.', '`class Tea extends Drink { @Override void add() { System.out.println("add tea leaves"); } }`'],
      slips: [
        { id: 'whole-plan', out: ['add tea leaves\n', 'add coffee\n', 'add coffee\nadd tea leaves\n'], say: 'boil and pour are gone: make() has been replaced. Fill only the gap, add().' },
        { id: 'mixed-up', out: ['boil\nadd coffee\npour\n', 'boil\nadd tea leaves\npour\n', 'boil\nadd tea leaves\npour\nboil\nadd coffee\npour\n'], say: 'The plan is right, but tea and coffee are the wrong way round.' },
      ],
    },
    { t: 'check', ids: ['if-ab-which', 'if-ab-gap', 'if-ab-final'] },
    {
      t: 'deeper',
      title: 'Interface or abstract class?',
      blocks: [
        {
          t: 'md',
          md: `Take an **interface** by default. A class can implement many of them, even a record or an enum.

Take an **abstract class** if the classes below share fields, not only methods. An interface can't have fields of an object.

The Java library often has both: \`List\` is the interface, \`AbstractList\` does most of the work, and you write only get and size.

A fixed plan with gaps is known as the *template method* pattern.

Read more: Bloch, *Effective Java*, Items 20 and 21. Gamma and others, *Design Patterns*.`,
        },
      ],
    },
  ],
}

const functional: Page = {
  id: 'functional',
  title: 'One method: a function',
  summary: 'What a lambda really is.',
  blocks: [
    { t: 'viz', algo: 'pl-java-if-row', caption: 'Is there an x for which both give the same? Try a few.' },
    { t: 'syntax', id: 'lambda', title: 'A lambda fills in one method' },
    {
      t: 'lab',
      id: 'own-type',
      title: 'Your own function type',
      ask: {
        q: 'Rule has one method, `boolean ok(int x)`. `Rule even = x -> x % 2 == 0;` What does `even.ok(7)` give?',
        options: ['true', 'false', 'It does not compile'],
        miss: ['7 % 2 is 1, not 0.', '', 'Any interface with exactly one abstract method will do.'],
        answer: 1,
        why: 'The lambda becomes the body of ok. 7 is odd.',
      },
    },
    { t: 'breakit', id: 'captured', title: 'Remember the numbers', say: 'It should print 0, 1 and 2.' },
    { t: 'arrange', id: 'negate', title: 'Rules as objects', goal: 'Keep the words that are not short: [apple, mango].' },
    {
      t: 'make',
      id: 'rules',
      title: 'Join two rules',
      task: '`Rule` has the method `ok(x)`. Give it a default method `and(other)`: it returns a **new Rule** that is ok only if both are. main joins *above a* and *below b*, and prints the numbers that pass.',
      tests: [
        { input: '3 8 1 4 9 7\n', output: '4\n7\n' },
        { input: '0 5 5 0 2\n', output: '2\n' },
        { input: '1 9 2 3 10\n', output: '2\n3\n' },
      ],
      hints: ['and gives back a Rule, and a Rule can be a lambda.', 'Inside, `ok(x)` is this rule and `other.ok(x)` the other one.', '`default Rule and(Rule other) { return x -> ok(x) && other.ok(x); }`'],
      slips: [
        { id: 'either', out: ['1\n4\n9\n7\n', '5\n0\n2\n', '2\n3\n10\n'], say: 'One rule is enough here to pass. Both have to say yes.' },
        { id: 'only-other', out: ['1\n4\n7\n', '0\n2\n', '2\n3\n'], say: 'Only the second rule is asked. Numbers that are too small get through.' },
      ],
    },
    { t: 'check', ids: ['if-fu-match', 'if-fu-ref', 'if-fu-final'] },
    {
      t: 'deeper',
      title: 'The ones you get for free',
      blocks: [
        {
          t: 'md',
          md: `Before you write your own, look into \`java.util.function\`. Six are enough for most cases: \`Function<T,R>\`, \`Predicate<T>\`, \`Consumer<T>\`, \`Supplier<T>\`, \`UnaryOperator<T>\` and \`BinaryOperator<T>\`. For ints there are versions without boxes, such as \`IntPredicate\`.

Above your own, write \`@FunctionalInterface\`. If someone adds a second abstract method, the compiler complains here, not at a hundred lambdas.

Read more: Bloch, *Effective Java*, Items 42 to 44. The [java.util.function API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/package-summary.html).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [promises, defaults, abstracts, functional]
