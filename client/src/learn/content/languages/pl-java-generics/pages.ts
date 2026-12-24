import type { Page } from '@/learn/types'

/* Generics in Java: the shared words. The Java is in in/java.ts. */

const parameters: Page = {
  id: 'type-parameter',
  title: 'A type to fill in',
  summary: 'Box<T>: one class for all.',
  blocks: [
    {
      t: 'start',
      title: 'The label on the jar',
      scene: 'Two white powders stand in the kitchen. The label says “sugar”, so nobody pours salt into that jar. Without a label, you notice in your tea.',
      before: 'Before 2004, a list held anything. At each read you had to say what it was: `(String) xs.get(0)`.',
      trouble: 'If somebody had put in a number, you found out when the program ran, not before.',
      idea: 'Write the **label on the container**. The compiler checks what goes in, and knows what comes out.',
      like: [
        ['tag', 'The label', '`<String>`'],
        ['box', 'A jar for whatever you like', '`class Box<T>`'],
        ['shield', 'Nobody pours salt into it', 'the compiler refuses `add(5)`'],
      ],
      terms: [
        ['Type parameter', 'A type that is filled in later. Often called T.'],
        ['Generic', 'Written once, for many types.'],
        ['Cast', 'Telling the compiler: treat this as a String.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-ge-early', caption: 'Now make it a List<Integer>. How far does the program get?' },
    { t: 'syntax', id: 'box', title: 'T stands for any type' },
    {
      t: 'recipe',
      title: 'How to write one',
      steps: [
        ['Write it for one type first, such as String.', 'Then you see where the type really matters.'],
        ['Replace that type by T, and add `<T>` after the class name.', 'Now T stands for whatever is filled in.'],
        ['Fill it in: `new Box<String>()`, or just `<>`.', 'The compiler puts String wherever T stands.'],
        ['A single method? `<T>` goes before its result type.', 'Each call may then have another T.'],
      ],
    },
    {
      t: 'lab',
      id: 'inferred',
      title: 'What is T here?',
      ask: {
        q: '`twice(x)` returns a List<T> with x in it two times. What does `twice(7)` print?',
        options: ['[7, 7]', '[14]', 'It does not compile'],
        miss: ['', 'It puts x in twice. It does not add.', 'T is a class, so 7 goes into an Integer box, and T is Integer.'],
        answer: 0,
        why: 'Java works out T from the argument. You don’t have to write it.',
      },
    },
    {
      t: 'worked',
      title: 'One method, two types',
      goal: 'Call the same method with a number and with a text.',
      lab: 'inferred',
      rows: [
        { do: '`twice(7)`: the argument is a number, so T is Integer here.', now: { T: 'Integer' } },
        { do: 'It gives a `List<Integer>` with 7 two times.', now: { T: 'Integer' }, out: '[7, 7]' },
        { do: '`twice("hi")`: now T is String. Nobody had to say so.', now: { T: 'String' } },
        { do: 'It gives a `List<String>`.', now: { T: 'String' }, out: '[hi, hi]' },
      ],
    },
    {
      t: 'use',
      good: [
        ['All collections', '`List<String>`, `Map<String, Integer>`.'],
        ['Helpers for any type', '`Collections.max`, `List.of`, `Optional<User>`.'],
      ],
      avoid: [
        'It works for one type only. Then write that type.',
      ],
    },
    { t: 'breakit', id: 'primitive', title: 'A list of numbers', say: 'It should print [5].' },
    {
      t: 'recap',
      mistakes: [
        ['You write `List xs`, without a label.', 'It compiles with a warning, and takes anything again.', 'Always fill it in: `List<String>`.'],
        ['You write `new T()`.', 'It does not compile: nobody knows what T can do.', 'Hand in a `Supplier<T>`.'],
      ],
      points: [
        'The label is checked while compiling.',
        'One class, many types, no casts.',
        'Only objects: `Integer`, not `int`.',
      ],
    },
    { t: 'arrange', id: 'swap', title: 'Swap a pair', goal: 'Write swapped() for a pair of any two types. Print 1 and a.' },
    {
      t: 'make',
      id: 'reversed',
      title: 'Backwards, for any type',
      task: 'Write the method `reversed`: it takes a `List<T>` and gives back a **new** list, back to front. main uses it for numbers and for words.',
      tests: [
        { input: '1 2 3\na b\n', output: '[3, 2, 1]\n[b, a]\n' },
        { input: '7\nx y z\n', output: '[7]\n[z, y, x]\n' },
        { input: '4 4 5\nq\n', output: '[5, 4, 4]\n[q]\n' },
      ],
      hints: ['Make a `List<T> out = new ArrayList<>();`.', 'Walk from the last place, `xs.size() - 1`, down to 0.', '`for (int i = xs.size() - 1; i >= 0; i--) out.add(xs.get(i));`'],
      slips: [
        { id: 'first-lost', out: ['[3, 2]\n[b]\n', '[]\n[z, y]\n', '[5, 4]\n[]\n'], say: 'The first item is not there: the loop stops before place 0.' },
        { id: 'as-it-was', out: ['[1, 2, 3]\n[a, b]\n', '[7]\n[x, y, z]\n', '[4, 4, 5]\n[q]\n'], say: 'The order is the same as before. Start at the end.' },
      ],
    },
    { t: 'check', ids: ['ge-ty-diamond', 'ge-ty-raw', 'ge-ty-static'] },
  ],
}

const bounds: Page = {
  id: 'bounds',
  title: 'Any type that can …',
  summary: 'T extends Comparable<T>.',
  blocks: [
    {
      t: 'start',
      title: 'Open to all who can run',
      scene: 'A race is open to everybody: old, young, from any town. There is one condition. You have to be able to run.',
      before: 'With a plain T, the compiler knows nothing about it, so you may call almost nothing.',
      trouble: 'You can store a T and give it back. But you can’t ask which of two is larger.',
      idea: 'Say **what T must be able to do**. Then you may use it, and only types that can do it fit.',
      like: [
        ['door', 'Open to everybody', '`<T>`'],
        ['checked', '“You must be able to run”', '`extends Comparable<T>`'],
        ['trophy', 'Who is ahead?', '`x.compareTo(best) > 0`'],
      ],
      terms: [
        ['Bound', 'The condition on T, written after `extends`.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-ge-bound', caption: 'Same digits, once as text, once as numbers.' },
    { t: 'syntax', id: 'bound', title: 'Ask for an ability' },
    {
      t: 'recipe',
      title: 'How to find the bound',
      steps: [
        ['Write the method, and see what you call on T.', 'Here: `compareTo`.'],
        ['Find the type that promises it.', '`Comparable` promises `compareTo`.'],
        ['Write it once: `<T extends Comparable<T>>`.', '`extends` is the word here for interfaces too.'],
        ['Need nothing? Then write no bound.', 'Each bound shuts some types out.'],
      ],
    },
    {
      t: 'lab',
      id: 'dates',
      title: 'It works for dates',
      ask: {
        q: '`max` was written long ago, for any T that can compare. What does it give for two dates?',
        options: ['The later one', 'The earlier one', 'It does not compile'],
        miss: ['', 'Dates compare by time, and max takes the larger one.', 'LocalDate has compareTo, and that is all max asks for.'],
        answer: 0,
        why: 'max knows nothing about dates. LocalDate brings its own order.',
      },
    },
    {
      t: 'worked',
      title: 'Dates and words',
      goal: 'Find the largest of two dates, then of three words, with one method.',
      lab: 'dates',
      rows: [
        { do: 'T is LocalDate. The best so far is the first one.', now: { best: '2027-02-06' } },
        { do: 'December 2026 comes earlier, so it is not larger.', now: { best: '2027-02-06' }, out: '2027-02-06' },
        { do: 'T is String now. Start with fig.', now: { best: 'fig' } },
        { do: 'tea comes after fig in the alphabet: a new best.', now: { best: 'tea' } },
        { do: 'dal comes before tea. tea stays.', now: { best: 'tea' }, out: 'tea' },
      ],
    },
    {
      t: 'use',
      good: [
        ['The library’s own helpers', '`Collections.sort` and `Collections.max` ask for Comparable in just this way.'],
        ['Any kind of number', '`<T extends Number>`: then `doubleValue()` is there.'],
      ],
      avoid: [
        'You call nothing on T. A bound then only keeps types out.',
      ],
    },
    { t: 'breakit', id: 'greater', title: 'The larger one', say: 'It should print 9.' },
    {
      t: 'recap',
      mistakes: [
        ['You write `<T implements Comparable<T>>`.', 'It does not compile.', 'It is always `extends` here.'],
        ['You write `<T extends Number>`, and then `a + b`.', 'It does not compile: + is only for the bare numbers.', '`a.doubleValue() + b.doubleValue()`.'],
      ],
      points: [
        'A bound says what T can do.',
        'What it promises, you may call.',
        'Types without it are refused while compiling.',
      ],
    },
    {
      t: 'make',
      id: 'clamp',
      title: 'Keep it between two',
      task: 'Write `clamp(x, low, high)` for **any type that can compare**: x if it lies between, else the nearer end. main tries it with numbers, then with words.',
      tests: [
        { input: '15 0 10\nm a f\n', output: '10\nf\n' },
        { input: '-3 0 10\nb c d\n', output: '0\nc\n' },
        { input: '5 0 10\nk a z\n', output: '5\nk\n' },
      ],
      hints: ['`static <T extends Comparable<T>> T clamp(T x, T low, T high)` is there.', '< does not work for T. Use `x.compareTo(low) < 0`.', '`if (x.compareTo(low) < 0) return low;` and the same for high.'],
      slips: [
        { id: 'one-end', out: ['10\nf\n', '-3\nb\n', '5\nk\n'], say: 'The upper end works. Values below low get through.' },
        { id: 'swapped', out: ['0\na\n', '10\nd\n', '5\nk\n'], say: 'A value that is too large gets the lower end. The two ends are the wrong way round.' },
      ],
    },
    { t: 'check', ids: ['ge-bo-word', 'ge-bo-two', 'ge-bo-may'] },
  ],
}

const wildcards: Page = {
  id: 'wildcards',
  title: 'Which lists fit?',
  summary: '? extends and ? super.',
  blocks: [
    {
      t: 'start',
      title: 'Take a fruit, or put one in?',
      scene: 'From a basket of apples, you can take “some fruit”. But you may not put a pear into it: its owner expects only apples.',
      before: 'A `List<Integer>` is not a `List<Number>`, though an Integer is a Number.',
      trouble: 'So a method for `List<Number>` refuses your list of ints, even if it only wants to read.',
      idea: 'Ask: do I **take out** or **put in**? For reading write `? extends`, for writing `? super`.',
      like: [
        ['hand', 'Taking “some fruit” out', '`List<? extends Number>`: read only'],
        ['inbox', 'Putting an apple in', '`List<? super Integer>`: write'],
        ['bag', 'A basket of something', '`List<?>`'],
      ],
      terms: [
        ['Wildcard', 'The `?`: some type that we don’t know.'],
        ['Producer', 'A list you take from.'],
        ['Consumer', 'A list you put into.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-ge-fits', caption: 'Try all three. Which one takes a List<Object>?' },
    { t: 'syntax', id: 'wild', title: 'Read from one, write to the other' },
    {
      t: 'recipe',
      title: 'Which one do I write?',
      steps: [
        ['You only read from it: `? extends Number`.', 'Whatever is inside, it is some kind of Number.'],
        ['You only write ints into it: `? super Integer`.', 'It takes Integers, whatever else it holds.'],
        ['You do both: no `?` at all.', 'Then only the exact type is safe.'],
        ['Use them for parameters, not for results.', 'Otherwise, every caller has to deal with the `?`.'],
      ],
    },
    {
      t: 'lab',
      id: 'array-trap',
      title: 'Arrays let it through',
      ask: {
        q: 'An Integer[] may stand in for a Number[]. `Number[] a = new Integer[1]; a[0] = 3.5;` What happens?',
        options: ['It does not compile', 'An exception while it runs', 'a[0] is 3'],
        miss: ['For arrays, the compiler lets it pass.', '', 'Nothing is rounded here.'],
        answer: 1,
        why: 'The array remembers that it holds Integers, and refuses. Lists catch this while compiling.',
      },
    },
    {
      t: 'worked',
      title: 'The method asks another way',
      goal: 'Which lists fit when it asks for some kind of Number?',
      algo: 'pl-java-ge-fits',
      input: { s: 'List<? extends Number>' },
    },
    {
      t: 'use',
      good: [
        ['`addAll`', 'It takes a `Collection<? extends E>`: apples may go into the fruit basket.'],
        ['`Collections.copy`', 'From `? extends T` into `? super T`: both in one line.'],
      ],
      avoid: [
        'Results of a method. Give back `List<Integer>`, and nobody has to guess.',
      ],
    },
    { t: 'breakit', id: 'sum-numbers', title: 'Add them up', say: 'It should print 6.0.' },
    {
      t: 'recap',
      mistakes: [
        ['You add 5 to a `List<? extends Number>`.', 'It does not compile: it may be a list of Doubles.', 'For writing, `? super Integer`.'],
        ['You mix up `List<Object>` and `List<?>`.', 'A `List<String>` fits only the second.', '`List<?>` for “a list of anything”.'],
      ],
      points: [
        'Take out: extends. Put in: super.',
        'Both: the exact type.',
        'Remember “PECS”: producer extends, consumer super.',
      ],
    },
    { t: 'arrange', id: 'copy', title: 'From one list to another', goal: 'Copy whole numbers into a list of Number. Print [1, 2].' },
    {
      t: 'make',
      id: 'longest',
      title: 'The largest of any numbers',
      task: 'Write `largest`: it takes a list of **any kind of Number** and gives the largest as a double. main calls it with a `List<Integer>`, then with a `List<Double>`.',
      tests: [
        { input: '3 9 4\n2.5 1.5\n', output: '9.0\n2.5\n' },
        { input: '-7 -2\n-0.5\n', output: '-2.0\n-0.5\n' },
        { input: '6\n0.25 7.75 7.5\n', output: '6.0\n7.75\n' },
      ],
      hints: ['The parameter is `List<? extends Number> xs`.', 'Each item is a Number, so `x.doubleValue()` works.', 'Start with the first one, not with 0: `double best = xs.get(0).doubleValue();`'],
      slips: [
        { id: 'from-zero', out: ['9.0\n2.5\n', '0.0\n0.0\n', '6.0\n7.75\n'], say: 'If all are below 0, it says 0. Start with the first number of the list.' },
        { id: 'whole', out: ['9.0\n2.0\n', '-2.0\n0.0\n', '6.0\n7.0\n'], say: 'The places after the point are lost. Take doubleValue, not intValue.' },
      ],
    },
    { t: 'check', ids: ['ge-wi-add', 'ge-wi-pecs', 'ge-wi-why'] },
    {
      t: 'deeper',
      title: 'Producer extends, consumer super',
      blocks: [
        {
          t: 'md',
          md: `Bloch's rule, **PECS**: if the list **p**roduces values for you, take \`extends\`. If it **c**onsumes yours, take \`super\`. If it does both, name the type exactly.

You see it all over the library: \`Collections.copy(List<? super T> dest, List<? extends T> src)\`, or \`list.sort(Comparator<? super E>)\`. A comparator for all Animals can sort a list of Dogs.

Use wildcards for parameters, never for results. Whoever calls you would have to live with the question mark.

Read more: Bloch, *Effective Java*, Item 31. Naftalin and Wadler, *Java Generics and Collections*.`,
        },
      ],
    },
  ],
}

const erasure: Page = {
  id: 'erasure',
  title: 'Rubbed out',
  summary: 'What is left when it runs.',
  blocks: [
    {
      t: 'start',
      title: 'Labels off before the truck leaves',
      scene: 'While packing, every box has a label, and someone checks each one. Before the truck leaves, the labels come off. On the road, all boxes look alike.',
      before: 'In 2004, millions of lines were in use that knew only the plain `List`.',
      trouble: 'Two kinds of list, old and new, would have split all programs in two.',
      idea: 'The types are **checked while compiling, then rubbed out**. So old and new code work together.',
      like: [
        ['tag', 'The label while packing', '`<String>` in your program'],
        ['checked', 'The check', 'the compiler'],
        ['truck', 'No labels on the road', 'the running program: just `ArrayList`'],
      ],
      terms: [
        ['Compile time', 'While javac reads your program.'],
        ['Run time', 'While the program is running.'],
        ['Erasure', 'The types in `< >` are left out of the finished program.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-ge-erase', caption: 'Take Integer. Which cell on the right changes?' },
    { t: 'syntax', id: 'left', title: 'What you can’t write, and what helps' },
    {
      t: 'recipe',
      title: 'What to do when the type is gone',
      steps: [
        ['Ask only what is still known: `x instanceof List<?>`.', 'That it is a list was not rubbed out.'],
        ['Need the type while it runs? Hand it in: `Class<T> type`.', 'That is an object, so it stays.'],
        ['Ask it: `type.isInstance(x)`, `type.cast(x)`.', 'They do what `x instanceof T` can’t.'],
        ['Take warnings about “unchecked” seriously.', 'There the compiler can’t check for you.'],
      ],
    },
    {
      t: 'lab',
      id: 'same-class',
      title: 'Are the classes the same?',
      ask: {
        q: 'a is an ArrayList<String>, b an ArrayList<Integer>. What does `a.getClass() == b.getClass()` say?',
        options: ['true', 'false', 'It does not compile'],
        miss: ['', 'There is one class, ArrayList. The types in brackets are gone.', 'getClass works on every object.'],
        answer: 0,
        why: 'Both are simply an ArrayList while the program runs.',
      },
    },
    {
      t: 'worked',
      title: 'Two lists, one class',
      goal: 'Ask a list of texts and a list of numbers for their class.',
      lab: 'same-class',
      rows: [
        { do: 'The compiler knows them apart: `a.add(5)` would be refused.', now: { a: 'ArrayList<String>', b: 'ArrayList<Integer>' } },
        { do: 'When the program runs, both are only an ArrayList.', now: { a: 'ArrayList', b: 'ArrayList' } },
        { do: 'So the two classes are the same one.', now: { a: 'ArrayList', b: 'ArrayList' }, out: 'true' },
        { do: 'And its name has no `<String>` in it.', out: 'class java.util.ArrayList' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reading compiler errors', '“Name clash: same erasure” means that two methods are alike once the types are gone.'],
        ['Reading data', 'Libraries for JSON ask you for a class, such as `User.class`, because T is gone.'],
      ],
      avoid: [
        'You want to test for `List<String>`. Look at the items instead.',
      ],
    },
    { t: 'breakit', id: 'instance', title: 'Is it a list?', say: 'It should print 2 items.' },
    {
      t: 'recap',
      mistakes: [
        ['You write `show(List<String> a)` and `show(List<Integer> b)`.', 'It does not compile: rubbed out, they are the same.', 'Give them two names.'],
        ['You force it with `(List<String>) x`.', 'No error here. It comes later, at an innocent line that reads an item.', 'Check each item.'],
      ],
      points: [
        'Checked first, then rubbed out.',
        'The running program knows only the plain class.',
        'Need the type? Hand in a `Class<T>`.',
      ],
    },
    {
      t: 'make',
      id: 'only',
      title: 'Pick out one type',
      task: 'Write `only(things, type)`: it gives a list of all the things that **are of that type**. T is gone at run time, so the class comes along as an object. main asks for the numbers, then for the words.',
      tests: [
        { input: '1 tea 2 milk\n', output: '[1, 2]\n[tea, milk]\n' },
        { input: 'a\n', output: '[]\n[a]\n' },
        { input: '5 6\n', output: '[5, 6]\n[]\n' },
      ],
      hints: ['`x instanceof T` is not possible. `type.isInstance(x)` asks the same.', '`type.cast(x)` gives you x as a T.', '`for (Object x : things) if (type.isInstance(x)) out.add(type.cast(x));`'],
      slips: [
        { id: 'others', out: ['[tea, milk]\n[1, 2]\n', '[a]\n[]\n', '[]\n[5, 6]\n'], say: 'These are the ones of the other type. Turn the question round.' },
        { id: 'only-first', out: ['[1]\n[tea]\n', '[]\n[a]\n', '[5]\n[]\n'], say: 'Only the first match is there. Go on through the whole list.' },
      ],
    },
    { t: 'check', ids: ['ge-er-new', 'ge-er-over', 'ge-er-true'] },
    {
      t: 'deeper',
      title: 'Why Java does it this way',
      blocks: [
        {
          t: 'md',
          md: `Generics came in 2004, with Java 5. By then there were millions of programs with plain \`List\`. Rubbing the types out let old and new code work together, without two kinds of lists.

C++ does the opposite: it writes a new class for each type. That is fast, but makes large programs, and errors show up late.

The price is paid with boxes: a \`List<Integer>\` holds arrows to objects, not numbers side by side. *Project Valhalla* works on that.

Read more: the [Java Language Specification, 4.6](https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html#jls-4.6). Bloch, *Effective Java*, Items 26 to 33.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [parameters, bounds, wildcards, erasure]
