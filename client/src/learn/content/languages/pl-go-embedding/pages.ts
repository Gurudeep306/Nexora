import type { Page } from '@/learn/types'

/* Embedding: the shared words. The Go is in in/go.ts. */

const promotePage: Page = {
  id: 'promote',
  title: 'A type inside a type',
  summary: 'What the inner one has, the outer one can use.',
  blocks: [
    { t: 'viz', algo: 'pl-go-em-promote', caption: 'Look for legs, then for tricks.' },
    { t: 'syntax', id: 'embed', title: 'A field without a name' },
    {
      t: 'lab',
      id: 'two-ways',
      title: 'Two ways to one name',
      ask: {
        q: 'd.name is rex. Then d.name = "max". What does d.animal.name say now?',
        options: ['max', 'rex', 'nothing'],
        miss: ['', 'There is only one name, and it was changed.', 'The animal still has its name.'],
        answer: 0,
        why: 'd.name is only a shorter way to write d.animal.name. It is one and the same box.',
      },
    },
    { t: 'breakit', id: 'literal', title: 'Make a dog', say: 'It should print rex 3.' },
    {
      t: 'make',
      id: 'media',
      title: 'Books and songs',
      task: 'Lines are `book Dune 412` or `song Hey 130`: a title, then pages or seconds. Both types **embed** `item`, which has the title. Print `Dune, 412 pages` or `Hey, 2:10`.',
      tests: [
        { input: 'book Dune 412\nsong Hey 130\n', output: 'Dune, 412 pages\nHey, 2:10\n' },
        { input: 'song Go 65\n', output: 'Go, 1:05\n' },
        { input: 'book Emma 1\nsong One 59\n', output: 'Emma, 1 pages\nOne, 0:59\n' },
      ],
      slips: [
        { id: 'no-zero', out: ['Dune, 412 pages\nHey, 2:10\n', 'Go, 1:5\n', 'Emma, 1 pages\nOne, 0:59\n'], say: '65 seconds are 1:05. The seconds need two digits: `%02d`.' },
        { id: 'only-seconds', out: ['Dune, 412 pages\nHey, 130\n', 'Go, 65\n', 'Emma, 1 pages\nOne, 59\n'], say: 'The song shows plain seconds. Split them into minutes and seconds.' },
      ],
      hints: ['`type book struct { item; pages int }`', '`b := book{item{title}, n}`, and then `b.title` works.', 'For the time: `s.seconds/60` and `s.seconds%60`.'],
    },
    { t: 'check', ids: ['em-pr-short', 'em-pr-method', 'em-pr-field'] },
    {
      t: 'deeper',
      title: 'Embedding a pointer',
      blocks: [
        {
          t: 'md',
          md: `You can also embed \`*animal\`. Then two dogs may share one animal, and a dog made without one has nil there. Using a field of a nil pointer is a panic.

From Go 1.27 on, \`dog{name: "rex"}\` is allowed too. Older versions refuse it, so you will mostly see the part written out.

The embedded type is a real field. Its name is the name of the type: \`d.animal\`. In memory it lies inside the dog, without any extra pointer.

If the embedded type fits an interface, the outer one usually fits it as well, because it has got the methods. That is handy, and sometimes a surprise: a struct that embeds \`time.Time\` prints as a time.

Read more: *Effective Go*, [Embedding](https://go.dev/doc/effective_go#embedding). Donovan and Kernighan, 4.4.3 and 6.3. Bodner, *Learning Go*, chapter 7, “Use Embedding for Composition”.`,
        },
      ],
    },
  ],
}

