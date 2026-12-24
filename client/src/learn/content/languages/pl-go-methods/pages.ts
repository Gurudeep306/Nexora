import type { Page } from '@/learn/types'

/* Methods: the shared words. The Go is in in/go.ts. */

const methodPage: Page = {
  id: 'method',
  title: 'A function on a type',
  summary: 'The value before the dot is the first argument.',
  blocks: [
    { t: 'viz', algo: 'pl-go-me-method', caption: 'Change the box. Which name does area use for it?' },
    { t: 'syntax', id: 'method', title: 'The receiver' },
    {
      t: 'lab',
      id: 'chain',
      title: 'Two dots',
      ask: {
        q: 'double gives back a rect with both sides doubled. box is 3 by 4. What does box.double().area() print?',
        options: ['24', '48', '12'],
        miss: ['Both sides are doubled, not only one.', '', 'That is the area of box itself. The second dot works on the result of double.'],
        answer: 1,
        why: 'First comes a rect of 6 by 8. Its area is 48.',
      },
    },
    { t: 'breakit', id: 'no-dot', title: 'The area of a box', say: 'It should print 12.' },
    {
      t: 'make',
      id: 'fits',
      title: 'Two rectangles',
      task: 'Read width and height of two rectangles. Write a method `fits` that says whether one rectangle fits **into another**, turned or not. Print it for the first into the second.',
      tests: [
        { input: '3 4 5 6\n', output: 'true\n' },
        { input: '6 2 3 7\n', output: 'true\n' },
        { input: '5 5 4 9\n', output: 'false\n' },
      ],
      slips: [
        { id: 'not-turned', out: ['true\n', 'false\n', 'false\n'], say: 'It works only if nobody turns the rectangle. 6 by 2 fits into 3 by 7 when it stands upright.' },
        { id: 'other-way', out: ['false\n', 'false\n', 'false\n'], say: 'You asked whether the second fits into the first. What stands before the dot?' },
        { id: 'by-area', out: ['true\n', 'true\n', 'true\n'], say: 'A smaller area is not enough. 5 by 5 does not go into 4 by 9.' },
      ],
      hints: ['`func (r rect) fits(big rect) bool`', 'It fits as it is if both sides are not larger than those of big.', 'Turned: compare `r.w` with `big.h` and `r.h` with `big.w`.'],
    },
    { t: 'check', ids: ['me-me-first', 'me-me-where', 'me-me-same'] },
    {
      t: 'deeper',
      title: 'Is it really just a function?',
      blocks: [
        {
          t: 'md',
          md: `Yes. \`rect.area\` is an ordinary function with the type \`func(rect) int\`. So \`rect.area(box)\` does the same as \`box.area()\`. And \`f := box.area\` keeps a function that already has a copy of box inside.

There is no \`this\` and no \`self\`. By custom the receiver gets one or two letters, the same in all methods of the type: \`r\` for rect.

A method must stand in the same package as its type. So you cannot add one to \`int\` or \`time.Time\`.

Read more: the Go spec, [Method declarations](https://go.dev/ref/spec#Method_declarations). Donovan and Kernighan, 6.1 and 6.4. Bodner, *Learning Go*, chapter 7, “Methods”.`,
        },
      ],
    },
  ],
}

