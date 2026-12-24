import type { Page } from '@/learn/types'

/* Interfaces: the shared words. The Go is in in/go.ts. */

const satisfyPage: Page = {
  id: 'satisfy',
  title: 'A list of methods',
  summary: 'Who has the methods fits. Nobody has to say so.',
  blocks: [
    { t: 'viz', algo: 'pl-go-if-satisfy', caption: 'Then put circle{2} in. What is different?' },
    { t: 'syntax', id: 'interface', title: 'An interface, and a type that fits' },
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
    { t: 'breakit', id: 'star', title: 'Let the dog speak', say: 'It should print wuff.' },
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
    { t: 'viz', algo: 'pl-go-if-inside', caption: 'Change the radius. Which of the two rows changes?' },
    { t: 'syntax', id: 'values', title: 'One slice, many types' },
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
    { t: 'breakit', id: 'field', title: 'How long is the side?', say: 'It should print 3.' },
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
    { t: 'viz', algo: 'pl-go-if-errors', caption: 'Ask for 3 eggs, then for 4.' },
    { t: 'syntax', id: 'error', title: 'An error that knows more than a text' },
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
    { t: 'breakit', id: 'wrapped', title: 'Is the box empty?', say: 'It should print: buy more.' },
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
    { t: 'viz', algo: 'pl-go-if-switch', caption: 'Try 2.5, "" and false.' },
    { t: 'syntax', id: 'switch', title: 'Ask for the type' },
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
    { t: 'breakit', id: 'sure', title: 'Double it', say: 'It should print 14.' },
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
    { t: 'viz', algo: 'pl-go-if-nil', caption: 'Compare 4 with −2. Which half of err differs?' },
    { t: 'syntax', id: 'nil', title: 'Return nil itself' },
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
    { t: 'breakit', id: 'always-failed', title: 'A good number', say: 'The number is 4. It should print ok.' },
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
