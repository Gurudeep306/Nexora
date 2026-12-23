import type { Page } from '@/learn/types'

/* Generics in Java: the shared words. The Java is in in/java.ts. */

const parameters: Page = {
  id: 'type-parameter',
  title: 'A type to fill in',
  summary: 'Box<T>: one class for all.',
  blocks: [
    { t: 'viz', algo: 'pl-java-ge-early', caption: 'Now make it a List<Integer>. How far does the program get?' },
    { t: 'syntax', id: 'box', title: 'T stands for any type' },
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
    { t: 'breakit', id: 'primitive', title: 'A list of numbers', say: 'It should print [5].' },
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
    { t: 'viz', algo: 'pl-java-ge-bound', caption: 'Same digits, once as text, once as numbers.' },
    { t: 'syntax', id: 'bound', title: 'Ask for an ability' },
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
    { t: 'breakit', id: 'greater', title: 'The larger one', say: 'It should print 9.' },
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
    { t: 'viz', algo: 'pl-java-ge-fits', caption: 'Try all three. Which one takes a List<Object>?' },
    { t: 'syntax', id: 'wild', title: 'Read from one, write to the other' },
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
    { t: 'breakit', id: 'sum-numbers', title: 'Add them up', say: 'It should print 6.0.' },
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
    { t: 'viz', algo: 'pl-java-ge-erase', caption: 'Take Integer. What is different in the class file? Only the cast.' },
    { t: 'syntax', id: 'left', title: 'What you can’t write, and what helps' },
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
    { t: 'breakit', id: 'instance', title: 'Is it a list?', say: 'It should print 2 items.' },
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
