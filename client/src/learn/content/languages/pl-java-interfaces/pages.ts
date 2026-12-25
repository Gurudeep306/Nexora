import type { Page } from '@/learn/types'

/* Interfaces and abstract classes: the shared words. The Java is in in/java.ts. */

const promises: Page = {
  id: 'interface',
  title: 'A promise',
  summary: 'interface and implements.',
  blocks: [
    {
      t: 'start',
      title: 'Take a photo, play a song',
      scene: 'A friend needs a photo taken. A camera would do, and so would a phone. You don’t ask what it is. You ask: can it take a photo?',
      before: 'A class can extend only one other. A phone that is a camera and a player had no place in that tree.',
      trouble: 'You copied the code, or built a class above everything that could do it all.',
      idea: 'Write down **only what can be asked for**. Any class may promise it, and may promise several things.',
      like: [
        ['clipboard', '“Can take a photo”', '`interface Camera`'],
        ['phone', 'The phone', '`class Phone implements Camera, Player`'],
        ['person', 'Whoever needs a photo', 'a method that takes a `Camera`'],
      ],
      terms: [
        ['Interface', 'A list of methods without how they work.'],
        ['implements', '“I keep this promise.” The compiler checks it.'],
        ['Abstract method', 'A method with a name, but no body.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-if-story-photo', caption: 'Now ask for music. Who fits changes, the way of asking doesn’t.' },
    {
      t: 'reason',
      steps: [
        ['What do I need right now?', 'A photo. Not a camera: that is only the first thing that came to my mind.'],
        ['What do the things that can do it have in common?', 'Nothing but this one ability. A phone is no kind of camera, and a camera is no kind of phone.'],
        ['So can one plan for all of them help?', 'No. They have different parts and different makers. There is nothing to inherit.'],
        ['What can I write down, then?', 'The request alone: “can take a photo”. No word about how.'],
        ['And who may sign that?', 'Anything that can do it, and it may sign several such promises. A list of requests is an **interface**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-if-promise', caption: 'Take away off(). What will the compiler say?' },
    { t: 'syntax', id: 'implements', title: 'Say what, then say how' },
    {
      t: 'recipe',
      title: 'How to work with a promise',
      steps: [
        ['Write down what the user needs, not what the thing can do.', 'A short promise is easy to keep.'],
        ['Write classes that implement it.', 'Each has a body, in its own way, for each method.'],
        ['Let methods take the interface.', 'They work with classes that nobody has written yet.'],
        ['Choose the class in one place, after `new`.', 'To change it, you change one line.'],
      ],
    },
    {
      t: 'lab',
      id: 'two-hats',
      title: 'Two promises at once',
      ask: {
        q: 'Phone implements Camera and Player. One call wants a Camera, the other a Player. Can both get the same phone?',
        options: ['Yes', 'No, only the first', 'Only with a cast'],
        miss: ['', 'A class may keep as many promises as it likes.', 'No cast is needed: a Phone is both.'],
        answer: 0,
        why: 'A class extends one class, but implements many interfaces.',
      },
    },
    {
      t: 'worked',
      title: 'One phone, two hats',
      goal: 'Hand the same phone to someone who wants a camera, and to someone who wants a player.',
      lab: 'two-hats',
      rows: [
        { do: 'Make one phone. It has promised both.', now: { p: 'a Phone' } },
        { do: '`shoot(p)`: it is a Camera, so it fits. In there, only `photo` can be called.', now: { c: 'the same Phone' }, out: 'click' },
        { do: '`listen(p)`: it is a Player too. In there, only `play` can be called.', now: { p: 'the same Phone' }, out: 'la la' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Ways to send a message',
          ask: 'An app sends messages by email or by SMS, and next year perhaps in a third way. What does the rest need to know?',
          work: ['It wants only one thing: `send(text)`.', 'How the message travels is not its business.', 'So `Email` and `Sms` each sign that promise.'],
          answer: 'An interface `Sender` with `send(String text)`. The third way will just be one more class.',
        },
        {
          title: 'Two abilities',
          ask: 'A duck can swim and fly, a fish can only swim. How do you write that?',
          work: ['Two promises: `Swims` and `Flies`.', 'The duck signs both, the fish one.', 'With `extends`, the duck could have only one parent.'],
          answer: '`class Duck implements Swims, Flies`, and `class Fish implements Swims`.',
        },
        {
          title: 'Nothing kept',
          ask: 'In the animation, take `none`. When do you hear about it?',
          algo: 'pl-java-if-promise',
          input: { s: 'none' },
          answer: 'Before the program runs. A broken promise doesn’t get past the compiler.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Parts you may want to exchange', 'Pay by card or in cash: the shop only knows `Payment`.'],
        ['for-each', 'It works on every class that implements `Iterable`, yours too.'],
      ],
      avoid: [
        'There is one class, and there will never be another. An interface then only means one more file to open.',
      ],
    },
    { t: 'breakit', id: 'not-public', title: 'Switch it on', say: 'It should print on.' },
    {
      t: 'recap',
      mistakes: [
        ['You forget one of the methods.', 'It does not compile: the promise is not kept.', 'Write it, or make the class abstract.'],
        ['You call `new Camera()`.', 'It does not compile: a promise can’t be built.', 'Build a class that keeps it.'],
      ],
      points: [
        'It says what, not how.',
        'One class above, but as many interfaces as you like.',
        'Methods ask for the interface.',
      ],
    },
    {
      t: 'make',
      id: 'shapes',
      title: 'Two shapes, one loop',
      task: '`Shape` promises `area()`. Write the classes `Square` (one side) and `Rect` (two sides) that implement it. main reads shapes, and prints the sum of the areas.',
      tests: [
        { input: 'square 3 rect 2 5\n', output: '19\n' },
        { input: 'rect 1 7\n', output: '7\n' },
        { input: 'square 2 square 10\n', output: '104\n' },
      ],
      hints: ['Each class keeps its sides, and has a method `public int area()`.', 'A record can implement an interface too, and is short.', '`record Rect(int w, int h) implements Shape { public int area() { return w * h; } }`'],
      slips: [
        { id: 'around', out: ['26\n', '16\n', '48\n'], say: 'This is the way around the shape. The area is side times side.' },
        { id: 'one-kind', out: ['10\n', '7\n', '0\n'], say: 'The squares add nothing. Does their area() work out a number?' },
      ],
    },
    { t: 'check', ids: ['if-pr-new', 'if-pr-may', 'if-pr-public'] },
  ],
}

const defaults: Page = {
  id: 'default',
  title: 'default: a body for all',
  summary: 'How interfaces can grow.',
  blocks: [
    {
      t: 'start',
      title: 'A new rule for the club',
      scene: 'A club decides: from today, every member needs a badge. The old members have none. Must they all leave? No, the club prints badges for them.',
      before: 'A new method in an interface broke every class that implemented it.',
      trouble: 'So nobody dared to add one, even when it was badly needed.',
      idea: 'The new method **brings its own body**. Old classes get it for free, and may still write their own.',
      like: [
        ['clipboard', 'The rules of the club', 'the interface'],
        ['id', 'The badge from the club', 'the body of the `default` method'],
        ['star', 'A member with a better badge', 'a class that overrides it'],
      ],
      terms: [
        ['Default method', 'A method in an interface that has a body.'],
        ['Implement', 'To write the body that the interface asks for.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What does the club want?', 'Something new for all members. Also for those who joined years ago, and never heard of it.'],
        ['What happens if it is simply demanded?', 'All old members break the rules overnight. They would have to leave, or change at once.'],
        ['Can the club help?', 'Yes. It gives a simple badge to everyone who has none.'],
        ['What if a member has a better one?', 'Then they keep their own. The badge of the club is only for those without.'],
        ['How does an interface do that?', 'The new method comes with a body of its own. Classes may use it or replace it: a **default method**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-if-default', caption: 'Now make toggle a default method.' },
    { t: 'syntax', id: 'default', title: 'A little code in the interface' },
    {
      t: 'recipe',
      title: 'How to let an interface grow',
      steps: [
        ['Write the new method with `default`, and a body.', 'Classes that don’t know it still compile.'],
        ['Use only the promised methods in it.', 'The interface has no fields to work with.'],
        ['Override it where a class can do better.', 'A list knows a faster way than “any collection”.'],
        ['Two defaults clash? Write your own, and pick with `Polite.super.hi()`.', 'Java never guesses.'],
      ],
    },
    {
      t: 'lab',
      id: 'who-wins',
      title: 'Class or interface?',
      ask: {
        q: 'Base has hi(). The interface Polite has a default hi(). `class Guest extends Base implements Polite {}`. Whose hi runs?',
        options: ['The one of Base', 'The one of Polite', 'It does not compile'],
        miss: ['', 'A default is only used if no class has one.', 'It would, with two interfaces. Between class and interface there is a rule.'],
        answer: 0,
        why: 'The class always wins. A default is the last resort.',
      },
    },
    {
      t: 'worked',
      title: 'Class against interface',
      goal: 'Guest gets hi from two sides. Which one wins?',
      lab: 'who-wins',
      rows: [
        { do: 'Guest writes no `hi` of its own.' },
        { do: 'Its class above, Base, has one. The interface Polite offers a default as well.' },
        { do: 'A class always wins over a default. So no clash, and no error.', out: 'Base' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A new wish',
          ask: '`Shape` promises `area()`, and 40 classes keep it. Now you want `isLarge()`. What do you write?',
          work: ['As a bare promise, 40 classes stop compiling.', '`isLarge` can be said with `area()` alone.'],
          answer: '`default boolean isLarge() { return area() > 100; }`. The 40 classes stay as they are.',
        },
        {
          title: 'Counting',
          ask: 'Could a default method count how often it was called?',
          work: ['For that it has to remember a number, for each object.', 'An interface has no fields for its objects.'],
          answer: 'No. That needs a class, for example an abstract one.',
        },
        {
          title: 'With a body',
          ask: 'In the animation, make toggle a `default` method. Does Lamp compile?',
          algo: 'pl-java-if-default',
          input: { s: 'default' },
          answer: 'Yes, without one new line in Lamp.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Java itself', '`List.sort`, `removeIf` and `forEach` came in Java 8 as defaults. Old lists still worked.'],
        ['Small helpers', '`Comparator.reversed()` is one: it works for every order you write.'],
      ],
      avoid: [
        'You need to remember something. An interface has no fields for it: take an abstract class.',
      ],
    },
    { t: 'breakit', id: 'two-defaults', title: 'Both say hi', say: 'It should print Namaste.' },
    {
      t: 'recap',
      mistakes: [
        ['You write a body without `default`.', 'It does not compile.', 'Put `default` in front.'],
        ['You write a default for `equals` or `toString`.', 'It does not compile: every class has those from Object.', 'Write them in the class.'],
      ],
      points: [
        'A default brings a body for everyone.',
        'The class wins over the interface.',
        'Two defaults: you have to choose.',
      ],
    },
    { t: 'arrange', id: 'both-hands', title: 'Build on the promise', goal: 'isEmpty can be answered for every Bag, from size() alone. Print true.' },
    {
      t: 'make',
      id: 'price-list',
      title: 'A total for every shop',
      task: '`Shop` promises only `price(item)`. Give it a **default** method `total(items)` that adds up the prices. It then works for both shops. main reads the shop and the items.',
      tests: [
        { input: 'flat a b c\n', output: '30\n' },
        { input: 'length tea milk\n', output: '7\n' },
        { input: 'length sugar\n', output: '5\n' },
      ],
      hints: ['In an interface, a method with a body starts with `default`.', 'It may call `price(…)`, although that has no body here.', '`default int total(List<String> items) { int sum = 0; for (String i : items) sum += price(i); return sum; }`'],
      slips: [
        { id: 'how-many', out: ['3\n', '2\n', '1\n'], say: 'This is the number of items. Add up what price gives for each.' },
        { id: 'only-last', out: ['10\n', '4\n', '5\n'], say: 'Only one price is left at the end. Add each one to the sum.' },
      ],
    },
    { t: 'check', ids: ['if-de-field', 'if-de-static', 'if-de-known'] },
  ],
}

const abstracts: Page = {
  id: 'abstract',
  title: 'A plan with a gap',
  summary: 'abstract classes share half an answer.',
  blocks: [
    {
      t: 'start',
      title: 'The form with one gap',
      scene: 'Every bill of a shop has the same head and the same foot. Only the middle is different. So they print a form with a gap.',
      before: 'Each kind of page wrote head, middle and foot itself.',
      trouble: 'Change the foot, and you change it in ten classes. Forget the head in one, and nobody notices.',
      idea: 'Write the **plan once, with a gap**. Each class below fills only the gap.',
      like: [
        ['form', 'The printed form', '`abstract class Page`'],
        ['pencil', 'The gap', '`abstract void body()`'],
        ['receipt', 'One bill, filled in', '`class Bill extends Page`'],
      ],
      terms: [
        ['Abstract class', 'A class with gaps. You can’t build it, only classes below it.'],
        ['final method', 'A method that nobody below may replace.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-if-story-form', caption: 'Only the gap is ever filled in. Head and foot are nobody’s work any more.' },
    {
      t: 'reason',
      steps: [
        ['What is the same on every bill?', 'The head, the foot, and the order: head, middle, foot.'],
        ['What is different?', 'Only the middle. And that I can’t write beforehand.'],
        ['Where should the common part be?', 'In one place above all bills, so that a change reaches every one of them.'],
        ['And the part I don’t know yet?', 'I leave a gap there, and say its name. Whoever makes a real page must fill it.'],
        ['Can I print the form as it is?', 'No, it isn’t finished. A class with such gaps can’t be built with `new`: it is an **abstract class**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-if-plan', caption: 'Print a Letter. Which steps stay the same?' },
    { t: 'syntax', id: 'abstract', title: 'Partly done' },
    {
      t: 'recipe',
      title: 'How to build a plan with a gap',
      steps: [
        ['Find what is always the same, and write it above.', 'It is written and mended in one place.'],
        ['Make the step that differs `abstract`.', 'The compiler then makes each class below fill it.'],
        ['Write the order into one `final` method.', 'Nobody can leave out a step, or swap two.'],
        ['Below, write only the gap.', 'The rest comes from above.'],
      ],
    },
    {
      t: 'lab',
      id: 'constructor-runs',
      title: 'Has it a constructor?',
      ask: {
        q: 'You can’t write `new Page()`, as Page is abstract. Does its constructor ever run?',
        options: ['Never', 'With each new Bill()', 'Once, at the start of the program'],
        miss: ['The Page part of a Bill has to be built too.', '', 'It runs per object, not per program.'],
        answer: 1,
        why: 'Bill extends Page, so super() runs the constructor of Page first.',
      },
    },
    {
      t: 'worked',
      title: 'Does its constructor run?',
      goal: 'You can’t build a Page. Yet its constructor speaks.',
      lab: 'constructor-runs',
      rows: [
        { do: '`new Page()` would not compile. `new Bill()` does.' },
        { do: 'A Bill has a Page part, and that is built first.', out: 'a new page' },
        { do: 'A second Bill, and a second Page part.', out: 'a new page' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A board game',
          ask: 'Chess and Ludo both run like this: set up, take turns, name the winner. What goes above, what below?',
          work: ['The order of the three is the same: above, once.', 'Setting up, a turn and the winner differ: three gaps.'],
          answer: '`abstract class Game` with a final `play()`, and three abstract methods.',
        },
        {
          title: 'Interface or abstract class?',
          ask: 'Many things can be printed: a photo, a ticket, a map. They share no fields and no order. What do you take?',
          work: ['There is nothing to write once for all.', 'A map may have a parent class already.'],
          answer: 'An interface. An abstract class is for shared parts.',
        },
        {
          title: 'Another gap',
          ask: 'In the animation, print a `Letter`. Which steps are the same as for the bill?',
          algo: 'pl-java-if-plan',
          input: { s: 'Letter' },
          answer: 'All but one: what stands in the middle.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Java’s own lists', '`AbstractList` wants only `get` and `size` from you. All the rest is written already.'],
        ['Reports and games', 'Start, play, end: the order is fixed, and one step differs.'],
      ],
      avoid: [
        'There are no shared fields and no fixed order. Then an interface leaves you more freedom.',
      ],
    },
    { t: 'breakit', id: 'new-abstract', title: 'Print a page', say: 'It should print Total: 90.' },
    {
      t: 'recap',
      mistakes: [
        ['You leave a gap open below.', 'It does not compile: Bill is not abstract, and does not override `body()`.', 'Fill it, or make Bill abstract too.'],
        ['You make everything abstract.', 'It is only an interface then, but takes up the one place above.', 'Write an interface.'],
      ],
      points: [
        'Shared parts above, the gap below.',
        'It can’t be built, but its constructor runs.',
        'Fields or a fixed order: abstract class. Only a promise: interface.',
      ],
    },
    {
      t: 'make',
      id: 'drinks',
      title: 'Tea and coffee',
      task: '`Drink` has the plan: boil, then `add()`, then pour. Write `Tea` and `Coffee`, which only fill the gap: add prints `add tea leaves` or `add coffee`. main reads what to make.',
      tests: [
        { input: 'tea\n', output: 'boil\nadd tea leaves\npour\n' },
        { input: 'coffee\n', output: 'boil\nadd coffee\npour\n' },
        { input: 'coffee tea\n', output: 'boil\nadd coffee\npour\nboil\nadd tea leaves\npour\n' },
      ],
      hints: ['Both classes extend Drink and have one method.', 'It is `void add()`, with @Override above it.', '`class Tea extends Drink { @Override void add() { System.out.println("add tea leaves"); } }`'],
      slips: [
        { id: 'whole-plan', out: ['add tea leaves\n', 'add coffee\n', 'add coffee\nadd tea leaves\n'], say: 'boil and pour are gone: make() has been replaced. Fill only the gap, add().' },
        { id: 'mixed-up', out: ['boil\nadd coffee\npour\n', 'boil\nadd tea leaves\npour\n', 'boil\nadd tea leaves\npour\nboil\nadd coffee\npour\n'], say: 'The plan is right, but tea and coffee are the wrong way round.' },
      ],
    },
    { t: 'check', ids: ['if-ab-which', 'if-ab-gap', 'if-ab-final'] },
    {
      t: 'deeper',
      title: 'Interface or abstract class?',
      blocks: [
        {
          t: 'md',
          md: `Take an **interface** by default. A class can implement many of them, even a record or an enum.

Take an **abstract class** if the classes below share fields, not only methods. An interface can't have fields of an object.

The Java library often has both: \`List\` is the interface, \`AbstractList\` does most of the work, and you write only get and size.

A fixed plan with gaps is known as the *template method* pattern.

Read more: Bloch, *Effective Java*, Items 20 and 21. Gamma and others, *Design Patterns*.`,
        },
      ],
    },
  ],
}

const functional: Page = {
  id: 'functional',
  title: 'One method: a function',
  summary: 'What a lambda really is.',
  blocks: [
    {
      t: 'start',
      title: 'Tell me the rule',
      scene: 'You bring trousers to the tailor. You don’t show a finished pair. You say the rule: two fingers shorter. The tailor uses it on every pair.',
      before: 'To hand over a piece of code, you wrote a whole class around it.',
      trouble: 'Five lines of frame for one line of rule.',
      idea: 'An interface with **one method** needs only its body. A lambda is that body, written on the spot.',
      like: [
        ['note', 'The rule, on a slip of paper', 'the lambda `x -> x % 2 == 0`'],
        ['scissors', 'The tailor', 'the method that takes a `Rule`'],
        ['repeat', 'Pair after pair', 'each call of `ok(x)`'],
      ],
      terms: [
        ['Functional interface', 'An interface with exactly one abstract method.'],
        ['Lambda', 'Parameters, an arrow, and the body.'],
        ['Method reference', '`String::length`: a method that exists already, handed over by name.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-if-story-tailor', caption: 'Change the slip, not the trousers. The way of working stays the same.' },
    {
      t: 'reason',
      steps: [
        ['What does the tailor need from me?', 'Not a finished pair. Only the rule, because the tailor will use it many times.'],
        ['Which part of the work is mine?', 'What to do with one pair. Going through the heap is the tailor’s part.'],
        ['How do I hand over “what to do”?', 'Java hands over objects. So I need an object that can do just this one thing.'],
        ['Why is a whole class too much?', 'It has a name, braces and a method head. Only one line in it is mine. All the rest can be guessed.'],
        ['When can it be guessed?', 'When the interface has just one method. Then I write only its input and its body: a **lambda**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-if-row', caption: 'Is there an x for which both give the same? Try a few.' },
    { t: 'syntax', id: 'lambda', title: 'A lambda fills in one method' },
    {
      t: 'recipe',
      title: 'How to hand over a rule',
      steps: [
        ['Look for a ready-made type: `Predicate`, `Function`, `Supplier`.', 'One from Java fits everywhere in Java.'],
        ['Write the parameters, an arrow and the result.', 'The types are known from the interface.'],
        ['Call it by the method’s name: `even.ok(4)`.', 'The lambda has no name of its own.'],
        ['More than three lines? Make it a method.', 'Then it has a name, and you can test it.'],
      ],
    },
    {
      t: 'lab',
      id: 'own-type',
      title: 'Your own function type',
      ask: {
        q: 'Rule has one method, `boolean ok(int x)`. `Rule even = x -> x % 2 == 0;` What does `even.ok(7)` give?',
        options: ['true', 'false', 'It does not compile'],
        miss: ['7 % 2 is 1, not 0.', '', 'Any interface with exactly one abstract method will do.'],
        answer: 1,
        why: 'The lambda becomes the body of ok. 7 is odd.',
      },
    },
    {
      t: 'worked',
      title: 'A rule at work',
      goal: 'Write the rule once, and ask it twice.',
      lab: 'own-type',
      rows: [
        { do: 'even leads to an object whose `ok` is the lambda. Nothing has run yet.' },
        { do: '`ok(7)`: x is 7, and 7 % 2 is 1.', now: { x: '7' }, out: 'false' },
        { do: '`ok(8)`: x is 8, and 8 % 2 is 0.', now: { x: '8' }, out: 'true' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Out with the short ones',
          ask: 'You have words, and want all with fewer than three letters gone. What is the rule for one word?',
          work: ['One word comes in, a yes or no comes out.', 'Yes means: remove it.'],
          answer: '`words.removeIf(w -> w.length() < 3)`.',
        },
        {
          title: 'When does it run?',
          ask: '`Runnable r = () -> System.out.println("hi");` What is printed by this line?',
          work: ['The line only writes the slip of paper.', 'Nobody has called `r.run()`.'],
          answer: 'Nothing. It prints at each `r.run()`.',
        },
        {
          title: 'A round number',
          ask: 'In the animation, set x to 0. Does it matter which rule comes first?',
          algo: 'pl-java-if-row',
          input: { x: '0' },
          answer: 'Yes: 3 one way, and 6 the other. The order counts, even for 0.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Lists', '`removeIf`, `sort` and `forEach` all take a rule.'],
        ['Later', 'What a button does, or a thread: `new Thread(() -> …)`.'],
      ],
      avoid: [
        'It needs two methods, or has to remember something. Then write a class.',
      ],
    },
    { t: 'breakit', id: 'captured', title: 'Remember the numbers', say: 'It should print 0, 1 and 2.' },
    {
      t: 'recap',
      mistakes: [
        ['You write `even(4)`.', 'It does not compile: even is an object, not a method.', '`even.ok(4)`.'],
        ['You write `s::length` for “the length of each”.', 'It asks this one s only.', '`String::length`.'],
      ],
      points: [
        'One abstract method: a lambda fits.',
        'It runs when it is called, not when it is written.',
        'It can read local variables that never change.',
      ],
    },
    { t: 'arrange', id: 'negate', title: 'Rules as objects', goal: 'Keep the words that are not short: [apple, mango].' },
    {
      t: 'make',
      id: 'rules',
      title: 'Join two rules',
      task: '`Rule` has the method `ok(x)`. Give it a default method `and(other)`: it returns a **new Rule** that is ok only if both are. main joins *above a* and *below b*, and prints the numbers that pass.',
      tests: [
        { input: '3 8 1 4 9 7\n', output: '4\n7\n' },
        { input: '0 5 5 0 2\n', output: '2\n' },
        { input: '1 9 2 3 10\n', output: '2\n3\n' },
      ],
      hints: ['and gives back a Rule, and a Rule can be a lambda.', 'Inside, `ok(x)` is this rule and `other.ok(x)` the other one.', '`default Rule and(Rule other) { return x -> ok(x) && other.ok(x); }`'],
      slips: [
        { id: 'either', out: ['1\n4\n9\n7\n', '5\n0\n2\n', '2\n3\n10\n'], say: 'One rule is enough here to pass. Both have to say yes.' },
        { id: 'only-other', out: ['1\n4\n7\n', '0\n2\n', '2\n3\n'], say: 'Only the second rule is asked. Numbers that are too small get through.' },
      ],
    },
    { t: 'check', ids: ['if-fu-match', 'if-fu-ref', 'if-fu-final'] },
    {
      t: 'deeper',
      title: 'The ones you get for free',
      blocks: [
        {
          t: 'md',
          md: `Before you write your own, look into \`java.util.function\`. Six are enough for most cases: \`Function<T,R>\`, \`Predicate<T>\`, \`Consumer<T>\`, \`Supplier<T>\`, \`UnaryOperator<T>\` and \`BinaryOperator<T>\`. For ints there are versions without boxes, such as \`IntPredicate\`.

Above your own, write \`@FunctionalInterface\`. If someone adds a second abstract method, the compiler complains here, not at a hundred lambdas.

Read more: Bloch, *Effective Java*, Items 42 to 44. The [java.util.function API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/package-summary.html).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [promises, defaults, abstracts, functional]