const depthPage: Page = {
  id: 'depth',
  title: 'The same name twice',
  summary: 'The outer one wins. Two equals are an error.',
  blocks: [
    { t: 'viz', algo: 'pl-go-em-depth', caption: 'Look for size, and then for note.' },
    { t: 'syntax', id: 'override', title: 'Your own method over theirs' },
    {
      t: 'lab',
      id: 'hidden',
      title: 'Two names in one dog',
      ask: {
        q: 'dog has its own field name, and so has the animal inside. d is dog{animal{"mammal"}, "rex"}. What does d.name give?',
        options: ['mammal', 'It does not compile', 'rex'],
        miss: ['The outer name comes first. The inner one is still there as d.animal.name.', 'That happens only with two names on the same level.', ''],
        answer: 2,
        why: 'Go finds a name in the dog itself and stops looking.',
      },
    },
    { t: 'breakit', id: 'ambiguous', title: 'The number of the button', say: 'It should print the 2 of the box.' },
    {
      t: 'make',
      id: 'limited',
      title: 'A counter with a limit',
      task: '`limited` embeds `counter` and has a `max`. Give it its **own** `up`, which calls the up of counter only below the max. Read max and how often to press. Print n after each press.',
      tests: [
        { input: '3 5\n', output: '1\n2\n3\n3\n3\n' },
        { input: '1 2\n', output: '1\n1\n' },
        { input: '4 2\n', output: '1\n2\n' },
      ],
      slips: [
        { id: 'calls-itself', out: [{ stops: 'stack overflow' }, { stops: 'stack overflow' }, { stops: 'stack overflow' }], say: 'Your up calls itself, again and again. Name the part: `l.counter.up()`.' },
        { id: 'one-more', out: ['1\n2\n3\n4\n4\n', '1\n2\n', '1\n2\n'], say: 'The counter goes one past the limit. At n = max it must not go up any more.' },
      ],
      hints: ['`type limited struct { counter; max int }`', '`func (l *limited) up()` hides the up of counter.', 'Inside: `if l.n < l.max { l.counter.up() }`.'],
    },
    { t: 'check', ids: ['em-de-wins', 'em-de-both', 'em-de-reach'] },
    {
      t: 'deeper',
      title: 'The rule in one line',
      blocks: [
        {
          t: 'md',
          md: `The Go spec says it like this: \`x.f\` means the f at the **shallowest depth** in x. If there is not exactly one f at that depth, the selector is not allowed.

The error comes only when somebody writes \`b.note\`. Two parts may well share a name that nobody uses.

This also protects you. If a library adds a field to a type that you embed, your own field with the same name still wins, and your program goes on working.

Read more: the Go spec, [Selectors](https://go.dev/ref/spec#Selectors). Donovan and Kernighan, 6.3. Bodner, *Learning Go*, chapter 7.`,
        },
      ],
    },
  ],
}

const parentPage: Page = {
  id: 'parent',
  title: 'It is not a parent',
  summary: 'A dog has an animal. It is not one.',
  blocks: [
    { t: 'viz', algo: 'pl-go-em-parent', caption: 'Whatever the dog says, look at the last line.' },
    { t: 'syntax', id: 'pass', title: 'Pass an interface instead' },
    {
      t: 'lab',
      id: 'print-dog',
      title: 'What a dog looks like',
      ask: {
        q: 'd is dog{animal{"rex"}, 3}. What does Println(d) print?',
        options: ['{rex 3}', '{{rex} 3}', '{animal 3}'],
        miss: ['The animal is not mixed into the dog. It keeps its own braces.', '', 'Println prints values, not names of types.'],
        answer: 1,
        why: 'Inside the dog there is a complete animal, as a field.',
      },
    },
    { t: 'breakit', id: 'feed', title: 'Feed the dog', say: 'It should print: rex eats.' },
    { t: 'arrange', id: 'introduce', title: 'Let the dog speak', goal: 'Write intro so that a dog says wuff. Give the dog its own sound.' },
    {
      t: 'make',
      id: 'voices',
      title: 'Everyone speaks',
      task: 'Lines are `dog rex`, `cat tom` or `fish blub`. All embed `animal`, whose `sound()` gives `nothing`. A dog says `wuff`, a cat `miau`. A fish has **no sound of its own**. Print `rex says wuff`.',
      tests: [
        { input: 'dog rex\ncat tom\nfish blub\n', output: 'rex says wuff\ntom says miau\nblub says nothing\n' },
        { input: 'fish a\nfish b\n', output: 'a says nothing\nb says nothing\n' },
        { input: 'cat dog\n', output: 'dog says miau\n' },
      ],
      slips: [
        { id: 'silent', out: ['rex says nothing\ntom says nothing\nblub says nothing\n', 'a says nothing\nb says nothing\n', 'dog says nothing\n'], say: 'A method of animal always finds the sound of animal. Take a function with an interface as its parameter.' },
        { id: 'kind-named', out: ['dog says wuff\ncat says miau\nfish says nothing\n', 'fish says nothing\nfish says nothing\n', 'cat says miau\n'], say: 'You print the kind. The second word is the name.' },
      ],
      hints: ['`type speaker interface { sound() string; who() string }`, and `who` belongs to animal.', 'dog and cat get a method sound. fish gets none.', '`func say(s speaker) { fmt.Println(s.who(), "says", s.sound()) }`'],
    },
    { t: 'check', ids: ['em-pa-is', 'em-pa-self', 'em-pa-slice'] },
    {
      t: 'deeper',
      title: 'Why Go left inheritance out',
      blocks: [
        {
          t: 'md',
          md: `With inheritance, a change in the parent can break its children, because they call each other in both directions. In Go the inner type never calls outwards. You can read \`animal\` on its own and know what it does.

Inheritance does two jobs at once: it shares code, and it lets different types stand in for each other. Go has one tool for each: embedding shares code, interfaces let types stand in.

Read more: the Go FAQ, [Why is there no type inheritance?](https://go.dev/doc/faq#inheritance) Donovan and Kernighan, 6.3. Bodner, *Learning Go*, chapter 7, “Embedding Is Not Inheritance”.`,
        },
      ],
    },
  ],
}

