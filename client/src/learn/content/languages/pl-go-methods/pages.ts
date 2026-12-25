import type { Page } from '@/learn/types'

/* Methods: the shared words. The Go is in in/go.ts. */

const methodPage: Page = {
  id: 'method',
  title: 'A function on a type',
  summary: 'The value before the dot is the first argument.',
  blocks: [
    {
      t: 'start',
      title: 'Why functions belong to a type',
      scene: 'You have two picture frames and ask: does this one fit into that one? You ask the frame, not a stranger who first needs all the sizes.',
      before: 'Without methods, you write a function and hand it width and height, each time.',
      trouble: 'Soon there is rectArea, circleArea and roomArea. And someone hands over the height first.',
      idea: 'Tie the function **to the type**. The value stands in front of the dot, and brings its own data.',
      like: [
        ['square', 'One frame, with its size', 'a **value** of type rect'],
        ['question', 'What you ask it', 'the **method** area'],
        ['dot', '“You, please!”', 'the dot in `box.area()`'],
      ],
      terms: [
        ['Method', 'A function that belongs to a type.'],
        ['Receiver', 'The value before the dot. Inside the method, it has a name.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-me-story-frames', caption: 'Then make the small one 5 wide and 3 high.' },
    {
      t: 'reason',
      steps: [
        ['Who knows how wide a frame is?', 'The frame itself. Its width and its height are in it already.'],
        ['So what do I hand over?', 'The frame, in one piece. Not two numbers that I could mix up.'],
        ['What should the function be called?', 'Just area. What it is the area of can be seen from what I hand over.'],
        ['A circle has an area, too. Can both have this name?', 'Yes, if each function belongs to a type. Then nobody mixes them up.'],
        ['How does Go know the type?', 'The value gets a place of its own in the header, in front of the name.'],
        ['And how do I call it?', 'The value stands in front there, too: `box.area()`. A function that is tied to a type like this is a **method**.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-me-method', caption: 'Change the box. Which name does area use for it?' },
    { t: 'syntax', id: 'method', title: 'The receiver' },
    {
      t: 'recipe',
      title: 'How to write a method',
      steps: [
        ['Write the receiver between func and the name: `func (r rect)`.', 'It says to which type the method belongs.'],
        ['Choose a short name, such as r.', 'Inside, r is the value that was asked.'],
        ['Then the name, the parameters and the result.', 'From here on, it is like any function.'],
        ['Call it with a dot: `box.area()`.', 'Go puts box into r.'],
      ],
    },
    {
      t: 'lab',
      id: 'chain',
      title: 'Two dots',
      ask: {
        q: 'double gives back a rect with both sides doubled. box is 3 by 4. What does box.double().area() print?',
        options: ['24', '12', '48'],
        miss: ['Both sides are doubled, not only one.', 'That is the area of box itself. The second dot works on the result of double.', ''],
        answer: 2,
        why: 'First comes a rect of 6 by 8. Its area is 48.',
      },
    },
    {
      t: 'worked',
      title: 'Two methods in a row, step by step',
      goal: 'Follow the chain from left to right.',
      lab: 'chain',
      rows: [
        { do: 'box is 3 wide and 4 high.', now: { box: '{3 4}' } },
        { do: 'box.double() makes a new, larger rect. It has no name.', now: { box: '{3 4}', 'new one': '{6 8}' } },
        { do: 'area is asked of the new one: 6 times 8.', now: { box: '{3 4}', 'new one': '{6 8}' }, out: '48' },
        { do: 'box itself has not changed.', now: { box: '{3 4}' }, out: '{3 4}' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Can the account pay?',
          ask: 'An account has the balance 500. `canPay(x int) bool` is one of its methods. What do `a.canPay(300)` and `a.canPay(700)` say?',
          work: ['a stands before the dot, so the method sees the balance, 500.', '300 is not more than 500.', '700 is more.'],
          answer: 'true, then false. Nobody had to hand over the balance.',
        },
        {
          title: 'Warm or hot?',
          ask: '`celsius` is a type with a method `fahrenheit`: times 9, divided by 5, plus 32. What does `celsius(30).fahrenheit()` give?',
          work: ['30 stands before the dot, so the method works with 30.', '30 times 9 is 270, and a fifth of that is 54.', '54 plus 32 is 86.'],
          answer: '86. Even a number can stand before the dot, as a later page shows.',
        },
        {
          title: 'A square',
          ask: 'In the animation, the box is now 5 wide and 5 high. What is a?',
          algo: 'pl-go-me-method',
          input: { w: '5', h: '5' },
          answer: '25. The method did not change, only the value before the dot.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Types with their own work', 'A time can format itself: `t.Format(…)`.'],
        ['Fitting an interface', 'Later, methods decide where a type can be used.'],
      ],
      avoid: ['The work belongs to no value in particular, such as `max(a, b)`. A plain function is clearer.'],
    },
    { t: 'breakit', id: 'no-dot', title: 'The area of a box', say: 'It should print 12.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing a method for int.', 'Go refuses: the type is not yours.', 'Make your own type first, as `type day int`.'],
        ['Writing the call without a value: `area()`.', '“undefined: area”', '`box.area()`'],
      ],
      points: [
        'A method is a function with a receiver.',
        'The value before the dot goes into the receiver.',
        'Two types may each have an area.',
        'Chains run from left to right.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why some methods need the address',
      scene: 'A pile of plates. To put one on top, the cook must be at the real pile. With a photo of it, nothing in the kitchen changes.',
      before: 'Without this idea, you write all methods in the same way and wonder why some do nothing.',
      trouble: 'push seems to work. After the call, the pile is as high as before.',
      idea: 'Reading works with a **copy**. For a change, the method gets the **address**: a star in the receiver.',
      like: [
        ['eye', 'Looking at a photo', 'receiver `(s stack)`'],
        ['place', 'Going to the pile itself', 'receiver `(s *stack)`'],
        ['plus', 'Putting a plate on it', '`s.items = append(…)`'],
      ],
      terms: [
        ['Pointer', 'A value that holds an address: where something else lies.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-me-story-plates', caption: 'One plate goes on the photo, one on the pile.' },
    {
      t: 'reason',
      steps: [
        ['What does the cook want?', 'One more plate in the kitchen, not on a picture of the kitchen.'],
        ['What does a method get from the value before the dot?', 'A copy, as with every argument in Go.'],
        ['Is a copy enough for reading?', 'Yes. How many plates there are can be seen on a photo, too.'],
        ['Is it enough for a change?', 'No. The change lands in the copy, and the copy is gone when the method ends.'],
        ['What do I hand over, then?', 'Not the value itself, but the place where it lies.'],
        ['How do I write that?', 'With a star: `func (s *stack) push(x int)`. The receiver is now a **pointer**. The call is still `s.push(7)`.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-me-receiver', caption: 'Watch c.n in main. When does it change?' },
    { t: 'syntax', id: 'receivers', title: 'One star' },
    {
      t: 'recipe',
      title: 'How to choose the receiver',
      steps: [
        ['Does the method change the value? Take a pointer.', 'Otherwise it changes only a copy.'],
        ['Is the value large? Take a pointer, too.', 'No copy has to be made.'],
        ['Has one method a pointer? Then give it to all.', 'The type is easier to use, and no one has to guess.'],
        ['Call them all with a dot.', 'Go takes the address or follows it for you.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Three calls, step by step',
      goal: 'See which of them count.',
      lab: 'mixed',
      rows: [
        { do: 'c starts at 0.', now: { 'c.n': '0' } },
        { do: 'up gets the address, and adds one to c itself.', now: { 'c.n': '1' } },
        { do: 'peek gets a copy. The copy becomes 2 and is thrown away.', now: { 'c.n': '1' } },
        { do: 'up again, on c itself.', now: { 'c.n': '2' } },
        { do: 'Print it.', now: { 'c.n': '2' }, out: '2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The lamp',
          ask: '`func (l lamp) press()` turns the field on to true. You call `l.press()` once. Is the lamp on?',
          work: ['The method gets a copy of the lamp.', 'In the copy, on becomes true.', 'The method ends, and nobody has touched the real lamp.'],
          answer: 'No. With `(l *lamp)` in the header, it is on.',
        },
        {
          title: 'Three methods',
          ask: 'An account has deposit, withdraw and balance. Which of them get a pointer?',
          work: ['deposit and withdraw change the account, so they need one.', 'balance only reads. A copy would do.', 'But if one method has a pointer, give it to all.'],
          answer: 'All three: two because they change something, and one to match them.',
        },
        {
          title: 'From zero',
          ask: 'The counter of the animation starts at 0. What is c.n at the end?',
          algo: 'pl-go-me-receiver',
          input: { n: '0' },
          answer: '1. Two methods added one, but only one of them reached the counter.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Stacks, counters, accounts', 'All that keeps something and changes it.'],
        ['Small fixed values', 'A date or a colour is copied, and nobody can change yours.'],
      ],
      avoid: ['Don’t use a pointer only to make it fast. For small values a copy is just as quick.'],
    },
    { t: 'breakit', id: 'lost', title: 'Pay in', say: 'It should print 50.' },
    {
      t: 'recap',
      mistakes: [
        ['Changing a field in a value receiver.', 'After the call, nothing has changed.', 'Write `(c *counter)`.'],
        ['Calling a method on a nil pointer.', 'A panic, as soon as it reads a field.', 'Make the value first: `&counter{}`.'],
      ],
      points: [
        'Value receiver: a copy, for reading.',
        'Pointer receiver: the thing itself, for changes.',
        'The call looks the same for both.',
        'One kind for the whole type.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why a number needs a name',
      scene: '“We leave at 545.” Is that minutes, or a price? The station clock shows 09:05, and everyone understands it.',
      before: 'Without your own type, minutes, prices and weekdays are all int.',
      trouble: 'You can add a price to a time, and Go says nothing. The answer has no meaning.',
      idea: 'Give the number a **type of its own**. It gets its own methods, and can’t be mixed up with others.',
      like: [
        ['number', 'A bare number', '**int**'],
        ['clock', 'A time of day', '`type clock int`'],
        ['tag', 'How it is shown', 'the method **String**'],
      ],
      terms: [
        ['Underlying type', 'What a type is inside. For `type clock int`, that is int.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-me-story-clock', caption: 'The same number, once bare and once as a time.' },
    {
      t: 'reason',
      steps: [
        ['What is wrong with 545?', 'Nothing, as a number. But it does not say what it counts.'],
        ['Who knows what it means?', 'Only I do. For Go it is an int, and Go adds it to any other int.'],
        ['Would a good name help?', 'A little. But the name stays behind when the value goes into a function.'],
        ['What travels along with the value?', 'Its type. So the meaning has to be in the type.'],
        ['Do I have to build something large for that?', 'No. Underneath it stays an int, and I can still add and compare.'],
        ['What do I write?', '`type clock int`. That is **a type of its own**, and it may have methods, such as String.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-me-types', caption: 'Start with Su. What comes next?' },
    { t: 'syntax', id: 'types', title: 'New types from old ones' },
    {
      t: 'recipe',
      title: 'How to make such a type',
      steps: [
        ['Write `type clock int`.', 'It is a new type, with an int inside.'],
        ['Turn a number into it: `clock(545)`.', 'You say yourself what the number means.'],
        ['Write `func (c clock) String() string`.', 'Println uses it by itself.'],
        ['Calculate as with an int.', '+, % and < still work between two clocks.'],
      ],
    },
    {
      t: 'lab',
      id: 'units',
      title: 'Metres and feet',
      ask: {
        q: 'metre and foot are both made from float64. a is a metre, b is a foot. What does a + b give?',
        options: ['It does not compile', 'A float64', 'A metre'],
        miss: ['', 'They have float64 inside, but they are other types.', 'Go does not convert b by itself.'],
        answer: 0,
        why: 'Two types, so Go refuses. You convert one yourself, and then the unit is right.',
      },
    },
    {
      t: 'worked',
      title: 'Metres and feet, step by step',
      goal: 'See how two units are added safely.',
      lab: 'units',
      rows: [
        { do: 'a is 2 metres, b is 10 feet. They are two different types.', now: { a: '2', b: '10' } },
        { do: 'a + b would not compile. So b is asked for its metres: 10 × 0.3048.', now: { a: '2', b: '10', 'b in metres': '3.048' } },
        { do: 'Now both are metres, and can be added.', now: { a: '2', b: '10', 'b in metres': '3.048' }, out: '5.048' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Rupees and kilos',
          ask: '`type rupees int` and `type kilos int`. Is `rupees(50) + kilos(3)` allowed?',
          work: ['Both are made from int.', 'But they are two different types.', 'A + wants the same type on both sides.'],
          answer: 'No. The compiler refuses it, and that is why you made two types.',
        },
        {
          title: 'The traffic light',
          ask: '`type light int`, with 0 for red, 1 for green, 2 for yellow. What is `(l + 1) % 3` after yellow?',
          work: ['yellow is 2.', '2 plus 1 is 3.', '3 % 3 is 0.'],
          answer: 'red. And the result is a light again, not a plain int.',
        },
        {
          title: 'The end of the week',
          ask: 'The animation starts with Su. Which day comes next?',
          algo: 'pl-go-me-types',
          input: { d: 'Su' },
          answer: 'Mo. The method next knows that the week starts again. A plain int would go on to 7.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Units', '`time.Duration` is an int64 that prints itself as 1h30m0s.'],
        ['A few fixed states', 'Weekdays, or open, paid, sent: a small number with a name.'],
      ],
      avoid: ['The value is only counted or added, as in a loop. A plain int is enough.'],
    },
    { t: 'breakit', id: 'endless', title: 'Print a price', say: 'It should print 4.50 Rs.' },
    {
      t: 'recap',
      mistakes: [
        ['Printing the value with `%v` inside its own String.', 'It calls itself until the program stops.', 'Convert first: `int(c)`.'],
        ['Hoping that a new type keeps the old methods.', 'They are gone.', 'Write the ones you need again.'],
      ],
      points: [
        'type makes a new type, not a second name.',
        'Converting is written like a call: `clock(5)`.',
        'Go never mixes two types by itself.',
        'String() decides how it is printed.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why some values must be made ready',
      scene: 'You buy a bag with a weight limit. Before the first thing goes in, someone must set the limit and check that the bag is empty.',
      before: 'Without such a place, everyone who needs a bag fills in its fields alone.',
      trouble: 'One of them forgets the map or the limit. The program stops much later, somewhere else.',
      idea: 'Write **one function** that makes the value and leaves nothing out. By custom, its name begins with new.',
      like: [
        ['bag', 'The bag, ready to use', 'the **value** you get'],
        ['factory', 'The place where it is made', '`newBag(limit)`'],
        ['scale', 'The limit set there', 'a **field**'],
      ],
      terms: [
        ['Constructor', 'In many languages, a special function that makes a value. Go uses an ordinary one.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-me-story-bag', caption: 'The limit is set before the first thing goes in.' },
    {
      t: 'reason',
      steps: [
        ['What is in a new bag if nobody does anything?', 'Zero values: a limit of 0, and a map that is nil.'],
        ['Can I use such a bag?', 'No. Nothing fits under a limit of 0, and writing into a nil map ends in a panic.'],
        ['Could everyone prepare their own?', 'They could. But one day, somebody forgets a line.'],
        ['Where should these lines stand, then?', 'In one place that everybody goes through.'],
        ['What do I have to tell that place?', 'Only what it can’t know: the limit. The empty map it makes by itself.'],
        ['What is that place in Go?', 'An ordinary function that returns a finished value: `newBag(limit)`.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-me-make', caption: 'Now write &shop{} instead. Where does it stop?' },
    { t: 'syntax', id: 'new', title: 'A function that returns a ready value' },
    {
      t: 'recipe',
      title: 'How to write newBag',
      steps: [
        ['Name it after the type: newBag, or NewBag for other packages.', 'Readers look for this name.'],
        ['Take what must be known: `newBag(limit int)`.', 'Nobody can forget it.'],
        ['Make the maps, and return `&bag{…}`.', 'The caller gets the thing itself, ready to use.'],
        ['Best of all: make a type that works when empty.', 'Then nobody needs newBag at all.'],
      ],
    },
    {
      t: 'lab',
      id: 'zero',
      title: 'Never made',
      ask: {
        q: 'b is declared with var b strings.Builder, and nothing else. Then "go" is written into it. What is b.Len()?',
        options: ['2', 'It stops with an error', '0'],
        miss: ['', 'A Builder needs no preparation. Its zero value is an empty text.', 'The two letters are inside.'],
        answer: 0,
        why: 'Good Go types work from their zero value. Then nobody needs a constructor.',
      },
    },
    {
      t: 'worked',
      title: 'An empty Builder, step by step',
      goal: 'See a type that needs no new.',
      lab: 'zero',
      rows: [
        { do: 'b is made with var alone. All its fields are zero.', now: { b: 'empty' } },
        { do: 'WriteString works at once: an empty Builder is a good Builder.', now: { b: 'go' } },
        { do: 'Print its length and its text.', now: { b: 'go' }, out: '2 go' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A new player',
          ask: 'Each player has a name, and all begin with 3 lives. What does `newPlayer` take?',
          work: ['The name is different each time: that is a parameter.', 'The 3 lives are the same for all: the function sets them.'],
          answer: 'Only the name: `newPlayer("asha")`. If it is 5 lives one day, you change one line.',
        },
        {
          title: 'Do you need one?',
          ask: 'A counter has one field, n, and should begin at 0. Do you write `newCounter`?',
          work: ['`var c counter` sets n to 0.', '0 is the right beginning.', 'There is no map and no rule to prepare.'],
          answer: 'No. A type that works when it is empty is the best kind.',
        },
        {
          title: 'Without newShop',
          ask: 'In the animation, the shop is now made with `&shop{}`. What happens?',
          algo: 'pl-go-me-make',
          input: { how: '&shop{}' },
          answer: 'The map is nil, so the first `add` ends in a panic. It happens there, not where the shop was made.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Types with a map or a rule inside', 'A shop, a store with a limit, a connection.'],
        ['Zero values that work', '`strings.Builder`, `bytes.Buffer` and `sync.Mutex` need no new.'],
      ],
      avoid: ['A plain record, such as a point. `point{3, 4}` says it all.'],
    },
    { t: 'breakit', id: 'nil-map', title: 'One vote', say: 'It should print 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `shop{}` for a type with a map.', 'A panic at the first write into the map.', 'Use its new function.'],
        ['Returning a half-filled value for bad input.', 'The mistake shows up later.', 'Return an error as well.'],
      ],
      points: [
        'new functions are ordinary functions.',
        'They set all that the type needs.',
        'The best types work when they are empty.',
        'A nil map can be read, but not written.',
      ],
    },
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
