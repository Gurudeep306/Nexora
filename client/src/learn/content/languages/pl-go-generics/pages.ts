import type { Page } from '@/learn/types'

/* Generics: the shared words. The Go is in in/go.ts. */

const funcPage: Page = {
  id: 'func',
  title: 'A type as a parameter',
  summary: 'Write it once. Go fills in the type.',
  blocks: [
    {
      t: 'start',
      title: 'Why one function for many types',
      scene: 'A baker has one mould and makes the same cake with chocolate or with lemon. Nobody buys a new mould for each taste.',
      before: 'Without this idea, you write swapInts, swapTexts and swapPrices: the same lines three times.',
      trouble: 'A mistake in one of them stands in all three, and you correct only two.',
      idea: 'Leave a **gap for the type** and call it T. Each call fills the gap.',
      like: [
        ['square', 'The mould', 'the **function**'],
        ['food', 'What goes into it', 'the type **T**'],
        ['tick', 'The cake in this taste', 'the call with `[]int`'],
      ],
      terms: [
        ['Type parameter', 'A name for a type that is filled in later, such as T.'],
        ['Generic', 'Written with a type parameter.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-ge-story-mould', caption: 'The mould has no taste. It gets one with each cake.' },
    {
      t: 'reason',
      steps: [
        ['What is the same in the three functions?', 'Every line. Only one word is different, the type.'],
        ['Does the code care about the type?', 'Not here. It only moves items, and never looks into them.'],
        ['Could I take `any` for all of them?', 'Then Go forgets what is inside. A `[]int` does not even fit into a `[]any`.'],
        ['What do I want instead?', 'The type should stay known. But it is chosen only when somebody calls the function.'],
        ['What do I call something that is chosen at the call?', 'A parameter. Until now that was a value. Here it is a type.'],
        ['How do I write it?', '`func last[T any](xs []T) T`. T is a **type parameter**, and Go fills it in at each call.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-ge-func', caption: 'Put 2.5, 4.5 into the second slice.' },
    { t: 'syntax', id: 'func', title: 'Square brackets for types' },
    {
      t: 'recipe',
      title: 'How to write one',
      steps: [
        ['Write it for one type first.', 'Then you see what depends on the type.'],
        ['Put `[T any]` after the name.', 'It says: T is a type, and every type will do.'],
        ['Write T where the type stood: `(xs []T)`.', 'All these places get the same type.'],
        ['Call it as usual.', 'Go sees from the argument what T is.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Keys of a map, step by step',
      goal: 'See which types go into the gaps.',
      lab: 'keys',
      rows: [
        { do: 'price has texts as keys and ints as values.', now: { price: 'map[tea:4]' } },
        { do: 'In the call, Go fills in the two gaps.', now: { K: 'string', V: 'int' } },
        { do: 'So the result is a slice of strings.', now: { K: 'string', V: 'int' }, out: '[]string' },
        { do: 'The keys themselves.', now: { K: 'string', V: 'int' }, out: '[tea]' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which T?',
          ask: '`first(xs []T) T` gives the first item. You call it with a slice of texts, om and asha. What is T?',
          work: ['The function asks for a []T.', 'It gets a []string.', 'So T is string, for this call.'],
          answer: 'string. The result is om, and Go knows that it is a string.',
        },
        {
          title: 'Two types at once',
          ask: 'The header is `pair[T any](a, b T)`. Is `pair(1, "tea")` allowed?',
          work: ['1 is an int, so T would be int.', '"tea" is a string, so T would be string.', 'In one call, T is only one type.'],
          answer: 'No. With `[A, B any](a A, b B)`, it would be.',
        },
        {
          title: 'Yes and no',
          ask: 'The second slice of the animation now holds true and false. What is T there?',
          algo: 'pl-go-ge-func',
          input: { b: '[]bool{true, false}' },
          answer: 'bool. The function was not changed for that.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The package slices', '`slices.Reverse` and `slices.Contains` work for every slice.'],
        ['Your own small helpers', 'The last item, a swap, a copy without repeats.'],
      ],
      avoid: ['You have one type only. Write it plainly. You can add T on the day the second one comes.'],
    },
    { t: 'breakit', id: 'two-types', title: 'The first or the second', say: 'It should print 2.5.' },
    {
      t: 'recap',
      mistakes: [
        ['Two arguments of different types for one T.', 'Go refuses the second one.', 'Convert one, or use two parameters.'],
        ['Using any instead of T.', 'The result has lost its type.', '`[T any]`, and T in the header.'],
      ],
      points: [
        'T is a gap for a type.',
        'Go fills it in from the arguments.',
        'In one call, T is the same everywhere.',
        'The type is checked before the program runs.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why not every type may come in',
      scene: '“Wanted: driver. You need a licence.” Without that line, people apply who can’t drive. With it, you can hand out the keys.',
      before: 'With any, every type may come: numbers, but also maps and functions.',
      trouble: 'You can’t add two maps. So Go does not let you write + at all.',
      idea: 'Say what T must be able to do. In return, you may **use exactly that** in the body.',
      like: [
        ['people', 'Those who apply', '**types**'],
        ['id', 'The licence', 'the **constraint**'],
        ['key', 'What you may then do', '`+`, `<` or `==`'],
      ],
      terms: [
        ['Constraint', 'An interface that says which types may stand for T.'],
        ['~int', 'int, and all types made from int, such as `type day int`.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-ge-story-licence', caption: 'No licence, no keys. You find out at the door, not on the road.' },
    {
      t: 'reason',
      steps: [
        ['What does sum do with the items?', 'It adds them: `s += x`.'],
        ['Can every type do that?', 'No. Numbers can, but not maps, and not functions.'],
        ['When do I want to hear about it?', 'Before the program runs, and at the place where someone hands over the wrong thing.'],
        ['So what is missing in the header?', 'A condition: only types that can be added.'],
        ['How do I say which ones?', 'I list them: `~int | ~float64`. The ~ also lets in types that are made from these.'],
        ['What do I get for it?', 'Inside, I may use whatever all on the list can do. Such a condition is a **constraint**.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-ge-constraints', caption: 'Try string. Who turns it away?' },
    { t: 'syntax', id: 'constraints', title: 'From all types to a few' },
    {
      t: 'recipe',
      title: 'How to choose it',
      steps: [
        ['Look at the body: what do you do with T?', 'Only this has to be allowed.'],
        ['Only passing it on? `any`.', 'Every type can be copied.'],
        ['== or a key in a map? `comparable`.', 'It lets in all types that have ==.'],
        ['< as well? `cmp.Ordered`. For +, write a list with `|`.', 'Only numbers and texts can be put in order.'],
      ],
    },
    {
      t: 'lab',
      id: 'bigger',
      title: 'Bigger words',
      ask: {
        q: 'bigger[T cmp.Ordered] uses a > b. What does bigger("tea", "biscuits") give?',
        options: ['biscuits', 'tea', 'It does not compile'],
        miss: ['The longer word is not the bigger one. Texts are compared by the alphabet.', '', 'Strings can be compared with >, so they are on the list.'],
        answer: 1,
        why: 't comes after b in the alphabet, so tea is the bigger one.',
      },
    },
    {
      t: 'worked',
      title: 'The larger one, step by step',
      goal: 'Use one function for texts and decimals.',
      lab: 'bigger',
      rows: [
        { do: 'Go sees two texts: T is string. It has >, so it may come in.', now: { T: 'string' } },
        { do: '"tea" stands behind "biscuits" in the alphabet, so it is the larger one.', now: { T: 'string' }, out: 'tea' },
        { do: 'The next call has decimals.', now: { T: 'float64' }, out: '2.5' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Looking for an item',
          ask: '`indexOf(xs, x)` walks along and compares with ==. Which constraint does T need?',
          work: ['any is too little: two maps can’t be compared with ==.', '`cmp.Ordered` is too much: nobody asks which one is smaller.'],
          answer: '`comparable`. Ask for just what the body uses.',
        },
        {
          title: 'The longer list',
          ask: '`longer(a, b []T) []T` compares the lengths and returns one of the two. Which constraint?',
          work: ['len belongs to the slice, not to T.', 'The items are never looked at.'],
          answer: '`any`. There is a < in the body, but not between two values of type T.',
        },
        {
          title: 'Texts in the sum',
          ask: 'The animation calls sum with a slice of string. What does the compiler say?',
          algo: 'pl-go-ge-constraints',
          input: { t: 'string' },
          answer: 'No: string is not on the list. That is so even though texts have a +.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Sums and averages', 'One function for ints and decimals.'],
        ['The largest, the smallest', '`cmp.Ordered` is all you need.'],
      ],
      avoid: ['T needs a method, and nothing else. Then a plain interface as the parameter is simpler.'],
    },
    { t: 'breakit', id: 'any-less', title: 'The smaller one', say: 'It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['any, and then < in the body.', 'Go refuses the line with <.', '`cmp.Ordered`'],
        ['Leaving out the ~.', 'Your own `type price float64` may not come in.', '`~float64`'],
      ],
      points: [
        'The constraint says who may come in.',
        'It also says what the body may do.',
        'any, comparable, cmp.Ordered: from loose to strict.',
        '~ also lets in the types made from it.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why a box should know what is in it',
      scene: 'A guest list at the door: each name counts once. Another door has ticket numbers instead of names. The rule is the same.',
      before: 'Without this idea, you write nameSet and numberSet, or one box for everything.',
      trouble: 'In a box for everything, a number can lie among the names. You notice it when you take it out.',
      idea: 'Write the type **once, with a gap**. `set[string]` and `set[int]` are then two real types.',
      like: [
        ['form', 'The empty list', '`set[T]`'],
        ['people', 'The one for names', '`set[string]`'],
        ['ticket', 'The one for ticket numbers', '`set[int]`'],
      ],
      terms: [
        ['Zero value', 'What a type has when nobody has set it: 0, "", false or nil.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-ge-story-guests', caption: 'Then type numbers: another door, the same rule.' },
    {
      t: 'reason',
      steps: [
        ['What does the list at the door do?', 'It takes an entry, and says whether it was there before.'],
        ['Does it matter what an entry is?', 'No. I only have to see whether two entries are the same.'],
        ['Why not one list for everything?', 'Then a ticket number may stand among the names, and nobody notices.'],
        ['What should be fixed for each list?', 'One kind of entry: names at this door, numbers at the other.'],
        ['Who fixes it?', 'Whoever makes the list: `set[string]{}` or `set[int]{}`.'],
        ['What do both come from?', 'From one plan with a gap, a **generic type**: `type set[T comparable] map[T]bool`. Its methods carry the T along.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-ge-types', caption: 'Use 3, 8. What does the empty stack give now?' },
    { t: 'syntax', id: 'types', title: 'A type with a parameter' },
    {
      t: 'recipe',
      title: 'How to write such a type',
      steps: [
        ['Put the parameter after the name: `type set[T comparable]`.', 'Keys of a map need ==.'],
        ['Repeat T in each receiver: `func (s set[T]) add(x T)`.', 'The method belongs to the set of this T.'],
        ['Say the type when you make one: `set[string]{}`.', 'There is no argument from which Go could see it.'],
        ['Nothing to return? `var zero T`.', 'It is right for every T, and nil is not.'],
      ],
    },
    {
      t: 'lab',
      id: 'set',
      title: 'A set of anything',
      ask: {
        q: 'set[T] is a map[T]bool, and add puts x in. tea, egg and tea are added. What is len(s)?',
        options: ['2', '3', '1'],
        miss: ['', 'A map has each key only once.', 'egg is a different key.'],
        answer: 0,
        why: 'The second tea finds its place already taken.',
      },
    },
    {
      t: 'worked',
      title: 'Three visits, two guests, step by step',
      goal: 'See why tea counts once.',
      lab: 'set',
      rows: [
        { do: 'Make a set for texts.', now: { s: 'empty' } },
        { do: 'Add tea, then egg.', now: { s: 'tea, egg' } },
        { do: 'Add tea again. The key is there already, so nothing changes.', now: { s: 'tea, egg' } },
        { do: 'Print how many there are.', now: { s: 'tea, egg' }, out: '2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'What comes out?',
          ask: '`type box[T any] struct{ v T }`. What type has the v of `box[int]{7}`? Can you add 1 to it?',
          work: ['int stands in the brackets, so T is int.', 'Then v is an int, not “something”.'],
          answer: 'It is an int, and `b.v + 1` is 8. Nobody has to ask for the type.',
        },
        {
          title: 'An empty stack',
          ask: 'pop finds a `stack[int]` empty. What does it return?',
          work: ['It must return a T, but there is none.', '`var zero T` is the zero value of T, here 0.', 'The second result says that it does not count.'],
          answer: '0 and false. A real 0 on the stack would come with true.',
        },
        {
          title: 'A stack of bools',
          ask: 'The animation gets true and false. What does the plan look like for this type?',
          algo: 'pl-go-ge-types',
          input: { v: 'true, false' },
          answer: 'bool stands wherever T stood. For the empty stack, the zero value is false.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Boxes for data', 'Stacks, queues, sets, trees.'],
        ['A result or an error in one value', 'One type, for all kinds of results.'],
      ],
      avoid: ['A slice or a map does the job. Don’t build a type around it without a reason.'],
    },
    { t: 'breakit', id: 'nil-t', title: 'Nothing there', say: 'It should print 0 false.' },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out the type: `var s stack`.', '“without instantiation”', '`var s stack[int]`'],
        ['Returning nil for “nothing there”.', 'Go refuses: T could be an int.', '`var zero T`, and a bool.'],
      ],
      points: [
        '`stack[T]` is a plan, `stack[int]` a type.',
        'Two different T make two different types.',
        'Methods repeat the T.',
        'var zero T is empty for every type.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why you hand over the question',
      scene: 'A sieve is always shaken in the same way. Only the net changes: fine for flour, wide for beans.',
      before: 'Without this idea, you write a loop with an if for even numbers, and another one for long words.',
      trouble: 'The loop is the same each time. Only the question in the middle is different.',
      idea: 'Write the loop once, and let the caller **hand over the question** as a function.',
      like: [
        ['filter', 'The sieve', '`filter`'],
        ['grid', 'The net you put in', 'the function **keep**'],
        ['tick', 'What stays', 'the **result**'],
      ],
      terms: [
        ['Function as a value', 'A function without a name that you give to another function.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-ge-story-sieve', caption: 'Change the net, and shake in the same way.' },
    {
      t: 'reason',
      steps: [
        ['What do I do with the flour and with the beans?', 'The same: one after the other, does it stay or not?'],
        ['What is different?', 'Only the question that decides it.'],
        ['Where does it stand in my loop?', 'In the middle, in the if. All around it stays the same.'],
        ['Can I take it out of there?', 'Yes, if I can hand it over, as I hand over a number.'],
        ['What is a question, in code?', 'Something that gets an item, and answers true or false.'],
        ['What is that in Go?', 'A **function as a value**: `keep func(T) bool`. The loop calls `keep(x)`, and the caller brings the question.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-ge-convert', caption: 'Which of the two slices could hold texts?' },
    { t: 'syntax', id: 'convert', title: 'Two type parameters' },
    {
      t: 'recipe',
      title: 'How to write filter',
      steps: [
        ['Head: `func filter[T any](xs []T, keep func(T) bool) []T`.', 'keep gets one item and says yes or no.'],
        ['Walk through xs, and call `keep(x)`.', 'filter need not know what is asked.'],
        ['yes? Append x to the result.', 'The old slice stays as it is.'],
        ['Other type coming out? Two parameters, A and B.', 'From words to lengths, for example.'],
      ],
    },
    {
      t: 'lab',
      id: 'itoa',
      title: 'Pass a function by its name',
      ask: {
        q: 'convert gets []int{1, 20} and strconv.Itoa. What is printed with %q?',
        options: ['["1" "20"]', '[1 20]', '["1 20"]'],
        miss: ['', 'Itoa makes texts, and %q shows their quotes.', 'Each item goes through the function on its own.'],
        answer: 0,
        why: 'Itoa takes an int and gives a string. So the result is a []string.',
      },
    },
    {
      t: 'worked',
      title: 'Numbers become texts, step by step',
      goal: 'Follow the types A and B.',
      lab: 'itoa',
      rows: [
        { do: 'We hand over ints and the function Itoa: from int to string.', now: { A: 'int', B: 'string' } },
        { do: 'Itoa(1) gives "1".', now: { out: '["1"]' } },
        { do: 'Itoa(20) gives "20".', now: { out: '["1" "20"]' } },
        { do: 'Print the slice and its type.', now: { out: '["1" "20"]' }, out: '["1" "20"] []string' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Under 100 rupees',
          ask: 'The prices are 40, 250 and 90. keep says `p < 100`. What does filter return?',
          work: ['40: true, so it goes into the result.', '250: false.', '90: true.'],
          answer: '`[40 90]`. For another limit, you hand over another function.',
        },
        {
          title: 'From names to lengths',
          ask: '`convert(names, …)` gets om and asha, and a function that gives the length. What are A, B and the result?',
          work: ['The names go in, so A is string.', 'The lengths come out, so B is int.', 'om gives 2, asha gives 4.'],
          answer: 'A is string, B is int, and the result is `[2 4]`.',
        },
        {
          title: 'Longer and longer',
          ask: 'The animation gets a, bb and ccc. What is in out?',
          algo: 'pl-go-ge-convert',
          input: { w: 'a bb ccc' },
          answer: '1, 2 and 3. One number for each word, in the same order.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Clear small questions', 'Only the paid orders, only the words with more than 3 letters.'],
        ['In the library', '`slices.DeleteFunc` and `slices.IndexFunc` ask your function.'],
      ],
      avoid: ['The loop does more than one thing. A plain for loop is easier to read, and to stop early.'],
    },
    { t: 'breakit', id: 'no-infer', title: 'An empty list', say: 'It should print 0.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling keep without looking at its answer.', 'Everything stays.', '`if keep(x) { … }`'],
        ['Handing over `len`.', 'Go refuses: len is built in and not a value.', '`func(w string) int { return len(w) }`'],
      ],
      points: [
        'The loop stays, the question changes.',
        'filter: same type, fewer items.',
        'convert: same number, perhaps another type.',
        'In Go, a plain loop is often the better choice.',
      ],
    },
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