const receiverPage: Page = {
  id: 'receiver',
  title: 'Value or pointer?',
  summary: 'A method that changes something needs a pointer.',
  blocks: [
    { t: 'viz', algo: 'pl-go-me-receiver', caption: 'Watch c.n in main. When does it change?' },
    { t: 'syntax', id: 'receivers', title: 'One star' },
    {
      t: 'lab',
      id: 'mixed',
      title: 'Three calls',
      ask: {
        q: 'c.n is 0. up has a pointer receiver, peek a value receiver, and both add 1. Now: c.up(), c.peek(), c.up(). What is c.n?',
        options: ['1', '2', '3'],
        miss: ['Both calls of up count.', '', 'peek added its 1 to a copy.'],
        answer: 1,
        why: 'Only the two calls of up reach the real counter.',
      },
    },
    { t: 'breakit', id: 'lost', title: 'Pay in', say: 'It should print 50.' },
    { t: 'arrange', id: 'light', title: 'A light switch', goal: 'Write a method that turns the light on or off and counts. It should print `true 1`.' },
    {
      t: 'make',
      id: 'stack',
      title: 'A stack',
      task: 'Write the type `stack` with the methods `push` and `pop`. The input holds numbers and `-`. A number goes **onto** the stack. A `-` takes the **top one** off and prints it, or `empty`.',
      tests: [
        { input: '1 2 - 3 - -\n', output: '2\n3\n1\n' },
        { input: '- 7 -\n', output: 'empty\n7\n' },
        { input: '4 - -\n', output: '4\nempty\n' },
      ],
      slips: [
        { id: 'queue', out: ['1\n2\n3\n', 'empty\n7\n', '4\nempty\n'], say: 'You take the oldest one, from the front. A stack gives back the newest.' },
        { id: 'stays', out: ['2\n3\n3\n', 'empty\n7\n', '4\n4\n'], say: 'The top one is shown but not taken off. Does pop change the stack, or a copy of it?' },
      ],
      hints: ['`type stack struct { items []int }`, and both receivers are `s *stack`.', 'The top one is `s.items[len(s.items)-1]`.', 'Then shorten the slice: `s.items = s.items[:len(s.items)-1]`.'],
    },
    { t: 'check', ids: ['me-re-copy', 'me-re-amp', 'me-re-range'] },
    {
      t: 'deeper',
      title: 'Which one should I take?',
      blocks: [
        {
          t: 'md',
          md: `Take a pointer if the method changes the value, if the struct is large, or if it holds a lock. Take a value for small things that never change, such as a point or a time. Do not mix both kinds in one type.

You may call a pointer method on a variable: \`c.up()\` becomes \`(&c).up()\`. This needs an address. \`counter{}.up()\` does not compile, and neither does \`m["a"].up()\` for a map of counters.

A pointer receiver can be nil, and the method still runs. It only stops when it reads a field. Some types use this: an empty tree is a nil pointer.

Read more: the Go spec, [Method sets](https://go.dev/ref/spec#Method_sets). Donovan and Kernighan, 6.2. Bodner, *Learning Go*, chapter 7, “Pointer Receivers and Value Receivers”.`,
        },
      ],
    },
  ],
}

const typesPage: Page = {
  id: 'types',
  title: 'A type of your own',
  summary: 'Even a number can have methods.',
  blocks: [
    { t: 'viz', algo: 'pl-go-me-types', caption: 'Start with Su. What comes next?' },
    { t: 'syntax', id: 'types', title: 'New types from old ones' },
    {
      t: 'lab',
      id: 'units',
      title: 'Metres and feet',
      ask: {
        q: 'metre and foot are both made from float64. a is a metre, b is a foot. What does a + b give?',
        options: ['A float64', 'It does not compile', 'A metre'],
        miss: ['They have float64 inside, but they are other types.', '', 'Go does not convert b by itself.'],
        answer: 1,
        why: 'Two types, so Go refuses. You convert one yourself, and then the unit is right.',
      },
    },
    { t: 'breakit', id: 'endless', title: 'Print a price', say: 'It should print 4.50 Rs.' },
    { t: 'arrange', id: 'sum', title: 'A slice with a method', goal: 'Give the type `marks`, a slice of ints, a method for its average. Print 8.' },
    {
      t: 'make',
      id: 'clock',
      title: 'Minutes as a clock',
      task: 'The type `clock` is an int: the minutes since midnight. Write `add` and `String`. Read a start in minutes and some steps. After **each** step, print the time as `09:05`. After 23:59 comes 00:00.',
      tests: [
        { input: '540 5 60\n', output: '09:05\n10:05\n' },
        { input: '1430 15\n', output: '00:05\n' },
        { input: '30 -60\n', output: '23:30\n' },
      ],
      slips: [
        { id: 'past-midnight', out: ['09:05\n10:05\n', '24:05\n', '00:-30\n'], say: 'A day has 1440 minutes. After midnight the clock starts again.' },
        { id: 'below-zero', out: ['09:05\n10:05\n', '00:05\n', '00:-30\n'], say: 'Going back past midnight fails. In Go, `-30 % 1440` is −30. Add a day before you take the rest.' },
      ],
      hints: ['`func (c clock) add(m int) clock` returns the new time.', 'To stay in one day: `((x % 1440) + 1440) % 1440`.', '`fmt.Sprintf("%02d:%02d", c/60, c%60)`'],
    },
    { t: 'check', ids: ['me-ty-new', 'me-ty-string', 'me-ty-conv'] },
    {
      t: 'deeper',
      title: 'What the new type keeps',
      blocks: [
        {
          t: 'md',
          md: `A new type keeps what the old one is made of: the operators, \`len\`, \`range\`, indexes. It does **not** keep the methods. \`type myTime time.Time\` has no \`Format\`.

A plain number in your code fits any number type. So \`var d day = 5\` is fine, and \`d + 1\` too. Only variables of another type must be converted.

Names for the values are written with \`const\` and \`iota\`, which counts up by one: \`const (mon day = iota; tue; wed)\`.

Read more: the Go spec, [Type definitions](https://go.dev/ref/spec#Type_definitions). Donovan and Kernighan, 2.5 and 6.5. Bodner, *Learning Go*, chapter 7, “Type Declarations Aren’t Inheritance”.`,
        },
      ],
    },
  ],
}

