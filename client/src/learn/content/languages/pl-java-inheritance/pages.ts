import type { Page } from '@/learn/types'

/* Inheritance in Java: the shared words. The Java is in in/java.ts. */

const extending: Page = {
  id: 'extends',
  title: 'One class builds on another',
  summary: 'extends and super.',
  blocks: [
    { t: 'viz', algo: 'pl-java-in-build', caption: 'How many objects does one new Dog make?' },
    { t: 'syntax', id: 'extends', title: 'A Dog is an Animal' },
    {
      t: 'lab',
      id: 'order',
      title: 'Three classes deep',
      ask: {
        q: 'Puppy extends Dog extends Animal. Each constructor prints its name. What does new Puppy() print?',
        options: ['Puppy Dog Animal', 'Animal Dog Puppy', 'Puppy'],
        miss: ['Each constructor first calls the one above it.', '', 'The parts from above have to be built too, even if you write no super().'],
        answer: 1,
        why: 'Without a call of your own, Java puts super() in the first line.',
      },
    },
    { t: 'breakit', id: 'no-super', title: 'A dog with a name', say: 'It should print Rex.' },
    { t: 'arrange', id: 'bonus', title: 'Pay with a bonus', goal: 'A Manager gets the pay of an Employee plus 500. Print 1500.' },
    {
      t: 'make',
      id: 'savings',
      title: 'A savings account',
      task: '`Account` is ready. Finish `Savings`, which extends it: it also knows a `percent`, and `year()` adds that much **of the current balance** (whole numbers). main reads the start, the percent and the years.',
      tests: [
        { input: '1000 10 2\n', output: '1210\n' },
        { input: '200 5 1\n', output: '210\n' },
        { input: '100 50 3\n', output: '337\n' },
      ],
      hints: ['The balance is private in Account. Use its methods.', 'The constructor first calls `super(start)`, then keeps the percent.', '`void year() { add(balance() * percent / 100); }`'],
      slips: [
        { id: 'simple', out: ['1200\n', '210\n', '250\n'], say: 'Each year adds the same amount. Interest is worked out from the balance now, not from the start.' },
        { id: 'only-interest', out: ['10\n', '10\n', '12\n'], say: 'Only the interest is left. It should be added to what is there.' },
      ],
    },
    { t: 'check', ids: ['in-ex-is', 'in-ex-private', 'in-ex-one'] },
    {
      t: 'deeper',
      title: 'Is a, or has a?',
      blocks: [
        {
          t: 'md',
          md: `Extend only if you can say *every B is an A*, in every situation. A Car is a Vehicle. But a Car is no Engine: it **has** one, so the engine is a field.

If in doubt, take the field. You can swap it, and you show only the methods you want. *Favor composition over inheritance* is one of the best known rules in Java.

Mark a class \`final\` if nobody should extend it. String is final.

Read more: Bloch, *Effective Java*, Items 18 and 19. Horstmann, *Core Java*, Volume I, the chapter on inheritance.`,
        },
      ],
    },
  ],
}

const dispatch: Page = {
  id: 'dispatch',
  title: 'Who answers the call?',
  summary: 'Dynamic dispatch, step by step.',
  blocks: [
    { t: 'viz', algo: 'pl-java-in-climb', caption: 'Which object makes speak climb the furthest?' },
    { t: 'syntax', id: 'override', title: 'The same method, another answer' },
    {
      t: 'lab',
      id: 'inside',
      title: 'A call from inside the base',
      ask: {
        q: 'Animal has `hello()`, which calls `speak()`. Dog overrides only speak. What does `new Dog().hello()` print?',
        options: ['Hello, …', 'Hello, Woof', 'Woof'],
        miss: ['Even from inside Animal, the object is asked. And it is a Dog.', '', 'hello still runs, and prints its part.'],
        answer: 1,
        why: 'hello comes from Animal. But speak() means this.speak(), and this is a Dog.',
      },
    },
    { t: 'breakit', id: 'typo', title: 'What does the dog say?', say: 'It should print Woof.' },
    {
      t: 'make',
      id: 'tickets',
      title: 'Three kinds of tickets',
      task: 'A `Ticket` costs its full price. Write two classes that extend it: `Child` pays **half**, `Senior` pays **30 less**. main reads kinds and prices, and prints the sum.',
      tests: [
        { input: 'full 100 child 100 senior 200\n', output: '320\n' },
        { input: 'child 40 child 60\n', output: '50\n' },
        { input: 'senior 80\n', output: '50\n' },
      ],
      hints: ['Both only have to override `price()`.', '`super.price()` is the full price.', '`@Override int price() { return super.price() / 2; }`'],
      slips: [
        { id: 'full-price', out: ['400\n', '100\n', '80\n'], say: 'Everyone pays the full price. Is your method really called price(), with no parameters?' },
        { id: 'percent', out: ['290\n', '50\n', '56\n'], say: 'A senior pays 30 less, not 30 percent less.' },
      ],
    },
    { t: 'check', ids: ['in-di-may', 'in-di-super', 'in-di-final'] },
    {
      t: 'deeper',
      title: 'How the JVM does it fast',
      blocks: [
        {
          t: 'md',
          md: `Nobody really climbs at each call. Each class has a **table of methods**, and a class that does not override one has the entry of its base in that place. So a call is: go to the class of the object, take entry number 5, jump. In bytecode this is \`invokevirtual\`.

And the JIT compiler often sees that only one class ever turns up at a call. Then it copies the method right into the caller.

Never call a method that can be overridden from a constructor: it would run before the fields of the class below are set.

Read more: the [JVM Specification, invokevirtual](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokevirtual). Bloch, *Effective Java*, Item 19.`,
        },
      ],
    },
  ],
}

