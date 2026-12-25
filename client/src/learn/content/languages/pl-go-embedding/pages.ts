import type { Page } from '@/learn/types'

/* Embedding: the shared words. The Go is in in/go.ts. */

const promotePage: Page = {
  id: 'promote',
  title: 'A type inside a type',
  summary: 'What the inner one has, the outer one can use.',
  blocks: [
    {
      t: 'start',
      title: 'Why types share parts',
      scene: 'A library lends books and songs. Both have a title and a shelf mark. A book has pages as well, a song has a length.',
      before: 'Without this idea, you write the title into both types, and each method for it twice.',
      trouble: 'A change to the title means two changes. The third type makes it three.',
      idea: 'Put the common part into a type of its own, and place it **inside** the others. Its names can be used directly.',
      like: [
        ['note', 'The label with the title', 'type **item**'],
        ['book', 'A book with that label', 'a type that **embeds** item'],
        ['eye', 'Reading the title of the book', '`b.title`'],
      ],
      but: 'The label itself does not know on which thing it sticks.',
      terms: [
        ['Embed', 'To write a type into a struct without a name for the field.'],
        ['Promoted', 'A name from inside that can be used from outside.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-em-story-label', caption: 'Ask for the title, then for the pages. Where is each one found?' },
    {
      t: 'reason',
      steps: [
        ['What do a book and a song have in common?', 'The title and the shelf mark, and everything that is done with them.'],
        ['What does each have alone?', 'The pages of the one, the length of the other.'],
        ['Where should the common part stand?', 'Once, in a type of its own. Then a change is made in one place.'],
        ['How does it get into the book?', 'The book holds it, like any other field.'],
        ['Must I write `b.item.title` each time?', 'No. If the field has no name of its own, Go looks into it by itself.'],
        ['What is that called?', '**Embedding**. In the struct stands only the type, `item`, and `b.title` is enough.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-em-promote', caption: 'Look for legs, then for tricks.' },
    { t: 'syntax', id: 'embed', title: 'A field without a name' },
    {
      t: 'recipe',
      title: 'How to share a part',
      steps: [
        ['Write the common part: `type item struct { title string }`.', 'One place for the title and its methods.'],
        ['In the other type, write only its name: `item`.', 'A field with no name of its own: this is embedding.'],
        ['Fill it when you make one: `book{item: item{t}, pages: n}`.', 'The part is there as a whole.'],
        ['Use `b.title`.', 'Go looks into the parts when it finds nothing outside.'],
      ],
    },
    {
      t: 'lab',
      id: 'two-ways',
      title: 'Two ways to one name',
      ask: {
        q: 'd.name is rex. Then d.name = "max". What does d.animal.name say now?',
        options: ['nothing', 'rex', 'max'],
        miss: ['The animal still has its name.', 'There is only one name, and it was changed.', ''],
        answer: 2,
        why: 'd.name is only a shorter way to write d.animal.name. It is one and the same box.',
      },
    },
    {
      t: 'worked',
      title: 'Two ways to one name, step by step',
      goal: 'See that there is only one name in the dog.',
      lab: 'two-ways',
      rows: [
        { do: 'The dog has an animal inside, with the name rex.', now: { 'd.animal.name': 'rex' } },
        { do: 'd.name is short for d.animal.name. So this changes it.', now: { 'd.animal.name': 'max' } },
        { do: 'Both ways show the same.', now: { 'd.animal.name': 'max' }, out: 'max max' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How old is the letter?',
          ask: 'A stamp has a day and a method age(today), which subtracts. A letter embeds a stamp with day 3. What is `l.age(10)`?',
          work: ['A letter has no method age of its own.', 'The stamp inside has one, and gets its own day, 3.', '10 minus 3 is 7.'],
          answer: '7. The letter can use the methods of the stamp, too, not only its fields.',
        },
        {
          title: 'With a name',
          ask: 'Now it says `type letter struct { s stamp }`. Is `l.day` still allowed?',
          work: ['The field has a name now, so nothing is embedded.', 'Go does not look into it by itself.'],
          answer: 'No, you write `l.s.day`. Choose this if others should not use the inside.',
        },
        {
          title: 'Its own field',
          ask: 'Look for tricks in the animation. How far does Go have to look?',
          algo: 'pl-go-em-promote',
          input: { x: 'tricks' },
          answer: 'Only at the dog. It never looks into the animal.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Common fields', 'A number, a date and an author for all kinds of records.'],
        ['A lock beside its data', 'A struct can embed `sync.Mutex` and then has Lock and Unlock.'],
      ],
      avoid: ['You don’t want outsiders to use the inner methods. Then give the field a name.'],
    },
    { t: 'breakit', id: 'literal', title: 'Make a dog', say: 'It should print rex 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `book{title: "Dune"}`.', 'Go before 1.27 refuses it: title belongs to item.', '`book{item: item{title: "Dune"}}`'],
        ['Giving the field a name: `i item`.', 'b.title is not found.', 'Leave the name out, or write `b.i.title`.'],
      ],
      points: [
        'Embedding is a field without a name.',
        'Its fields and methods can be used directly.',
        'The long way, `b.item.title`, still works.',
        'The part is made together with the whole.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why the nearest name wins',
      scene: 'A family has two Ravis. In the living room you call “Ravi!”, and the one in the room answers. For the one upstairs, you say so.',
      before: 'Without a rule, nobody would know which of two equal names is meant.',
      trouble: 'You could never add a name to a type without looking through all its parts.',
      idea: 'Go looks **outside first**, then one level deeper. The first level that has the name wins.',
      like: [
        ['house', 'The room you are in', 'the **outer** type'],
        ['steps', 'One floor further', 'the **embedded** type'],
        ['loud', '“Ravi from upstairs!”', '`d.animal.name`'],
      ],
      terms: [
        ['Depth', 'How many levels inside a name lies. The outer type has depth 0.'],
        ['Hide', 'An outer name stands before an inner one with the same name.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-em-story-family', caption: 'Call om, then ali, then ria. Who answers?' },
    {
      t: 'reason',
      steps: [
        ['Whom do I mean when I call “Ravi!”?', 'The one who is near. Nobody looks upstairs first.'],
        ['What is “near” for a type?', 'Its own fields and methods. Those of an embedded type are one step further away.'],
        ['When do I get the inner one, then?', 'When the outer type has nothing with that name.'],
        ['If both have the name, is the inner one lost?', 'No. I can still say the whole way: `d.animal.name`.'],
        ['And if two are equally near?', 'Then Go does not guess. It refuses the line, until I say the way.'],
        ['What is this good for?', 'I can change one thing and keep the rest. The outer method **hides** the inner one, and may still call it.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-em-depth', caption: 'Look for size, and then for note.' },
    { t: 'syntax', id: 'override', title: 'Your own method over theirs' },
    {
      t: 'recipe',
      title: 'How to replace one method',
      steps: [
        ['Embed the type: all its methods are there.', 'You only write what is different.'],
        ['Write a method with the same name on the outer type.', 'It is nearer, so it hides the inner one.'],
        ['Call the inner one by its full name: `l.counter.up()`.', 'Without the name, it would call itself.'],
        ['Two parts with the same name? Say which.', 'At the same depth, Go does not guess.'],
      ],
    },
    {
      t: 'lab',
      id: 'hidden',
      title: 'Two names in one dog',
      ask: {
        q: 'dog has its own field name, and so has the animal inside. d is dog{animal{"mammal"}, "rex"}. What does d.name give?',
        options: ['mammal', 'rex', 'It does not compile'],
        miss: ['The outer name comes first. The inner one is still there as d.animal.name.', '', 'That happens only with two names on the same level.'],
        answer: 1,
        why: 'Go finds a name in the dog itself and stops looking.',
      },
    },
    {
      t: 'worked',
      title: 'Two names in one dog, step by step',
      goal: 'See which one is printed.',
      lab: 'hidden',
      rows: [
        { do: 'The dog has a name, and the animal inside has another.', now: { 'd.name': 'rex', 'd.animal.name': 'mammal' } },
        { do: 'd.name finds one at once, so Go looks no further.', now: { 'd.name': 'rex', 'd.animal.name': 'mammal' }, out: 'rex' },
        { do: 'The full way leads to the inner one.', now: { 'd.name': 'rex', 'd.animal.name': 'mammal' }, out: 'mammal' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A larger bell',
          ask: 'bell has a method ring that gives ding. big embeds bell, and its own ring gives `b.bell.ring() + "!"`. What is `b.ring()`?',
          work: ['big has a ring of its own, so that one runs.', 'It calls the inner one by its full name: ding.', 'Then it adds the !.'],
          answer: 'ding!',
        },
        {
          title: 'Two with the same name',
          ask: 'A type embeds a and b, and both have the field id. Is the type allowed? And `x.id`?',
          work: ['The type is fine. Nobody has asked for id yet.', 'In `x.id`, both are equally near.', '`x.a.id` says which one is meant.'],
          answer: 'The type is allowed, `x.id` is refused, and `x.a.id` works.',
        },
        {
          title: 'Only one has it',
          ask: 'Look for size in the animation. Does anyone have to choose?',
          algo: 'pl-go-em-depth',
          input: { x: 'size' },
          answer: 'No. The button has no size of its own, and only one of its parts has one.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['One thing different', 'A counter that stops at a limit, and does the rest as before.'],
        ['Adding to a method', 'First your own line, then the inner method.'],
      ],
      avoid: ['The new method does something quite different. Give it another name, or readers will be misled.'],
    },
    { t: 'breakit', id: 'ambiguous', title: 'The number of the button', say: 'It should print the 2 of the box.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `l.up()` inside the new up.', 'It calls itself until the stack is full.', '`l.counter.up()`'],
        ['Thinking that the inner one is gone.', 'Code that has the inner part still calls the old method.', 'Use an interface where it must be the new one.'],
      ],
      points: [
        'Outside first, then level by level.',
        'The outer name hides the inner one.',
        'Two at the same depth: say which one.',
        'The hidden one can still be reached.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why Go has no family tree',
      scene: 'A taxi has a driver. You can ask the taxi for the driver’s name. But nobody would say that a taxi is a person.',
      before: 'In languages with classes, a dog can stand wherever an animal is asked for.',
      trouble: 'If you expect that here, Go refuses the call. Or the inner method speaks, and knows nothing of the dog.',
      idea: 'Embedding means **has**. For “can be used as”, there are **interfaces**.',
      like: [
        ['car', 'A taxi', 'type **dog**'],
        ['person', 'The driver in it', 'the embedded **animal**'],
        ['plug', 'What it can do', 'an **interface**'],
      ],
      terms: [
        ['Inheritance', 'A type that takes over everything from a parent and counts as one of its kind. Go has none.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-em-story-taxi', caption: 'The form asks for a person. Send the taxi, then the driver.' },
    {
      t: 'reason',
      steps: [
        ['What is a taxi with a driver?', 'Two things that belong together. The taxi has a driver.'],
        ['A form asks for a person. Can I send the taxi?', 'No. I can send the driver who sits in it.'],
        ['What does the driver know about the taxi?', 'Nothing. In the same way, an inner method never sees the outer value.'],
        ['How do other languages see it?', 'With classes, a dog **is** an animal, and can stand in for one. Go has left that out.'],
        ['What do I want when I ask for “any animal”?', 'Something that makes a sound. That is about what it can do, not about what is inside it.'],
        ['How do I say both in Go?', 'Embedding is for what it **has**. An **interface** is for what it **can do**.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-em-parent', caption: 'Whatever the dog says, look at the last line.' },
    { t: 'syntax', id: 'pass', title: 'Pass an interface instead' },
    {
      t: 'recipe',
      title: 'How to let everyone speak',
      steps: [
        ['Put the common data into animal and embed it.', 'That saves writing the name again.'],
        ['List what each can do: `type speaker interface { … }`.', 'This is what your function needs.'],
        ['Give dog and cat their own sound.', 'It hides the one of animal.'],
        ['Write a function that takes a speaker.', 'The type inside decides, so the dog says woof.'],
      ],
    },
    {
      t: 'lab',
      id: 'print-dog',
      title: 'What a dog looks like',
      ask: {
        q: 'd is dog{animal{"rex"}, 3}. What does Println(d) print?',
        options: ['{{rex} 3}', '{rex 3}', '{animal 3}'],
        miss: ['', 'The animal is not mixed into the dog. It keeps its own braces.', 'Println prints values, not names of types.'],
        answer: 0,
        why: 'Inside the dog there is a complete animal, as a field.',
      },
    },
    {
      t: 'worked',
      title: 'Print a dog, step by step',
      goal: 'See that the animal is a part of it.',
      lab: 'print-dog',
      rows: [
        { do: 'The dog has an animal and a number of tricks.', now: { d: '{{rex} 3}' } },
        { do: 'Println shows the inner braces: a record in a record.', now: { d: '{{rex} 3}' }, out: '{{rex} 3}' },
        { do: '%+v also shows the names. The field is called animal.', now: { d: '{{rex} 3}' }, out: '{animal:{name:rex} tricks:3}' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Start the car',
          ask: 'A car embeds an engine, and there is a function `start(e engine)`. May you write `start(c)` with a car?',
          work: ['start asks for an engine.', 'A car has one, but it is not one.'],
          answer: 'No. `start(c.engine)` is right: you hand over the part.',
        },
        {
          title: 'Does the fish fit?',
          ask: 'speaker asks for `sound()`. A fish has none of its own, but it embeds animal, which has one. Does the fish fit?',
          work: ['Go looks for sound in the fish: not there.', 'It looks one step further, in the animal: there it is.', 'What you can call also counts for an interface.'],
          answer: 'Yes. It speaks with the voice of animal.',
        },
        {
          title: 'Another sound',
          ask: 'The dog of the animation now says meow. What does intro print?',
          algo: 'pl-go-em-parent',
          input: { s: 'meow' },
          answer: '“I say …”, as before. intro belongs to the animal, and the animal knows nothing about the dog.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Common data, different behaviour', 'Embedding for the first, an interface for the second.'],
        ['Standard answers', 'A fish without a sound of its own uses the one of animal.'],
      ],
      avoid: ['You want to pass the animal alone. Then hand over `d.animal`, and say it.'],
    },
    { t: 'breakit', id: 'feed', title: 'Feed the dog', say: 'It should print: rex eats.' },
    {
      t: 'recap',
      mistakes: [
        ['Handing a dog to a function that wants an animal.', 'Go refuses the type.', '`feed(d.animal)`, or an interface.'],
        ['Hoping that a method of animal calls the dog’s sound.', 'It calls the one of animal.', 'A function that takes a speaker.'],
      ],
      points: [
        'Embedding: has a. Interface: can do.',
        'The inner part does not know the outer one.',
        'A dog is never an animal for Go.',
        'To let the outer type decide, pass an interface.',
      ],
    },
    { t: 'arrange', id: 'introduce', title: 'Let the dog speak', goal: 'Write intro so that a dog says woof. Give the dog its own sound.' },
    {
      t: 'make',
      id: 'voices',
      title: 'Everyone speaks',
      task: 'Lines are `dog rex`, `cat tom` or `fish blub`. All embed `animal`, whose `sound()` gives `nothing`. A dog says `woof`, a cat `meow`. A fish has **no sound of its own**. Print `rex says woof`.',
      tests: [
        { input: 'dog rex\ncat tom\nfish blub\n', output: 'rex says woof\ntom says meow\nblub says nothing\n' },
        { input: 'fish a\nfish b\n', output: 'a says nothing\nb says nothing\n' },
        { input: 'cat dog\n', output: 'dog says meow\n' },
      ],
      slips: [
        { id: 'silent', out: ['rex says nothing\ntom says nothing\nblub says nothing\n', 'a says nothing\nb says nothing\n', 'dog says nothing\n'], say: 'A method of animal always finds the sound of animal. Take a function with an interface as its parameter.' },
        { id: 'kind-named', out: ['dog says woof\ncat says meow\nfish says nothing\n', 'fish says nothing\nfish says nothing\n', 'cat says meow\n'], say: 'You print the kind. The second word is the name.' },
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
    {
      t: 'start',
      title: 'Why layers are useful',
      scene: 'A present is wrapped in paper, and then a ribbon goes around it. Each layer adds one thing. Inside, the present is still the same.',
      before: 'Without layers, you write a type for each mix: loud, loud and twice, loud and in quotes.',
      trouble: 'Three extras already make eight mixes. A fourth one makes sixteen.',
      idea: 'Each layer **holds something** that can speak, and **can speak itself**. So layers fit around each other in any order.',
      like: [
        ['gift', 'The thing in the middle', '`word`'],
        ['layers', 'One layer', 'a type with a **speaker** inside'],
        ['opened', 'Asking through all layers', '`s.speak()`'],
      ],
      terms: [
        ['Wrapper', 'A value around another one, with the same methods and something added.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-em-story-present', caption: 'Ask the outer layer for the price. It asks further in.' },
    {
      t: 'reason',
      steps: [
        ['How many extras are there?', 'Loud, twice, and in quotes. And every mix of them, in any order.'],
        ['Could I write a type for each mix?', 'Three extras make 8 mixes, and four make 16. I would never finish.'],
        ['What does one extra really do?', 'It listens to the thing, changes a little, and passes that on.'],
        ['Does it matter what the thing is?', 'No, it only has to speak. It may even be another extra.'],
        ['How does an extra look from outside?', 'Like the thing itself: it can speak. That is why one can go around the other.'],
        ['How do I build such a layer?', 'A type that **holds** the interface and also **fits** it: `type loud struct{ speaker }`, with a method speak of its own.'],
      ],
    },
    { t: 'viz', algo: 'pl-go-em-wrap', caption: 'Count the calls on the way in. Then watch the way out.' },
    { t: 'syntax', id: 'wrap', title: 'An interface as a part' },
    {
      t: 'recipe',
      title: 'How to write a layer',
      steps: [
        ['Embed the interface: `type loud struct{ speaker }`.', 'Any speaker fits, another layer too.'],
        ['Write the method you want to change.', 'All others go through to the one inside.'],
        ['In it, ask the inner one first.', '`l.speaker.speak()` gives you the text to change.'],
        ['Put it around: `s = loud{s}`.', 'The result is a speaker again, ready for the next layer.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Count what goes through, step by step',
      goal: 'Follow the bytes of hi.',
      lab: 'count-bytes',
      rows: [
        { do: 'c holds the screen as its inner writer, and counts from 0.', now: { 'c.n': '0' } },
        { do: 'Fprintln calls c.Write with hi and a line break: 3 bytes.', now: { 'c.n': '3' } },
        { do: 'Then c passes them on to the inner writer, the screen.', now: { 'c.n': '3' }, out: 'hi' },
        { do: 'Print the count.', now: { 'c.n': '3' }, out: '3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two layers, two orders',
          ask: 'The word is ha. Is quote around twice the same as twice around quote?',
          work: ['twice inside: first ha ha. Then quote puts it in quotes.', 'quote inside: first ha in quotes. Then twice says all of that two times.'],
          answer: 'No. You get `"ha ha"` or `"ha" "ha"`.',
        },
        {
          title: 'Counting what is read',
          ask: 'A reader that counts letters is put around a file. The program reads as before. What does it notice?',
          work: ['The program asks the outer reader.', 'That one asks the file, counts what comes, and hands it on.'],
          answer: 'Nothing. It gets the same text, and at the end you can look at the count.',
        },
        {
          title: 'A shorter word',
          ask: 'The dog in the middle says hi. What comes out of the two layers?',
          algo: 'pl-go-em-wrap',
          input: { w: 'hi' },
          answer: 'HI HI. The layers never look at what the word is.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Reading and writing', 'gzip around a file, a buffer around that: each one is a reader or a writer.'],
        ['Web servers', 'One layer writes a log, the next checks who you are.'],
      ],
      avoid: ['There is only one extra, and it is always needed. Then put it into the type itself.'],
    },
    { t: 'breakit', id: 'empty-wrapper', title: 'Speak up', say: 'It should print WOOF.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting to pass the call on.', 'The inner one never hears of it.', 'Call the method of the inner one.'],
        ['Leaving the inner one empty.', 'A panic at the first call.', '`loud{dog{"woof"}}`'],
      ],
      points: [
        'A layer holds an interface and fits it.',
        'Change one method, the rest passes through.',
        'The outer layer is asked first, and answers last.',
        'The order of the layers matters.',
      ],
    },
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
