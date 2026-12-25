import type { Page } from '@/learn/types'

/* Classes and objects in Java: the shared words. The Java is in in/java.ts. */

const objects: Page = {
  id: 'objects',
  title: 'Objects and arrows',
  summary: 'A variable points. It never holds.',
  blocks: [
    {
      t: 'start',
      title: 'One TV, two remotes',
      scene: 'One TV has two remote controls. You turn it down with one, and it is quieter for the other as well. There is still only one TV.',
      before: 'Before classes, the data lay in one place, and the functions that change it in another.',
      trouble: 'Nothing said what belongs together, and any function could change any data.',
      idea: 'A **class** keeps the data and what you do with it together. A variable is the **remote**, not the TV.',
      like: [
        ['layers', 'The plan of a TV', '`class Cup`'],
        ['box', 'The TV itself', 'the object made by `new`'],
        ['send', 'A remote control', 'the variable `a`'],
      ],
      terms: [
        ['Class', 'The plan: which data, which methods.'],
        ['Object', 'One thing built from the plan.'],
        ['Field', 'A variable inside the object. Each object has its own.'],
        ['Method', 'A function that runs on one object.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-cl-story-remotes', caption: 'Whoever presses: both hear the same TV.' },
    {
      t: 'reason',
      steps: [
        ['What belongs to a TV?', 'What it remembers: how loud it is, which channel. And what you can do with it: louder, next channel.'],
        ['Why keep these together?', 'If the sound is changed in one corner of the program and stored in another, nobody can say who does what.'],
        ['How many TVs do I need?', 'As many as I like, all built alike. So I write the plan once, and build from it.'],
        ['What do I hold in my hand, then?', 'Not the TV. I hold something that leads to it: a remote. I can give you a second one for the same TV.'],
        ['What are these called in Java?', 'The plan is a **class**, the TV is an **object**, and the remote is a variable that holds a **reference**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-cl-arrows', caption: 'How often does new run? That is how many Cups there are.' },
    { t: 'syntax', id: 'class', title: 'A plan, and two objects' },
    {
      t: 'recipe',
      title: 'How to write a class',
      steps: [
        ['Name the thing: `class Cup`.', 'One class, one kind of thing.'],
        ['Write its fields: what does it remember?', 'Each object gets its own set of them.'],
        ['Write its methods: what can you do with it?', 'They stand next to the data they use.'],
        ['Make one with `new`, and keep the reference.', 'Without a variable that leads to it, you can’t reach it.'],
      ],
    },
    {
      t: 'lab',
      id: 'print-object',
      title: 'Print an object',
      ask: {
        q: 'Cup a says what its text is, in `toString`. What do `a` and `a == b` print, for two cups of 5 ml?',
        options: ['5 ml, true', '5 ml, false', 'Cup@1b6d3586, false'],
        miss: ['== compares arrows, and there are two objects.', '', 'That is what you get without a toString of your own.'],
        answer: 1,
        why: 'println calls toString. == asks if both arrows lead to one object.',
      },
    },
    {
      t: 'worked',
      title: 'Two cups, the same tea',
      goal: 'Print a cup, then compare two that look alike.',
      lab: 'print-object',
      rows: [
        { do: '`new` builds a cup with 5 ml. a leads to it.', now: { a: '5 ml' } },
        { do: 'A second `new`, a second cup. b leads there.', now: { a: '5 ml', b: '5 ml' } },
        { do: 'println asks the cup for its text: `toString()`.', now: { a: '5 ml', b: '5 ml' }, out: '5 ml' },
        { do: '`a == b` asks: do both lead to the same cup? No, there are two.', now: { a: '5 ml', b: '5 ml' }, out: 'false' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Count the objects',
          ask: '`Cup a = new Cup(); Cup b = a; Cup c = new Cup();` How many cups are there?',
          work: ['Each `new` builds one cup: that makes two.', '`b = a` copies the way to the first cup.'],
          answer: 'Two cups, and three variables.',
        },
        {
          title: 'Handed to a method',
          ask: 'You call `wash(a)`, and the method sets `cup.ml = 0`. Is your cup empty?',
          work: ['The method gets a copy of the reference.', 'It leads to the same cup.', 'So it changes the one cup there is.'],
          answer: 'Yes. You gave away a second remote, not a second cup.',
        },
        {
          title: 'Empty from the start',
          ask: 'In the animation, fill to 0. How many cups are there?',
          algo: 'pl-java-cl-arrows',
          input: { x: '0' },
          answer: 'Still two. Both hold 0, so they look the same, and are not the same.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Things that remember something', 'An account, a game figure, an open file.'],
        ['All over Java', '`StringBuilder`, `ArrayList` and `Scanner` are classes, and you have made objects of them.'],
      ],
      avoid: [
        'A few values that only travel together, and never change: write a record.',
      ],
    },
    { t: 'breakit', id: 'refill', title: 'Refill the cup', say: 'The cup should be full again: 50.' },
    {
      t: 'recap',
      mistakes: [
        ['You print an object without `toString`.', 'Something like `Cup@1b6d3586`: the class and its hash.', 'Write `toString()`.'],
        ['You declare `Cup c;` and call `c.drink(3)`.', 'It does not compile, or null stops the program: no cup was ever built.', '`Cup c = new Cup();`.'],
      ],
      points: [
        'The class is the plan, the object the thing.',
        'A variable leads to an object. `b = a` copies the way, not the object.',
        '`new` always builds another one.',
      ],
    },
    { t: 'arrange', id: 'two-cups', title: 'A real copy', goal: 'b gets a Cup of its own, as full as a’s. b drinks 3. Print 10 7.' },
    {
      t: 'make',
      id: 'lift',
      title: 'A lift',
      task: 'Finish the class `Lift`: `up()` goes one floor up, `down()` one floor down, but **never below 0**. main reads `u` and `d` and prints the floor.',
      tests: [
        { input: 'u u d u\n', output: '2\n' },
        { input: 'd d u\n', output: '1\n' },
        { input: 'u d d\n', output: '0\n' },
      ],
      hints: ['Both methods change the field `floor`.', 'down should do nothing on floor 0.', '`void down() { if (floor > 0) floor--; }`'],
      slips: [
        { id: 'cellar', out: ['2\n', '-1\n', '-1\n'], say: 'The lift goes below 0. Check the floor before going down.' },
        { id: 'own-variable', out: ['0\n', '0\n', '0\n'], say: 'The lift never moves. `int floor` inside a method makes a new variable that is gone at the end.' },
      ],
    },
    { t: 'check', ids: ['cl-ob-count', 'cl-ob-null', 'cl-ob-copy'] },
    {
      t: 'deeper',
      title: 'Pass by value, always',
      blocks: [
        {
          t: 'md',
          md: `Java copies every argument. For an object, the thing that is copied is the arrow. So a method can change the object behind it, but it can never make your variable point somewhere else.

An object without any arrow to it is garbage, and its memory is taken back some time later. The chapter on the JVM shows how.

Read more: Horstmann, *Core Java*, Volume I, on method parameters. Sierra, Bates and Gee, *Head First Java*, draws references as remote controls.`,
        },
      ],
    },
  ],
}

const constructors: Page = {
  id: 'constructors',
  title: 'Born complete',
  summary: 'What a constructor is for.',
  blocks: [
    {
      t: 'start',
      title: 'Before the first call',
      scene: 'A new phone asks for language and time before you can use it. Nobody gets a phone that is only half set up.',
      before: 'With `new Cup()` alone, you had to remember to fill in each field afterwards.',
      trouble: 'Forget one, and the object goes about half-made. The error comes much later, somewhere else.',
      idea: 'A constructor asks for **everything that must be there**, at the moment the object is born.',
      like: [
        ['form', 'The questions at the start', 'the parameters'],
        ['checked', 'Ready to use', 'the object that `new` hands out'],
        ['settings', 'What the factory set', 'values written at the field'],
      ],
      terms: [
        ['Constructor', 'The code that runs when an object is built. It is named like the class.'],
        ['this', 'The object we are inside of.'],
        ['Default value', 'What a field has before anyone writes: 0, false or null.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['When is a phone ready for use?', 'When all it needs has been set. Before that, it is a box that can do strange things.'],
        ['Who should make sure of that?', 'Not the owner, weeks later. The best moment is right at the start, when it is switched on for the first time.'],
        ['What must be asked then?', 'What it can’t do without, and can’t guess. For a cup: how much is in it.'],
        ['And what can be set without asking?', 'What is the same for all, such as the size. That stands right beside the field.'],
        ['How do I force it?', 'Let `new` run a piece of code that wants these values. Without them, it doesn’t compile. That code is the **constructor**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-cl-birth', caption: 'Pour 80 into a cup that holds 50.' },
    { t: 'syntax', id: 'construct', title: 'Same name as the class, no result' },
    {
      t: 'recipe',
      title: 'What to put into one',
      steps: [
        ['Ask: what can’t it do without?', 'Those become the parameters.'],
        ['Check them before you store them.', 'Then no wrong object ever exists.'],
        ['Store them: `this.ml = ml`.', 'On the left the field, on the right the parameter.'],
        ['A shorter form? Call `this(…)` in its first line.', 'So the work is written only once.'],
      ],
    },
    {
      t: 'lab',
      id: 'chain',
      title: 'One calls the other',
      ask: {
        q: '`new Box()` calls `this(1)`. In which order do the lines come?',
        options: ['small, then any', 'any, then small', 'Only small'],
        miss: ['this(1) is the first line, so the other one runs first.', '', 'this(…) runs the other constructor completely.'],
        answer: 1,
        why: 'this(1) hands over to the other constructor. After that, the rest of the first one runs.',
      },
    },
    {
      t: 'worked',
      title: 'One constructor calls another',
      goal: 'Find out which of the two lines is printed first.',
      lab: 'chain',
      rows: [
        { do: '`new Box()` starts the constructor without parameters.' },
        { do: 'Its first line is `this(1)`: go to the other one first.', now: { size: '1' } },
        { do: 'That one runs to its end.', now: { size: '1' }, out: 'any' },
        { do: 'Back to the first one, and on to its next line.', out: 'small' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A ticket for a train',
          ask: 'A ticket has a passenger, a seat, a price and a “used” mark. What should the constructor ask for?',
          work: ['Nobody can guess passenger, seat and price.', 'A new ticket is never used: false is right for all.'],
          answer: 'Passenger, seat and price. `used` starts as false by itself.',
        },
        {
          title: 'No constructor at all',
          ask: 'A class has only `int ml;` and no constructor. Does `new Cup()` work? What is ml?',
          work: ['If you write none, Java adds an empty one.', 'An int field starts with 0.'],
          answer: 'It works, and ml is 0. As soon as you write one yourself, the free one is gone.',
        },
        {
          title: 'Too much in it',
          ask: 'In the animation, pour 80 into a cup for 50. What does the constructor do?',
          algo: 'pl-java-cl-birth',
          input: { n: '80' },
          answer: 'It stores only 50. So there is never a cup with more in it than fits.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Whatever must be there', 'A file reader needs a file, a ticket a seat.'],
        ['Refusing nonsense', '`new ArrayList<>(-1)` throws at once, not when you first use it.'],
      ],
      avoid: [
        'Slow work, such as loading a file. Whoever writes `new` does not expect to wait.',
      ],
    },
    { t: 'breakit', id: 'same-name', title: 'What is her name?', say: 'It should print Asha.' },
    {
      t: 'recap',
      mistakes: [
        ['You write `void Cup(int ml)`.', 'It is a plain method now. `new Cup(5)` does not compile.', 'No return type at all.'],
        ['You add a constructor, and `new Cup()` stops working.', 'Java only makes the empty one if you write none.', 'Write it yourself, if it makes sense.'],
      ],
      points: [
        'Named like the class, with no return type.',
        'First 0 and null, then the values at the fields, then the constructor.',
        'After `new`, the object is complete.',
      ],
    },
    {
      t: 'make',
      id: 'rectangle',
      title: 'Rectangle or square',
      task: 'Finish the two constructors of `Rect`: one gets two sides, the other **one side**, for a square. main reads lines with one or two numbers, and prints the areas.',
      tests: [
        { input: '3 4\n5\n', output: '12\n25\n' },
        { input: '1\n', output: '1\n' },
        { input: '2 9\n6\n10 1\n', output: '18\n36\n10\n' },
      ],
      hints: ['Two constructors may stand side by side if their parameters differ.', 'A square is a rectangle with twice the same side.', '`Rect(int side) { this(side, side); }`'],
      slips: [
        { id: 'half-born', out: ['12\n0\n', '0\n', '18\n0\n10\n'], say: 'A square has the area 0: one of its sides was never set.' },
        { id: 'one-wide', out: ['12\n5\n', '1\n', '18\n6\n10\n'], say: 'A square of 5 is 5 times 5, not 5 times 1.' },
      ],
    },
    { t: 'check', ids: ['cl-co-default', 'cl-co-final', 'cl-co-order'] },
    {
      t: 'deeper',
      title: 'Named ways to make an object',
      blocks: [
        {
          t: 'md',
          md: `A static method can make objects too, and it has a name: \`LocalDate.of(2027, 2, 6)\`, \`List.of(1, 2)\`, \`Optional.empty()\`. It may also give back an object that exists already. A constructor can't do either.

If there are many optional values, look up the *builder* pattern.

Read more: Bloch, *Effective Java*, Items 1 and 2. The exact order of a birth is in the [Java Language Specification, 12.5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.5).`,
        },
      ],
    },
  ],
}

const guarded: Page = {
  id: 'private',
  title: 'The guard at the door',
  summary: 'private fields, public methods.',
  blocks: [
    {
      t: 'start',
      title: 'The cash machine',
      scene: 'You never reach into a bank’s safe. You ask the cash machine, it checks your account, and only then hands out money.',
      before: 'If every part of a program may write to `balance`, any of them can make it negative.',
      trouble: 'You find a wrong number, and have to search the whole program for who wrote it.',
      idea: 'Lock the data in, and leave **one door with a check**. Then the rule is kept in one place.',
      like: [
        ['lock', 'The safe', 'a `private` field'],
        ['door', 'The slot of the machine', 'a `public` method'],
        ['shield', 'Is there enough in the account?', 'the check in `pay`'],
      ],
      terms: [
        ['private', 'Only code inside this class may use it.'],
        ['public', 'Everyone may use it.'],
        ['Getter', 'A method that only hands out a value.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-cl-story-machine', caption: 'Ask for exactly what is left. Then ask for one more.' },
    {
      t: 'reason',
      steps: [
        ['What must always be true?', 'That the account never goes below zero. It is a rule about one number.'],
        ['Who could break it?', 'Everyone who may write to that number. In a large program, that can be a thousand places.'],
        ['Can I check in all of them?', 'I can try. But the next person who adds a line doesn’t know the rule.'],
        ['What if there were only one place?', 'Then one check is enough. So nobody may touch the number, and all have to ask.'],
        ['How do I say that in Java?', 'The field is **private**, and there is one public method that checks and then changes it.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-cl-guard', caption: 'Try to pay 0, or −50. What would happen without the guard?' },
    { t: 'syntax', id: 'access', title: 'Who may touch what' },
    {
      t: 'recipe',
      title: 'How to protect a class',
      steps: [
        ['Make every field `private`.', 'You can open something later. You can’t close it once others use it.'],
        ['Write down the rule: “the balance is never below 0”.', 'Without a rule there is nothing to check.'],
        ['Offer actions, not fields: `pay(x)`, `fill(x)`.', 'Each one checks the rule before it changes anything.'],
        ['Hand out numbers and texts as they are, lists as a copy.', 'Whoever holds your list can change it.'],
      ],
    },
    {
      t: 'lab',
      id: 'leak',
      title: 'A door left open',
      ask: {
        q: 'Team keeps a private list and hands it out with `players()`. Someone clears what they got. How many players has the team?',
        options: ['2', '0', 'It does not compile'],
        miss: ['private protects the field, not the list that was handed out.', '', 'players() is public, so the call is fine.'],
        answer: 1,
        why: 'The arrow to the real list went outside. Hand out `List.copyOf(players)` instead.',
      },
    },
    {
      t: 'worked',
      title: 'The door stood open',
      goal: 'Empty a private list from outside.',
      lab: 'leak',
      rows: [
        { do: 'The team has two players in a private list.', now: { players: '[Asha, Ravi]' } },
        { do: '`players()` hands out the list itself, not a copy.', now: { players: '[Asha, Ravi]' } },
        { do: '`clear()` empties it. That is the list inside the team.', now: { players: '[]' } },
        { do: 'Ask the team: nobody is left.', now: { players: '[]' }, out: '0' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A thermostat',
          ask: 'A room may be set from 5 to 30 degrees. Someone sends 300. What should the class offer?',
          work: ['Not the field: then 300 goes straight in.', 'A method `set(int t)` that looks first.', 'If t is out of range, it changes nothing, and says so.'],
          answer: 'A private field, and one method that knows the rule.',
        },
        {
          title: 'Reading is harmless?',
          ask: 'A class hands out its `List` of players with a getter. Can its rule still be broken?',
          work: ['A number is copied when it is handed out.', 'For a list, only the way to it is copied.', 'So whoever gets it can add and remove.'],
          answer: 'Yes. Hand out `List.copyOf(players)`.',
        },
        {
          title: 'Paying nothing',
          ask: 'In the animation, try to pay 0, then −50. What does the guard say?',
          algo: 'pl-java-cl-guard',
          input: { a: '0 -50' },
          answer: 'No, twice. Without that check, paying −50 would add money.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every class with a rule', 'An account, a tank that can’t overflow, a date.'],
        ['Freedom to change later', 'Text in Java is stored in bytes since Java 9, not in chars. No program had to change.'],
      ],
      avoid: [
        'A getter and a setter for each field, just in case. That is an open field with extra steps.',
      ],
    },
    { t: 'breakit', id: 'no-entry', title: 'Fill the tank', say: 'It should print 40.' },
    {
      t: 'recap',
      mistakes: [
        ['You make a field private, and offer `setBalance(x)` without a check.', 'Anyone can still write nonsense.', 'Offer `pay` and `deposit`.'],
        ['You think private keeps objects of the same class out.', 'One Account may read another’s balance.', 'private means: this class, not this object.'],
      ],
      points: [
        'Fields private, actions public.',
        'One door, one check, one place to look.',
        'Never hand out your own list.',
      ],
    },
    { t: 'arrange', id: 'setter', title: 'Write the guard', goal: 'set takes only 0 to 100. main sets 70, then 500, and prints 70.' },
    {
      t: 'make',
      id: 'account',
      title: 'A careful account',
      task: 'Finish `Account`. `pay(x)` takes x off if there is enough, and gives true. Otherwise it **changes nothing** and gives false. The first number is the balance; for each other one, main prints `ok` or `no`, and the balance at the end.',
      tests: [
        { input: '100 30 80 70\n', output: 'ok\nno\nok\n0\n' },
        { input: '10 11\n', output: 'no\n10\n' },
        { input: '50 -5 50\n', output: 'no\nok\n0\n' },
      ],
      hints: ['Two things must hold: x is above 0, and x is not above balance.', 'If one fails, `return false` before anything has changed.', '`if (x <= 0 || x > balance) return false;` then `balance -= x; return true;`'],
      slips: [
        { id: 'minus-pays', out: ['ok\nno\nok\n0\n', 'no\n10\n', 'ok\nok\n5\n'], say: 'Paying −5 makes you richer. Turn away everything that is not above 0.' },
        { id: 'to-the-last', out: ['ok\nno\nno\n70\n', 'no\n10\n', 'no\nno\n50\n'], say: 'You may spend everything: a payment equal to the balance is fine.' },
      ],
    },
    { t: 'check', ids: ['cl-pr-who', 'cl-pr-why', 'cl-pr-same'] },
    {
      t: 'deeper',
      title: 'Not every field needs a getter',
      blocks: [
        {
          t: 'md',
          md: `Make every field private, and add a getter only when someone needs it. A class with a getter and a setter for each field guards nothing.

Better than a setter: a method that says what happens. \`account.pay(30)\`, not \`account.setBalance(account.getBalance() - 30)\`.

And if a field never changes, make it \`final\`. Then there is nothing left to guard.

Read more: Bloch, *Effective Java*, Items 15 to 17 and 50.`,
        },
      ],
    },
  ],
}

const statics: Page = {
  id: 'static',
  title: 'static: one for all',
  summary: 'It belongs to the class.',
  blocks: [
    {
      t: 'start',
      title: 'One bell for the school',
      scene: 'Each student has a roll number. But the school has one bell, and when it rings, it rings for all.',
      before: 'If each object had its own counter, each would count only itself.',
      trouble: 'Nobody could say how many there are together.',
      idea: 'Ask: **one for each, or one for all?** `static` means one for all: it belongs to the class.',
      like: [
        ['id', 'A student’s roll number', 'a field: one per object'],
        ['bell', 'The one bell', 'a `static` field'],
        ['clipboard', 'A rule on the wall', '`static final`, a constant'],
      ],
      terms: [
        ['static', 'It belongs to the class, not to one object.'],
        ['Constant', 'A value that never changes, such as `MAX`.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-cl-story-school', caption: 'Which number is changed by each new pupil, and which never again?' },
    {
      t: 'reason',
      steps: [
        ['What does each pupil own?', 'Their own roll number and name. If Asha’s number changes, Ravi’s stays.'],
        ['Can one pupil say how many there are?', 'No. Each knows only about themselves. The answer belongs to no pupil, but to the school.'],
        ['So where should the count be?', 'In one place that all share, and that is there even before the first pupil comes.'],
        ['How do I tell the two apart?', 'I ask: if there were ten objects, would I want ten of these, or one?'],
        ['And how do I write “one”?', 'With the word **static**. The value then belongs to the class, and there is only one of it.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-cl-static', caption: 'Which number changes at each new, and which never?' },
    { t: 'syntax', id: 'static', title: 'Ask the class, not an object' },
    {
      t: 'recipe',
      title: 'static or not?',
      steps: [
        ['Does each object need its own? No static.', 'Names, amounts, positions.'],
        ['Is it one value for all, and fixed? `static final`.', 'It can’t be changed, so sharing is safe.'],
        ['Does a method use no field of the object? It may be static.', 'Then you call it without making an object: `Math.max(a, b)`.'],
        ['Shared, and changing? Think twice.', 'Every part of the program can change it, and you can’t see who.'],
      ],
    },
    {
      t: 'lab',
      id: 'both-counts',
      title: 'Two counters',
      ask: {
        q: 'a.hit() runs twice, b.hit() once. What are a’s own count and the shared total?',
        options: ['2 and 3', '3 and 3', '2 and 2'],
        miss: ['', 'count belongs to each object. b’s hit is not in a’s.', 'total is one for all, so b’s hit counts as well.'],
        answer: 0,
        why: 'count is one per object, total one per class.',
      },
    },
    {
      t: 'worked',
      title: 'Two counters and one total',
      goal: 'Hit a twice and b once. Watch both numbers.',
      lab: 'both-counts',
      rows: [
        { do: 'Two counters. Each has a count, and all share one total.', now: { 'a.count': '0', 'b.count': '0', total: '0' } },
        { do: '`a.hit()`: a’s own count, and the total.', now: { 'a.count': '1', 'b.count': '0', total: '1' } },
        { do: '`a.hit()` again.', now: { 'a.count': '2', 'b.count': '0', total: '2' } },
        { do: '`b.hit()`: b’s count starts from its own 0. The total goes on.', now: { 'a.count': '2', 'b.count': '1', total: '3' } },
        { do: 'Print a’s count and the total.', now: { 'a.count': '2', 'b.count': '1', total: '3' }, out: '2 and 3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The interest rate',
          ask: 'A bank has a thousand accounts, and one rate for all. Which is static: the balance or the rate?',
          work: ['A thousand accounts have a thousand balances.', 'The rate is one number. If it changes, it changes for all.'],
          answer: 'The rate. If each account can have its own, it is a field again.',
        },
        {
          title: 'A method without an object',
          ask: '`toCelsius(double f)` uses nothing but f. Should it be static?',
          work: ['It reads no field of any object.', 'You would have to build an object just to ask it.'],
          answer: 'Yes. Then you call it on the class: `Temp.toCelsius(98)`.',
        },
        {
          title: 'Only one ticket',
          ask: 'In the animation, make a single ticket. How many places are there for `made`, and how many for `no`?',
          algo: 'pl-java-cl-static',
          input: { k: '1' },
          answer: 'One each. With five tickets, `made` still has one place, and `no` has five.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Constants', '`Math.PI`, `Integer.MAX_VALUE`.'],
        ['Helpers without a memory', '`Math.max`, `List.of`, `Integer.parseInt`.'],
        ['The start', '`main` is static: at that moment, no object exists.'],
      ],
      avoid: [
        'Things that change, such as the user who is signed in. Hand them over instead.',
      ],
    },
    { t: 'breakit', id: 'from-main', title: 'Say hello', say: 'It should print Hello.' },
    {
      t: 'recap',
      mistakes: [
        ['You use `this` in a static method.', 'It does not compile: there is no object.', 'Hand the object in as a parameter.'],
        ['You make a name static, to “get rid of the error”.', 'All objects now have the last name you set.', 'Make an object, and call the method on it.'],
      ],
      points: [
        'A field: one per object. static: one for all.',
        'Call it on the class: `Ticket.left()`.',
        'Shared and fixed is fine. Shared and changing is a trap.',
      ],
    },
    {
      t: 'make',
      id: 'tickets',
      title: 'Numbers without gaps',
      task: 'main reads names and makes a `Ticket` for each. Give each ticket the **next number**: 1, 2, 3 … It prints `number name`. Finish the class; leave main as it is.',
      tests: [
        { input: 'asha ravi meera\n', output: '1 asha\n2 ravi\n3 meera\n' },
        { input: 'dev\n', output: '1 dev\n' },
        { input: 'b a\n', output: '1 b\n2 a\n' },
      ],
      hints: ['Someone has to remember how many there are. Not one ticket, but the class.', '`private static int made = 0;`', 'In the constructor: `no = ++made;`'],
      slips: [
        { id: 'all-one', out: ['1 asha\n1 ravi\n1 meera\n', '1 dev\n', '1 b\n1 a\n'], say: 'Everyone gets 1. Each ticket counts for itself: the counter has to be shared.' },
        { id: 'all-last', out: ['3 asha\n3 ravi\n3 meera\n', '1 dev\n', '2 b\n2 a\n'], say: 'Everyone has the last number. The number itself is shared now. Share only the counter.' },
      ],
    },
    { t: 'check', ids: ['cl-st-which', 'cl-st-this', 'cl-st-const'] },
  ],
}

export const pages: Page[] = [objects, constructors, guarded, statics]
