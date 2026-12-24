import type { Page } from '@/learn/types'

/* Generics: the shared words. The Go is in in/go.ts. */

const funcPage: Page = {
  id: 'func',
  title: 'A type as a parameter',
  summary: 'Write it once. Go fills in the type.',
  blocks: [
    { t: 'viz', algo: 'pl-go-ge-func', caption: 'Put 2.5, 4.5 into the second slice.' },
    { t: 'syntax', id: 'func', title: 'Square brackets for types' },
    {
      t: 'lab',
      id: 'keys',
      title: 'Two at once',
      ask: {
        q: 'keys takes a map[K]V and gives a []K. It is called with a map[string]int. What type comes back?',
        options: ['[]int', '[]any', '[]string'],
        miss: ['V is int, but the keys are of type K.', 'Generics keep the real type. That is their point.', ''],
        answer: 2,
        why: 'K is string and V is int. So []K is a []string.',
      },
    },
    { t: 'breakit', id: 'two-types', title: 'The first or the second', say: 'It should print 2.5.' },
    { t: 'arrange', id: 'index', title: 'Where is it?', goal: 'Write `index` for slices of any type that can be compared. Print `1 -1`.' },
    {
      t: 'make',
      id: 'ends',
      title: 'Swap the ends',
      task: 'Write `swapEnds`: it exchanges the **first** and the **last** item of any slice. The first line has numbers, the second has words. Print both slices afterwards.',
      tests: [
        { input: '1 2 3 4\nx y\n', output: '[4 2 3 1]\n[y x]\n' },
        { input: '5\na b c d\n', output: '[5]\n[d b c a]\n' },
        { input: '7 8\ngo\n', output: '[8 7]\n[go]\n' },
      ],
      slips: [
        { id: 'reversed', out: ['[4 3 2 1]\n[y x]\n', '[5]\n[d c b a]\n', '[8 7]\n[go]\n'], say: 'You turned the whole slice around. The items in the middle should stay.' },
        { id: 'overwritten', out: ['[4 2 3 4]\n[y y]\n', '[5]\n[d b c d]\n', '[8 8]\n[go]\n'], say: 'The first item is lost before you use it. Assign both at once: `a, b = b, a`.' },
      ],
      hints: ['`func swapEnds[T any](xs []T)`', 'It needs no result, because it writes into the array of xs.', '`xs[0], xs[n] = xs[n], xs[0]`, with n as the last place.'],
    },
    { t: 'check', ids: ['ge-fu-infer', 'ge-fu-any', 'ge-fu-same'] },
    {
      t: 'deeper',
      title: 'What the compiler makes of it',
      blocks: [
        {
          t: 'md',
          md: `The compiler checks the body of a generic function once, for every type that the constraint allows. Then it makes machine code for the types you use. Types with the same shape in memory, such as all pointers, share one version and get a small table with the differences.

So there is no conversion to \`any\` and no question about the type while it runs.

Generics came with Go 1.18, in 2022. Older books and programs do without them.

Read more: the Go blog, [An Introduction to Generics](https://go.dev/blog/intro-generics), and the [tutorial](https://go.dev/doc/tutorial/generics). Bodner, *Learning Go*, chapter 8. Harsanyi, *100 Go Mistakes*, number 9.`,
        },
      ],
    },
  ],
}