const lookalike: Page = {
  id: 'overload',
  title: 'It only looks overridden',
  summary: 'Overloads and fields go by type.',
  blocks: [
    { t: 'viz', algo: 'pl-java-in-overload', caption: 'Now give Point an equals(Object).' },
    { t: 'syntax', id: 'both', title: 'Overload or override?' },
    {
      t: 'lab',
      id: 'declared',
      title: 'Which show?',
      ask: {
        q: 'There are show(Object) and show(String). `Object o = "hi"; show(o);` Which one runs?',
        options: ['show(String)', 'show(Object)', 'Both'],
        miss: ['The text is a String, but the compiler goes by the declared type.', '', 'A call always runs exactly one.'],
        answer: 1,
        why: 'Overloads are chosen while compiling. All that is known then is: o is an Object.',
      },
    },
    { t: 'breakit', id: 'field', title: 'The sound of the dog', say: 'It should print Woof.' },
    {
      t: 'make',
      id: 'different',
      title: 'Different points',
      task: 'main puts each point into a list, unless the list **already contains** it. Finish `equals` so that points with the same x and y count as one. It prints how many are left.',
      tests: [
        { input: '1 2 1 2 2 1\n', output: '2\n' },
        { input: '0 0 0 1 0 2 0 1\n', output: '3\n' },
        { input: '5 5\n', output: '1\n' },
      ],
      hints: ['contains calls `equals(Object)`. Your method needs exactly that parameter.', 'First ask what it is: `o instanceof Point p`.', '`@Override public boolean equals(Object o) { return o instanceof Point p && x == p.x && y == p.y; }`'],
      slips: [
        { id: 'own-equals', out: ['3\n', '4\n', '1\n'], say: 'The list never calls your method. equals(Point) is another method than equals(Object).' },
        { id: 'x-only', out: ['2\n', '1\n', '1\n'], say: 'Points with the same x count as one. Compare y as well.' },
      ],
    },
    { t: 'check', ids: ['in-ov-which', 'in-ov-annotation', 'in-ov-static'] },
  ],
}

const downwards: Page = {
  id: 'instanceof',
  title: 'What are you, really?',
  summary: 'instanceof, and casts.',
  blocks: [
    { t: 'viz', algo: 'pl-java-in-down', caption: 'Is a Puppy a Dog? Is a Dog a Puppy?' },
    { t: 'syntax', id: 'pattern', title: 'Ask and name in one go' },
    {
      t: 'lab',
      id: 'null-check',
      title: 'And null?',
      ask: {
        q: 'What does `null instanceof String` say?',
        options: ['true', 'false', 'It throws an exception'],
        miss: ['Behind null there is no object, so there is no String either.', '', 'instanceof is safe: it only asks.'],
        answer: 1,
        why: 'So after a yes, the variable is never null. No extra check is needed.',
      },
    },
    { t: 'breakit', id: 'cast', title: 'Only dogs fetch', say: 'There is a cat in the list. It should print Rex fetches, and nothing else.' },
    { t: 'arrange', id: 'long-words', title: 'Long words only', goal: 'Print the texts with more than 3 letters: milk.' },
    {
      t: 'make',
      id: 'mixed',
      title: 'A mixed bag',
      task: 'The list holds numbers (`Integer`) and words (`String`). Print two numbers: the **sum of the numbers**, and the **number of letters** in all words together.',
      tests: [
        { input: '3 tea 4 milk\n', output: '7 7\n' },
        { input: '10 -4\n', output: '6 0\n' },
        { input: 'a bb ccc\n', output: '0 6\n' },
      ],
      hints: ['Ask each item what it is.', '`if (x instanceof Integer n)` gives you n as a number.', '`if (x instanceof Integer n) sum += n; else if (x instanceof String s) letters += s.length();`'],
      slips: [
        { id: 'counted', out: ['2 2\n', '2 0\n', '0 3\n'], say: 'This counts the items. Add the value of a number, and the length of a word.' },
        { id: 'as-text', out: ['0 9\n', '0 4\n', '0 6\n'], say: 'The numbers are treated as text, too. Ask for Integer first.' },
      ],
    },
    { t: 'check', ids: ['in-in-up', 'in-in-cast', 'in-in-better'] },
  ],
}

export const pages: Page[] = [extending, dispatch, lookalike, downwards]