const wrapPage: Page = {
  id: 'wrap',
  title: 'Wrap it',
  summary: 'Hold an interface, add one thing, pass the rest on.',
  blocks: [
    { t: 'viz', algo: 'pl-go-em-wrap', caption: 'Count the calls on the way in. Then watch the way out.' },
    { t: 'syntax', id: 'wrap', title: 'An interface as a part' },
    {
      t: 'lab',
      id: 'count-bytes',
      title: 'Count on the way',
      ask: {
        q: 'counted holds os.Stdout. Its Write adds up the bytes and passes them on. After Fprintln(&c, "hi"), what is c.n?',
        options: ['3', '2', '1'],
        miss: ['', 'Println also writes a line break. That is one byte more.', 'It counts bytes, not calls.'],
        answer: 0,
        why: 'Two letters and the line break. The text still came out on the screen.',
      },
    },
    { t: 'breakit', id: 'empty-wrapper', title: 'Speak up', say: 'It should print WUFF.' },
    { t: 'arrange', id: 'marked', title: 'Put it in brackets', goal: 'Write a wrapper that puts what comes from inside into < >.' },
    {
      t: 'make',
      id: 'layers',
      title: 'Layer after layer',
      task: 'Read a word, then the names of wrappers: `loud`, `twice` or `quote`. Put them around the word **one by one**, then speak once. `quote` puts it in quotes.',
      tests: [
        { input: 'tea loud twice\n', output: 'TEA TEA\n' },
        { input: 'tea quote twice\n', output: '"tea" "tea"\n' },
        { input: 'tea twice quote\n', output: '"tea tea"\n' },
      ],
      slips: [
        { id: 'inside-out', out: ['TEA TEA\n', '"tea tea"\n', '"tea" "tea"\n'], say: 'The order is turned around. The first wrapper belongs next to the word, the last one outside.' },
        { id: 'only-last', out: ['tea tea\n', 'tea tea\n', '"tea"\n'], say: 'Only the last wrapper works. Each new one must hold what you have so far, not the bare word.' },
      ],
      hints: ['`type speaker interface { speak() string }`, and each wrapper embeds it.', 'Begin with `var s speaker = word(w)`.', 'For each name: `s = loud{s}`, and so on.'],
    },
    { t: 'check', ids: ['em-wr-nil', 'em-wr-pass', 'em-wr-order'] },
    {
      t: 'deeper',
      title: 'You have used them already',
      blocks: [
        {
          t: 'md',
          md: `\`bufio.NewWriter(os.Stdout)\` is such a wrapper: a writer that holds a writer. \`gzip.NewWriter(f)\` presses the data on its way. You can put one around the other, in any order that makes sense.

Web servers in Go do the same with \`http.Handler\`: one layer writes a log, one checks who you are, one compresses. This is called *middleware*.

If you embed an interface with many methods and write only one yourself, all the others are passed on. The package sort does it: \`sort.Reverse\` changes only Less.

Read more: [sort.Reverse](https://pkg.go.dev/sort#Reverse), a wrapper of a few lines. Donovan and Kernighan, 7.6 and 7.7. Gamma and others, *Design Patterns*, “Decorator”.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [promotePage, depthPage, parentPage, wrapPage]