const constraintsPage: Page = {
  id: 'constraints',
  title: 'What T must be able to do',
  summary: 'The constraint says which types may come in.',
  blocks: [
    { t: 'viz', algo: 'pl-go-ge-constraints', caption: 'Try string. Who turns it away?' },
    { t: 'syntax', id: 'constraints', title: 'From all types to a few' },
    {
      t: 'lab',
      id: 'bigger',
      title: 'Bigger words',
      ask: {
        q: 'bigger[T cmp.Ordered] uses a > b. What does bigger("tea", "biscuits") give?',
        options: ['tea', 'biscuits', 'It does not compile'],
        miss: ['', 'The longer word is not the bigger one. Texts are compared by the alphabet.', 'Strings can be compared with >, so they are on the list.'],
        answer: 0,
        why: 't comes after b in the alphabet, so tea is the bigger one.',
      },
    },
    { t: 'breakit', id: 'any-less', title: 'The smaller one', say: 'It should print 3.' },
    {
      t: 'make',
      id: 'sums',
      title: 'Add up anything',
      task: 'Write the constraint `number` and one function `sum`. The first line has whole numbers, the second has decimals. Print both sums.',
      tests: [
        { input: '1 2 3\n0.5 0.75\n', output: '6\n1.25\n' },
        { input: '10\n2.5 2.5\n', output: '10\n5\n' },
        { input: '-4 4\n1.5\n', output: '0\n1.5\n' },
      ],
      slips: [
        { id: 'through-int', out: ['6\n0\n', '10\n4\n', '0\n1\n'], say: 'The digits after the point are lost. Keep s as a T, and do not turn x into an int.' },
        { id: 'skips-first', out: ['5\n0.75\n', '0\n2.5\n', '4\n0\n'], say: 'The first number of each line is not counted. Where does your loop begin?' },
      ],
      hints: ['`type number interface { ~int | ~float64 }`', '`func sum[T number](xs []T) T`', '`var s T` begins at zero, whatever T is.'],
    },
    { t: 'check', ids: ['ge-co-equal', 'ge-co-tilde', 'ge-co-body'] },
    {
      t: 'deeper',
      title: 'Constraints are interfaces',
      blocks: [
        {
          t: 'md',
          md: `Any interface can be a constraint. \`[T fmt.Stringer]\` lets in all types with a \`String\` method, and you may call it inside.

An interface with a list of types, such as \`~int | ~float64\`, can **only** be a constraint. You cannot declare a variable of it.

\`any\` allows almost nothing inside: assign, pass on, take the address. \`comparable\` adds == and !=. \`cmp.Ordered\` adds <, and holds all integers, floats and strings.

Read more: the Go spec, [Type constraints](https://go.dev/ref/spec#Type_constraints), and the package [cmp](https://pkg.go.dev/cmp#Ordered). Bodner, *Learning Go*, chapter 8, “Use Type Terms to Specify Operators”. Harsanyi, *100 Go Mistakes*, number 9.`,
        },
      ],
    },
  ],
}

const typesPage: Page = {
  id: 'types',
  title: 'Types with a T inside',
  summary: 'One stack for numbers, texts and everything else.',
  blocks: [
    { t: 'viz', algo: 'pl-go-ge-types', caption: 'Use 3, 8. What does the empty stack give now?' },
    { t: 'syntax', id: 'types', title: 'A type with a parameter' },
    {
      t: 'lab',
      id: 'set',
      title: 'A set of anything',
      ask: {
        q: 'set[T] is a map[T]bool, and add puts x in. tea, egg and tea are added. What is len(s)?',
        options: ['3', '2', '1'],
        miss: ['A map has each key only once.', '', 'egg is a different key.'],
        answer: 1,
        why: 'The second tea finds its place already taken.',
      },
    },
    { t: 'breakit', id: 'nil-t', title: 'Nothing there', say: 'It should print 0 false.' },
    {
      t: 'make',
      id: 'unique',
      title: 'Each one once',
      task: 'Write the type `set[T comparable]` with a method `add` that says whether x was **new**. Use it to print each line without repeats, in the **first** order. Line one has numbers, line two words.',
      tests: [
        { input: '3 1 3 1 2\nb a b\n', output: '[3 1 2]\n[b a]\n' },
        { input: '5 5\nx\n', output: '[5]\n[x]\n' },
        { input: '1 2 1\nto be or not to be\n', output: '[1 2]\n[to be or not]\n' },
      ],
      slips: [
        { id: 'neighbours', out: ['[3 1 3 1 2]\n[b a b]\n', '[5]\n[x]\n', '[1 2 1]\n[to be or not to be]\n'], say: 'Only repeats that stand side by side are gone. Ask the set about every item.' },
        { id: 'the-repeats', out: ['[3 1]\n[b]\n', '[5]\n[]\n', '[1]\n[to be]\n'], say: 'You keep the ones that were **not** new. Turn the question around.' },
      ],
      hints: ['`type set[T comparable] map[T]bool`', 'In add: `if s[x] { return false }`, then `s[x] = true` and `return true`.', 'A function `unique[T comparable](xs []T) []T` makes a `set[T]{}` and asks it.'],
    },
    { t: 'check', ids: ['ge-ty-write', 'ge-ty-two', 'ge-ty-zero'] },
    {
      t: 'deeper',
      title: 'What the library has',
      blocks: [
        {
          t: 'md',
          md: `Before you write a type of your own, look into the library: \`slices\` and \`maps\` hold generic functions. \`atomic.Pointer[T]\` is a generic type.

The old \`container/list\` is not generic. It keeps values as \`any\`, and you have to ask for the type each time you take one out.

Inside a method, you write the name of the parameter again, without its constraint: \`func (s *stack[T]) push(x T)\`. The letter may even be another one.

Read more: the Go spec, [Type parameter declarations](https://go.dev/ref/spec#Type_parameter_declarations). Bodner, *Learning Go*, chapter 8, “Generic Functions Abstract Algorithms”. Donovan and Kernighan, 6.5, builds a set of small numbers without generics.`,
        },
      ],
    },
  ],
}

