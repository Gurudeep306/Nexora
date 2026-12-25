import type { Page } from '@/learn/types'

/* Interfaces: the shared words. The Go is in in/go.ts. */

const satisfyPage: Page = {
  id: 'satisfy',
  title: 'A list of methods',
  summary: 'Who has the methods fits. Nobody has to say so.',
  blocks: [
    {
      t: 'start',
      title: 'Why code should not ask for a name',
      scene: 'A tiler wants to know how much floor there is. Square, long or round room: only the area of each is needed, and then the sum.',
      before: 'Without this idea, you keep one list for squares, one for rectangles, and a loop for each.',
      trouble: 'A new shape means a new list and a new loop, in every place that adds up.',
      idea: 'Say what you need: **something with an area**. Whoever has it may come in, and nobody has to register.',
      like: [
        ['plug', 'The shape of a socket', 'the **interface**'],
        ['bulb', 'Every lamp whose plug fits', 'a **type** with these methods'],
        ['tick', 'It fits, so it works', 'Go **checks** it'],
      ],
      terms: [
        ['Interface', 'A type that lists methods. Every type that has them all fits.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-if-story-rooms', caption: 'Three shapes, one question for all of them.' },
    {
      t: 'reason',
      steps: [
        ['What is done with each room?', 'Only one thing: ask for its area, and add that up.'],
        ['Does the shape matter for that?', 'No. A round room works it out in another way, but it also answers with a number.'],
        ['So what do I demand of a room?', 'That it can tell me its area. Nothing more.'],
        ['Where do I write this demand?', 'Beside the code that adds up, because that is the code that needs it.'],
        ['Must each room declare that it meets the demand?', 'No. Go can see for itself whether the method is there.'],
        ['What is such a demand called?', 'A list of methods is an **interface**: `type shape interface { area() int }`.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-if-satisfy', caption: 'Then put circle{2} in. What is different?' },
    { t: 'syntax', id: 'interface', title: 'An interface, and a type that fits' },
    {
      t: 'recipe',
      title: 'How to use one',
      steps: [
        ['Ask what your code really calls. Here: only area.', 'The shorter the list, the more types fit.'],
        ['Write it: `type shape interface { area() int }`.', 'It has names, but no code.'],
        ['Give your types this method.', 'That is all. Go sees by itself that they fit.'],
        ['Take a shape as a parameter, or keep a slice of them.', 'One loop for all, also for types that come later.'],
      ],
    },
    {
      t: 'lab',
      id: 'write',
      title: 'A writer that only counts',
      ask: {
        q: 'counter has a method Write that adds up how many bytes it gets. Then Fprint writes "hello" and "go" to it. What is the counter?',
        options: ['7', 'hellogo', '2'],
        miss: ['', 'The counter keeps no text, only a number.', 'It counts bytes, not calls.'],
        answer: 0,
        why: 'Fprint writes to anything that has Write. Your own type is as good as a file.',
      },
    },
    {
      t: 'worked',
      title: 'A counter that you can print to, step by step',
      goal: 'See why Fprint takes our own type.',
      lab: 'write',
      rows: [
        { do: 'Fprint wants a Writer: anything with a method Write. *counter has one.', now: { c: '0' } },
        { do: 'Fprint hands over the bytes of hello. Write adds 5.', now: { c: '5' } },
        { do: 'Then the bytes of go: 2 more.', now: { c: '7' } },
        { do: 'Print the number.', now: { c: '7' }, out: '7' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Who can pay?',
          ask: 'A payer is anything with the method `pay(rupees int) bool`. card and cash have it, coupon has only `check`. Who fits?',
          work: ['card has pay, with an int and a bool: it fits.', 'cash has it as well.', 'coupon has another method, and that does not count.'],
          answer: 'card and cash. For coupon, the compiler says: missing method pay.',
        },
        {
          title: 'How Println knows you',
          ask: 'Your type clock has `String() string`, and `fmt.Println` prints 09:05. Where did you register it?',
          work: ['fmt has an interface with this one method.', 'Println looks whether the value has it.'],
          answer: 'Nowhere. fmt was written long before your type, and still they fit.',
        },
        {
          title: 'The other shape',
          ask: 'The animation now looks at `circle{2}`. Does it fit?',
          algo: 'pl-go-if-satisfy',
          input: { x: 'circle{2}' },
          answer: 'No. It has area, but the second method is missing. Go says so before anything runs.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Files, buffers, the network', 'All fit `io.Writer`, so one function writes to any of them.'],
        ['Tests', 'A small stand-in takes the place of a real mail server.'],
      ],
      avoid: ['You have only one type. Write the interface when the second one comes.'],
    },
    { t: 'breakit', id: 'star', title: 'Let the dog speak', say: 'It should print woof.' },
    {
      t: 'recap',
      mistakes: [
        ['A long list of methods “to be safe”.', 'Hardly any type fits.', 'Ask only for what you call.'],
        ['A pointer method, and the plain value handed over.', '“does not implement”: the method belongs to the pointer.', 'Hand over `&x`.'],
      ],
      points: [
        'An interface is a list of methods.',
        'Who has them all, fits. Nobody says so.',
        'Small interfaces fit more types.',
        'Methods with a star belong to the pointer.',
      ],
    },
    {
      t: 'make',
      id: 'areas',
      title: 'All the areas',
      task: 'Each line is `square 3` or `rect 2 5`. Make two types that fit `shape`. Print the **sum** of all areas.',
      tests: [
        { input: 'square 3\nrect 2 5\n', output: '19\n' },
        { input: 'rect 1 1\nrect 4 2\n', output: '9\n' },
        { input: 'square 10\n', output: '100\n' },
      ],
      slips: [
        { id: 'around', out: ['26\n', '16\n', '40\n'], say: 'You add up the way **around** the shapes. The area is width times height.' },
        { id: 'last-one', out: ['10\n', '8\n', '100\n'], say: 'Only the last shape counts. Add to the sum, do not replace it.' },
      ],
      hints: ['`type square struct{ side int }` and `type rect struct{ w, h int }`.', 'Both need `area() int`. Then both fit `shape`.', 'Read the first word, then one or two numbers. Append the shape to `shapes`.'],
    },
    { t: 'check', ids: ['if-sa-who', 'if-sa-small', 'if-sa-pointer'] },
    {
      t: 'deeper',
      title: 'Why nobody says “implements”',
      blocks: [
        {
          t: 'md',
          md: `In Java, a class names the interfaces it implements. In Go, the one who **uses** the methods writes the interface. So you can fit types from other packages into your own interface without changing them.

Small interfaces are the most useful. \`io.Reader\` and \`io.Writer\` have one method each, and hundreds of types fit them.

To have the compiler check a type early, write \`var _ shape = square{}\` near the type.

Read more: *Effective Go*, [Interfaces and other types](https://go.dev/doc/effective_go#interfaces_and_types). Donovan and Kernighan, 7.1 to 7.3. Bodner, *Learning Go*, chapter 7, “Interfaces Are Type-Safe Duck Typing”.`,
        },
      ],
    },
  ],
}

const insidePage: Page = {
  id: 'inside',
  title: 'Type and value',
  summary: 'The type inside decides which method runs.',
  blocks: [
    {
      t: 'start',
      title: 'Why one call can do different things',
      scene: 'A shop has two kinds of vouchers: 5 rupees off, or 10 percent off. At the till, each is simply taken off the price, one after the other.',
      before: 'Without this idea, the till asks at each voucher: which kind are you? Then it does the sum for that kind.',
      trouble: 'A third kind means that this question must be changed in every place.',
      idea: 'The till only says “**apply**”. The kind **inside** knows what that means.',
      like: [
        ['ticket', 'A voucher', 'a value of type **discount**'],
        ['tag', 'Its kind', 'the **type** inside'],
        ['calculator', 'How it is worked out', 'the **method** of that type'],
      ],
      terms: [
        ['Dynamic type', 'The real type of what is inside an interface value right now.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-if-story-vouchers', caption: 'The till does the same for every voucher.' },
    {
      t: 'reason',
      steps: [
        ['What does the till do with a voucher?', 'It takes it off the price. That is always the same request.'],
        ['Where is the difference, then?', 'In how much comes off: a fixed amount, or a part of the price.'],
        ['Who can work that out?', 'The voucher. Its kind says how, and its number says how much.'],
        ['So what must go along when I hand one over?', 'Both: its kind, and its number.'],
        ['How is the right sum found?', 'At each call, Go looks which kind is inside, and runs the method of that kind.'],
        ['What does that look like?', 'The variable has an interface type. It holds **a type and a value**, and `d.apply(price)` is one line for all kinds.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-if-inside', caption: 'Change the radius. Which of the two rows changes?' },
    { t: 'syntax', id: 'values', title: 'One slice, many types' },
    {
      t: 'recipe',
      title: 'How it works',
      steps: [
        ['Put different types into one slice: `[]discount{…}`.', 'They all fit the interface.'],
        ['Go through it, and call the method.', 'The line is the same for all.'],
        ['Go looks at the type inside.', 'It decides which method runs, while the program runs.'],
        ['Add a new type when you need one.', 'The loop stays as it is.'],
      ],
    },
    {
      t: 'lab',
      id: 'copied',
      title: 'Changed afterwards',
      ask: {
        q: 'q is square{3}. Then s = q, and after that q.side = 10. What is s.area()?',
        options: ['100', '9', '30'],
        miss: ['s got a copy of q, not q itself.', '', 'Neither side times side gives 30.'],
        answer: 1,
        why: 'The assignment copied the square into s. Later changes to q do not reach it.',
      },
    },
    {
      t: 'worked',
      title: 'A copy inside, step by step',
      goal: 'See why the 10 does not count.',
      lab: 'copied',
      rows: [
        { do: 'q has a side of 3.', now: { 'q.side': '3' } },
        { do: 's = q puts a copy of q into the interface value.', now: { 'q.side': '3', 'in s': '3' } },
        { do: 'Now q is changed. The copy in s is not.', now: { 'q.side': '10', 'in s': '3' } },
        { do: 's.area() works with its copy: 3 times 3.', now: { 'q.side': '10', 'in s': '3' }, out: '9' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which one first?',
          ask: 'The price is 200. Take off 10 percent and then 50. What if you do it the other way round?',
          work: ['10 percent of 200 is 20, so 180. Then 50 off: 130.', 'The other way: 200 minus 50 is 150. 10 percent of that is 15, so 135.'],
          answer: '130 or 135. The till does what each voucher says, in the order they lie there.',
        },
        {
          title: 'A loop over animals',
          ask: 'A slice of speaker holds a dog, a cat and a dog. The loop calls `s.speak()`. Whose method runs?',
          work: ['Round 1: a dog is inside, so that of dog.', 'Round 2: a cat is inside, so that of cat.', 'Round 3: a dog again.'],
          answer: 'dog, cat, dog. The line in the loop is the same three times.',
        },
        {
          title: 'Other sizes',
          ask: 'The square now has side 5, and the circle radius 1. What does the animation print for both together?',
          algo: 'pl-go-if-inside',
          input: { a: '5', b: '1' },
          answer: '25 and 3 make 28. This circle takes 3 for pi, to keep whole numbers.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Lists of mixed things', 'Shapes, vouchers, or the players in a game.'],
        ['Choosing at the start', 'Print to the screen or to a file, and the rest of the program never asks.'],
      ],
      avoid: ['The kinds are fixed and few, and new questions come often. Then a switch in one place is easier to read.'],
    },
    { t: 'breakit', id: 'field', title: 'How long is the side?', say: 'It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking for a field through the interface.', 'Go refuses: only methods are promised.', 'Add a method, or ask for the real type.'],
        ['Changing the original afterwards.', 'The interface value keeps the old one.', 'Put the address in: `s = &q`.'],
      ],
      points: [
        'Inside there are two things: type and value.',
        'The type decides which method runs.',
        'A value is copied when it goes in.',
        'New types need no change in the loop.',
      ],
    },
    { t: 'arrange', id: 'largest', title: 'The largest shape', goal: 'Find the largest area among different shapes. Print 12.' },
    {
      t: 'make',
      id: 'discounts',
      title: 'One discount after the other',
      task: 'Read a price, then lines such as `minus 5` or `percent 10`. Each is a `discount` with a method `apply`. Apply them **in order**. The price never falls below 0.',
      tests: [
        { input: '200\npercent 10\nminus 5\n', output: '175\n' },
        { input: '200\nminus 100\npercent 50\n', output: '50\n' },
        { input: '3\nminus 5\n', output: '0\n' },
      ],
      slips: [
        { id: 'first-price', out: ['175\n', '0\n', '0\n'], say: 'The 50 percent were taken from the first price. Give each discount the price that is left.' },
        { id: 'below', out: ['175\n', '50\n', '-2\n'], say: 'The shop would pay you 2. Stop at 0: `max(p, 0)`.' },
      ],
      hints: ['`type discount interface { apply(p int) int }`', '`type minus int` can have a method too, and so can `type percent int`.', '`p = d.apply(p)` for each discount.'],
    },
    { t: 'check', ids: ['if-in-pair', 'if-in-call', 'if-in-slice'] },
    {
      t: 'deeper',
      title: 'Two words in memory',
      blocks: [
        {
          t: 'md',
          md: `An interface value takes two machine words: 16 bytes on a usual computer. One points to a table for the pair “this interface, this type”, with the addresses of the methods. The other points to the value.

So a call through an interface first reads the address from the table. That costs very little, but the compiler often cannot build the method into the caller, as it does for small functions.

Two interface values are equal if types and values are equal. If the type cannot be compared, such as a slice, \`==\` stops with a panic.

Read more: Russ Cox, [Go Data Structures: Interfaces](https://research.swtch.com/interfaces). Go spec, [Interface types](https://go.dev/ref/spec#Interface_types). Donovan and Kernighan, 7.5. Bodner, *Learning Go*, chapter 7.`,
        },
      ],
    },
  ],
}

const errorsPage: Page = {
  id: 'errors',
  title: 'Your own errors',
  summary: 'An error is any value with a method Error().',
  blocks: [
    {
      t: 'start',
      title: 'Why “it failed” is not enough',
      scene: 'You want to vote and are sent home. “Not possible” helps nobody. “Come back in three years” tells you what to do.',
      before: 'Without your own errors, each function returns only a text.',
      trouble: 'A person can read it. But the program can’t take the number out of it to calculate with.',
      idea: 'An error is **any value with a method Error()**. So it can carry what the caller needs.',
      like: [
        ['message', 'What people read', '`Error() string`'],
        ['number', 'The three years', 'a **field**'],
        ['tick', 'All is well', '**nil**'],
      ],
      terms: [
        ['error', 'An interface with one method: `Error() string`.'],
        ['Wrap', 'To put one error into another, which adds where it happened.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-if-story-vote', caption: 'One slip, with a sentence and with a number.' },
    {
      t: 'reason',
      steps: [
        ['Who hears “not possible”?', 'Two: a person who reads it, and a program that has to decide what to do.'],
        ['What does the person need?', 'A sentence that says what to do now.'],
        ['What does the program need?', 'The facts, such as the number of years. To dig them out of a sentence is guesswork.'],
        ['What can hold facts?', 'A type with fields, like any other record.'],
        ['And where does the sentence come from?', 'A method makes it out of the facts, when somebody wants to read it.'],
        ['What does Go ask of such a type?', 'Just that method: `Error() string`. Whatever has it is an **error**.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-if-errors', caption: 'Ask for 3 eggs, then for 4.' },
    { t: 'syntax', id: 'error', title: 'An error that knows more than a text' },
    {
      t: 'recipe',
      title: 'How to make your own',
      steps: [
        ['Will a text do? `errors.New("empty")`.', 'Most errors need no more.'],
        ['Data for the caller? A type with fields.', 'They can be read, not only printed.'],
        ['Give it `func (e tooYoung) Error() string`.', 'Now it is an error, for everyone.'],
        ['Compare with `errors.Is`, get your type with `errors.As`.', 'Both also look inside wrapped errors.'],
      ],
    },
    {
      t: 'lab',
      id: 'same-text',
      title: 'Twice the same words',
      ask: {
        q: 'a and b are both made with errors.New("no egg"). What is a == b?',
        options: ['true', 'It does not compile', 'false'],
        miss: ['The text is the same, but they are two errors.', 'Errors may be compared with ==.', ''],
        answer: 2,
        why: 'Each call of New makes a new error. So make it once, give it a name, and compare with the name.',
      },
    },
    {
      t: 'worked',
      title: 'The same text twice, step by step',
      goal: 'See what makes two errors equal.',
      lab: 'same-text',
      rows: [
        { do: 'a is a new error with a text.', now: { a: 'no egg' } },
        { do: 'b is another new one with the same text.', now: { a: 'no egg', b: 'no egg' } },
        { do: '== asks whether it is the same error. It is not: New makes its own each time.', now: { a: 'no egg', b: 'no egg' }, out: 'false' },
        { do: 'The texts are equal.', now: { a: 'no egg', b: 'no egg' }, out: 'true' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The cash machine',
          ask: 'You want 500, and the account has 320. The error is `notEnough{missing: 180}`. What can the program do with it?',
          work: ['500 minus 320 is 180.', '`errors.As` finds the notEnough, with its field.', '500 minus the 180 is what is really there.'],
          answer: 'Offer 320. With only a text, it could just say no.',
        },
        {
          title: 'Wrapped in another text',
          ask: '`fmt.Errorf("order 7: %w", errEmpty)` is a new error. How do you ask whether it is errEmpty?',
          work: ['`==` says no: this is another value, with a longer text.', 'But it still holds errEmpty inside.', '`errors.Is` looks inside as well.'],
          answer: '`errors.Is(err, errEmpty)`, and the answer is true.',
        },
        {
          title: 'Enough in the shop',
          ask: 'The animation wants to buy 2 eggs, and there are 3. What is err?',
          algo: 'pl-go-if-errors',
          input: { n: '2' },
          answer: 'nil. No error was made, so there is nothing inside.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Shops and forms', '“Only 3 left” can offer the customer 3.'],
        ['Files', '`errors.Is(err, os.ErrNotExist)` tells a missing file from other trouble.'],
      ],
      avoid: ['Mistakes in the program itself, such as a wrong place in a slice. There, Go stops the program by itself.'],
    },
    { t: 'breakit', id: 'wrapped', title: 'Is the box empty?', say: 'It should print: buy more.' },
    {
      t: 'recap',
      mistakes: [
        ['Comparing texts of errors.', 'It breaks when someone corrects the text.', '`errors.Is` or `errors.As`'],
        ['Wrapping with `%v`.', 'errors.Is no longer finds the inner one.', '`fmt.Errorf("…: %w", err)`'],
      ],
      points: [
        'An error is a value like any other.',
        'nil means that all is well.',
        'Fields carry what the caller needs.',
        'Is asks which error, As gives you its type.',
      ],
    },
    { t: 'arrange', id: 'own', title: 'Make it an error', goal: 'Give `tooLong` what it needs to be an error. Print `3 letters too long`.' },
    {
      t: 'make',
      id: 'ages',
      title: 'May you vote?',
      task: 'Write `check(age int) error`. For 18 to 120 it returns nil. Below 18, the error says how many **years are left**. Above 120 it says `not possible`. Print the error, or `ok`.',
      tests: [
        { input: '11 18 120\n', output: 'wait 7 years\nok\nok\n' },
        { input: '121 17\n', output: 'not possible\nwait 1 years\n' },
        { input: '40\n', output: 'ok\n' },
      ],
      slips: [
        { id: 'edge', out: ['wait 7 years\nwait 0 years\nok\n', 'not possible\nwait 1 years\n', 'ok\n'], say: 'With 18 you may vote. Look at your comparison: is 18 itself inside?' },
        { id: 'no-top', out: ['wait 7 years\nok\nok\n', 'ok\nwait 1 years\n', 'ok\n'], say: '121 was called ok. The second limit has no check yet.' },
      ],
      hints: ['`type tooYoung struct{ years int }` with a method `Error() string`.', 'For the other one, `errors.New("not possible")` is enough.', 'At the end of check: `return nil`.'],
    },
    { t: 'check', ids: ['if-er-is', 'if-er-as', 'if-er-text'] },
    {
      t: 'deeper',
      title: 'Is, As, and errors inside errors',
      blocks: [
        {
          t: 'md',
          md: `\`fmt.Errorf("line %d: %w", n, err)\` puts err into a new error. Two functions look through all the layers:

- \`errors.Is(err, errEmpty)\`: is this error in there?
- \`errors.As(err, &e)\`: is there an error of the type of e? If so, it is put into e, and you can read its fields.

Do not test the text of an error. It is written for people and may change.

Read more: the Go blog, [Working with Errors in Go 1.13](https://go.dev/blog/go1.13-errors), and the package [errors](https://pkg.go.dev/errors). Donovan and Kernighan, 7.8. Bodner, *Learning Go*, chapter 9.`,
        },
      ],
    },
  ],
}

const switchPage: Page = {
  id: 'switch',
  title: 'Back to the real type',
  summary: 'any takes everything. A type switch sorts it out.',
  blocks: [
    {
      t: 'start',
      title: 'Why you sometimes must look inside',
      scene: 'The post brings letters, parcels and newspapers in one sack. Someone takes out each piece, sees what it is, and puts it on the right pile.',
      before: 'Without a way to look inside, you hold “something” and can do nothing with it.',
      trouble: 'You can’t add it, measure it or walk through it. Go does not know what it is.',
      idea: '**Ask for the type** and, in the same step, get the value with that type.',
      like: [
        ['parcel', '“Something”', 'a value of type **any**'],
        ['eye', 'Looking what it is', '`switch x := v.(type)`'],
        ['boxes', 'The piles', 'the **cases**'],
      ],
      terms: [
        ['any', 'The interface without methods. So every value fits.'],
        ['Type switch', 'A switch that asks for the type inside, not for the value.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-if-story-post', caption: 'Look at each piece, and then put it on its pile.' },
    {
      t: 'reason',
      steps: [
        ['What do I know about a thing from the sack?', 'That it is something. No more.'],
        ['What can I do with “something”?', 'Hand it on, or print it. But I can’t add to it, or count its letters.'],
        ['Has Go forgotten what it is?', 'No. The value still has its type inside. I only have to look.'],
        ['What do I want after looking?', 'The same thing with its real type, so that I can use it.'],
        ['And if it is something that I did not expect?', 'I need a pile for the rest. Otherwise it gets lost without a word.'],
        ['How do I write all that?', 'As a **type switch**: `switch x := v.(type)`, one case for each type, and default for the rest.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-if-switch', caption: 'Try 2.5, "" and false.' },
    { t: 'syntax', id: 'switch', title: 'Ask for the type' },
    {
      t: 'recipe',
      title: 'How to sort it out',
      steps: [
        ['Only one type is of interest: `s, ok := v.(string)`.', 'ok says whether there is a string inside.'],
        ['Several types: `switch x := v.(type)`.', 'In each case, x has that type already.'],
        ['Write a default.', 'One day a type comes that you did not think of.'],
        ['From JSON, expect float64, string, bool, []any and map[string]any.', 'These are what json puts into an any.'],
      ],
    },
    {
      t: 'lab',
      id: 'comma-ok',
      title: 'Ask, with ok',
      ask: {
        q: 'v holds the int 7. Then s, ok := v.(string). What are s and ok?',
        options: ['"7" and true', 'It stops with an error', '"" and false'],
        miss: ['This is a question, not a conversion. 7 never becomes "7".', 'It only stops if you leave out the ok.', ''],
        answer: 2,
        why: 'With ok, a wrong guess gives the zero value and false.',
      },
    },
    {
      t: 'worked',
      title: 'Two questions, step by step',
      goal: 'Ask the same value for two types.',
      lab: 'comma-ok',
      rows: [
        { do: 'v is an any, with the int 7 inside.', now: { v: '7' } },
        { do: 'Is there a string inside? No: s gets its zero value, and ok is false.', now: { s: '""', ok: 'false' }, out: '"" false' },
        { do: 'Is there an int inside? Yes, and n is an int.', now: { n: '7', ok: 'true' }, out: '7 true' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A list from JSON',
          ask: 'You read `[3, "om", null]` into an `any`. Which types are in the list?',
          work: ['3 becomes a float64, as every number from JSON does.', '"om" becomes a string.', 'null becomes nil.'],
          answer: 'float64, string and nil. A `case int` would never be chosen.',
        },
        {
          title: 'Without ok',
          ask: 'v holds the text tea. What does `n := v.(int)` do?',
          work: ['There is a string inside, not an int.', 'There is no second name that could say so.'],
          answer: 'It panics. With `n, ok := v.(int)`, you get 0 and false.',
        },
        {
          title: 'Only texts',
          ask: 'The animation gets the texts go, hi and tea. Which case runs, and how often?',
          algo: 'pl-go-if-switch',
          input: { v: '"go", "hi", "tea"' },
          answer: 'The one for string, three times. n grows by the lengths 2, 2 and 3.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['JSON whose form you don’t know', 'You look at each value and decide.'],
        ['Printing', '`fmt.Println` takes any values and looks what they are.'],
      ],
      avoid: ['All the types could have a method for the work. Then an interface with that method is better.'],
    },
    { t: 'breakit', id: 'sure', title: 'Double it', say: 'It should print 14.' },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out ok, and guessing the type.', 'A panic if you are wrong.', '`s, ok := v.(string)`'],
        ['Asking for int in JSON data.', 'Never found: json makes float64 of numbers.', '`case float64:`'],
      ],
      points: [
        'any holds everything and can do nothing.',
        'With ok, a wrong guess is harmless.',
        'In a case, x has the type of that case.',
        'It asks for the exact type. Nothing is converted.',
      ],
    },
    {
      t: 'make',
      id: 'kinds',
      title: 'What came in?',
      task: 'Each line is a piece of JSON. Read it into an `any`. Print `number`, `text`, `list of n`, or `other`.',
      tests: [
        { input: '7\n"tea"\n[1, 2]\ntrue\n', output: 'number\ntext\nlist of 2\nother\n' },
        { input: '[]\n2.5\n', output: 'list of 0\nnumber\n' },
        { input: '["a", 1, null]\nnull\n', output: 'list of 3\nother\n' },
      ],
      slips: [
        { id: 'int-case', out: ['other\ntext\nlist of 2\nother\n', 'list of 0\nother\n', 'list of 3\nother\n'], say: 'Numbers land in “other”. Print `%T` once: JSON numbers arrive as float64, not int.' },
        { id: 'list-of-ints', out: ['number\ntext\nother\nother\n', 'other\nnumber\n', 'other\nother\n'], say: 'Lists land in “other”. The items can be of any type, so the list is a `[]any`.' },
      ],
      hints: ['`var v any`, then `json.Unmarshal(in.Bytes(), &v)`.', '`switch x := v.(type) { case float64: … }`', 'For lists the case is `[]any`, and `len(x)` works there.'],
    },
    { t: 'check', ids: ['if-sw-x', 'if-sw-any', 'if-sw-iface'] },
    {
      t: 'deeper',
      title: 'When not to use any',
      blocks: [
        {
          t: 'md',
          md: `\`any\` is a short name for \`interface{}\`, the interface without methods. Every type fits it, so it says nothing about what you may do. The compiler cannot help you any more. Use it where the type really is unknown, like in JSON or in \`fmt.Println\`.

A long type switch in many places is a sign that a method is wanted. Then a new type brings its own code along.

A case may name an interface as well: \`case fmt.Stringer:\` fits every type that has \`String()\`.

Read more: the Go spec, [Type switches](https://go.dev/ref/spec#Type_switches). Donovan and Kernighan, 7.10 and 7.13. Bodner, *Learning Go*, chapter 7, “Type Assertions and Type Switches”.`,
        },
      ],
    },
  ],
}

const nilPage: Page = {
  id: 'nil',
  title: 'The nil that is not nil',
  summary: 'A type alone is enough to make it “something”.',
  blocks: [
    {
      t: 'start',
      title: 'Why an empty box is not nothing',
      scene: 'A list of complaints lies on the desk. It has a title, but no lines. The boss sees paper and thinks: there is a complaint!',
      before: 'Without knowing this, a function returns its own error type and says nil when all is well.',
      trouble: 'The caller asks `err != nil` and gets yes. The good case is treated as a failure.',
      idea: 'An interface value is nil only if **both** are missing: the type and the value.',
      like: [
        ['page', 'Paper with a title, no lines', 'type set, value **nil**'],
        ['cross', 'No paper at all', '**nil**'],
        ['eye', '“Is there a paper?”', '`err != nil`'],
      ],
      terms: [
        ['Typed nil', 'A nil pointer inside an interface. The type is there, so the interface is not nil.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-if-story-desk', caption: 'Then write 2 complaints on the sheet. Does the boss react in another way?' },
    {
      t: 'reason',
      steps: [
        ['What does the boss look at?', 'Whether there is a paper on the desk. Not what is on it.'],
        ['What should lie there when all is well?', 'Nothing at all.'],
        ['What did my function put there?', 'A sheet with a title and no lines: a pointer of type `*oops` that points at nothing.'],
        ['Why is that not “nothing”?', 'Because an interface value keeps two things, a type and a value. The title is the type.'],
        ['When is err really nil, then?', 'Only when both of them are missing.'],
        ['How do I make sure of that?', 'In the good case, I never hand over my pointer. I write `return nil`.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-if-nil', caption: 'Compare 4 with −2. Which half of err differs?' },
    { t: 'syntax', id: 'nil', title: 'Return nil itself' },
    {
      t: 'recipe',
      title: 'How to stay safe',
      steps: [
        ['Return the type `error`, not `*oops`.', 'Then nil means: no type and no value.'],
        ['Return a real error at once in the bad case.', 'You need no variable that is filled later.'],
        ['At the end, write the word: `return nil`.', 'Not a pointer that happens to be nil.'],
        ['Collecting several? Ask at the end if there are any.', 'Return the error only then.'],
      ],
    },
    {
      t: 'lab',
      id: 'one-one',
      title: 'One and one',
      ask: {
        q: 'a and b are of type any. a holds the int 1, b the float64 1. What is a == b?',
        options: ['true', 'false', 'It does not compile'],
        miss: ['The values look the same, but the types are compared as well.', '', 'Both are any, so they may be compared.'],
        answer: 1,
        why: 'Equal means: the same type and the same value.',
      },
    },
    {
      t: 'worked',
      title: 'Two ones, step by step',
      goal: 'See that the type counts in ==.',
      lab: 'one-one',
      rows: [
        { do: 'a holds an int, b holds a float64. Both show 1.', now: { a: 'int, 1', b: 'float64, 1' } },
        { do: '== on two interface values compares the types first. They differ.', now: { a: 'int, 1', b: 'float64, 1' }, out: 'false' },
        { do: 'Print the types.', now: { a: 'int, 1', b: 'float64, 1' }, out: 'int float64' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'An any with a zero',
          ask: '`var v any`, and later `v = 0`. When is `v == nil` true?',
          work: ['At the start there is no type and no value inside: true.', 'Then the type is int and the value is 0: false.'],
          answer: 'Only at the start. A 0 is something.',
        },
        {
          title: 'A nil slice, packed',
          ask: '`var s []int` makes s nil. Then you write `var v any = s`. Is v nil, too?',
          work: ['s has no array, so `s == nil` is true.', 'In v lies the type []int, and with it a nil.', 'The type is there, so v is not nil.'],
          answer: 'No. s is nil, and v is not.',
        },
        {
          title: 'A real problem',
          ask: 'The animation gets −3, which is below 0. Is the answer right this time?',
          algo: 'pl-go-if-nil',
          input: { n: '-3' },
          answer: 'Yes, err is not nil and there is a reason. That is why a test with a bad number never finds the mistake.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every function that can fail', 'The rule “return error, and nil at the end” avoids this trap.'],
        ['Comparing values in an any', '1 and 1.0 are not equal there.'],
      ],
      avoid: ['You only use the pointer itself and never put it into an interface. Then nil is simply nil.'],
    },
    { t: 'breakit', id: 'always-failed', title: 'A good number', say: 'The number is 4. It should print ok.' },
    {
      t: 'recap',
      mistakes: [
        ['`var e *oops` at the top and `return e` at the end.', 'The caller always sees an error.', '`return nil`'],
        ['Printing err to find out.', 'It may show `<nil>`, although it is not nil.', 'Print it with `%T`.'],
      ],
      points: [
        'Type and value: both must be missing.',
        'A nil pointer with a type is something.',
        'Return `error`, and the word nil.',
        '== compares type and value.',
      ],
    },
    {
      t: 'make',
      id: 'long-words',
      title: 'All of them, or nil',
      task: 'Write `check(words []string) error`. The error names **all** words with more than 5 letters: `too long: banana, coconut`. If there is none, it returns nil. Print the error, or `all fine`.',
      tests: [
        { input: 'tea banana egg coconut\n', output: 'too long: banana, coconut\n' },
        { input: 'tea lemon\n', output: 'all fine\n' },
        { input: 'cherry\n', output: 'too long: cherry\n' },
      ],
      slips: [
        { id: 'empty-error', out: ['too long: banana, coconut\n', 'too long: \n', 'too long: cherry\n'], say: 'For good words you get an empty error. An empty list is still an error value. Return nil then.' },
        { id: 'only-first', out: ['too long: banana\n', 'all fine\n', 'too long: cherry\n'], say: 'Only the first long word is named. Collect them all before you return.' },
      ],
      hints: ['`type longWords []string` with `Error()` that joins them.', 'Collect in `var bad longWords`.', '`if len(bad) == 0 { return nil }`, then `return bad`.'],
    },
    { t: 'check', ids: ['if-ni-both', 'if-ni-call', 'if-ni-return'] },
    {
      t: 'deeper',
      title: 'Every Go programmer meets it once',
      blocks: [
        {
          t: 'md',
          md: `The Go FAQ has its own answer to it: [Why is my nil error value not equal to nil?](https://go.dev/doc/faq#nil_error)

The rule that avoids it: a function that can fail has the result type \`error\`, never \`*oops\`. And in the good case it says \`return nil\`, in so many words.

A nil interface has no type. So calling a method on it cannot work, and it is a panic. A nil pointer **inside** an interface has a type. There the method starts, and it may even deal with the nil.

Read more: Donovan and Kernighan, 7.5.1, “An Interface Containing a Nil Pointer Is Non-Nil”. Bodner, *Learning Go*, chapter 7, “Interfaces and nil”.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [satisfyPage, insidePage, errorsPage, switchPage, nilPage]