const makePage: Page = {
  id: 'make',
  title: 'Make one that works',
  summary: 'Go has no constructors. It has functions.',
  blocks: [
    { t: 'viz', algo: 'pl-go-me-make', caption: 'Now write &shop{} instead. Where does it stop?' },
    { t: 'syntax', id: 'new', title: 'A function that returns a ready value' },
    {
      t: 'lab',
      id: 'zero',
      title: 'Never made',
      ask: {
        q: 'b is declared with var b strings.Builder, and nothing else. Then "go" is written into it. What is b.Len()?',
        options: ['It stops with an error', '2', '0'],
        miss: ['A Builder needs no preparation. Its zero value is an empty text.', '', 'The two letters are inside.'],
        answer: 1,
        why: 'Good Go types work from their zero value. Then nobody needs a constructor.',
      },
    },
    { t: 'breakit', id: 'nil-map', title: 'One vote', say: 'It should print 1.' },
    {
      t: 'make',
      id: 'limits',
      title: 'A bag with a limit',
      task: 'Read the limit, then the weights of things. Write `newBag(limit)`, and a method `put` that says whether the thing still **fits**. Print `ok` or `too heavy` for each, and the total at the end.',
      tests: [
        { input: '10 4 7 6\n', output: 'ok\ntoo heavy\nok\n10\n' },
        { input: '5 9\n', output: 'too heavy\n0\n' },
        { input: '3 1 1 1 1\n', output: 'ok\nok\nok\ntoo heavy\n3\n' },
      ],
      slips: [
        { id: 'counted-anyway', out: ['ok\ntoo heavy\ntoo heavy\n17\n', 'too heavy\n9\n', 'ok\nok\nok\ntoo heavy\n4\n'], say: 'A thing that does not fit was added all the same. Check first, then add.' },
        { id: 'not-full', out: ['ok\ntoo heavy\ntoo heavy\n4\n', 'too heavy\n0\n', 'ok\nok\ntoo heavy\ntoo heavy\n2\n'], say: 'The bag may be exactly full. A total equal to the limit is still ok.' },
      ],
      hints: ['`type bag struct { limit, total int }`', '`newBag` returns `&bag{limit: limit}`. The total begins at 0 by itself.', 'In `put`: if `b.total+w > b.limit`, return false and change nothing.'],
    },
    { t: 'check', ids: ['me-ma-new', 'me-ma-local', 'me-ma-hide'] },
    {
      t: 'deeper',
      title: 'Names, and checks',
      blocks: [
        {
          t: 'md',
          md: `Inside a package called \`shop\`, the function is just \`shop.New()\`. If something can go wrong, it returns an error as well: \`func New(name string) (*Shop, error)\`.

A struct with small-letter fields can only be filled inside its package. So other packages have to go through New, and no one gets a half-made shop.

The other way is a zero value that works: \`add\` could make the map itself when it is nil. \`sync.Mutex\`, \`bytes.Buffer\` and \`strings.Builder\` are all ready without a call.

Read more: *Effective Go*, [Constructors and composite literals](https://go.dev/doc/effective_go#composite_literals). Donovan and Kernighan, 4.4.1. Bodner, *Learning Go*, chapter 7, on nil receivers.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [methodPage, receiverPage, typesPage, makePage]