const convertPage: Page = {
  id: 'convert',
  title: 'Functions for every slice',
  summary: 'The loop stays. Only the question changes.',
  blocks: [
    { t: 'viz', algo: 'pl-go-ge-convert', caption: 'Which of the two slices could hold texts?' },
    { t: 'syntax', id: 'convert', title: 'Two type parameters' },
    {
      t: 'lab',
      id: 'itoa',
      title: 'Pass a function by its name',
      ask: {
        q: 'convert gets []int{1, 20} and strconv.Itoa. What is printed with %q?',
        options: ['[1 20]', '["1" "20"]', '["1 20"]'],
        miss: ['Itoa makes texts, and %q shows their quotes.', '', 'Each item goes through the function on its own.'],
        answer: 1,
        why: 'Itoa takes an int and gives a string. So the result is a []string.',
      },
    },
    { t: 'breakit', id: 'no-infer', title: 'An empty list', say: 'It should print 0.' },
    { t: 'arrange', id: 'fold', title: 'From many to one', goal: 'Write `fold`: it goes through a slice and keeps one value up to date. Print 10.' },
    {
      t: 'make',
      id: 'filter',
      title: 'Keep only some',
      task: 'Write `filter(xs, keep)` for any slice. From the first line, keep the **even** numbers. From the second, keep the words with **more than 3** letters.',
      tests: [
        { input: '1 2 3 4\ntea milk oil\n', output: '[2 4]\n[milk]\n' },
        { input: '7 9\nbread jam\n', output: '[]\n[bread]\n' },
        { input: '0 -2 5\na bb ccc\n', output: '[0 -2]\n[]\n' },
      ],
      slips: [
        { id: 'thrown-out', out: ['[1 3]\n[tea oil]\n', '[7 9]\n[jam]\n', '[5]\n[a bb ccc]\n'], say: 'These are the ones that should go. keep says true for those that **stay**.' },
        { id: 'first-only', out: ['[2]\n[milk]\n', '[]\n[bread]\n', '[0]\n[]\n'], say: 'It stops after the first one that fits. Return only when the loop is over.' },
      ],
      hints: ['`func filter[T any](xs []T, keep func(T) bool) []T`', 'Append x to a new slice if `keep(x)` is true.', 'Call it with `func(n int) bool { return n%2 == 0 }`.'],
    },
    { t: 'check', ids: ['ge-cv-when', 'ge-cv-iface', 'ge-cv-explicit'] },
    {
      t: 'deeper',
      title: 'When to use generics, and when not',
      blocks: [
        {
          t: 'md',
          md: `Good places: containers such as stacks and sets, and functions that work on slices, maps and channels of any type.

If you only call a method of the value, an interface is simpler: \`func save(w io.Writer)\`, not \`func save[W io.Writer](w W)\`. And if each type needs other code, you need methods, not generics.

A good order: write the function for one type first. Make it generic when you need it for the second.

A chain of convert and filter is less common in Go than in JavaScript. A plain loop is often clearer, and no slice is made in between.

Read more: the Go blog, [When To Use Generics](https://go.dev/blog/when-generics). Bodner, *Learning Go*, chapter 8. Harsanyi, *100 Go Mistakes*, number 9.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [funcPage, constraintsPage, typesPage, convertPage]
