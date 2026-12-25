import type { Page } from '@/learn/types'

/* Inheritance in Java: the shared words. The Java is in in/java.ts. */

const extending: Page = {
  id: 'extends',
  title: 'One class builds on another',
  summary: 'extends and super.',
  blocks: [
    {
      t: 'start',
      title: 'Like that house, with a garage',
      scene: 'An architect has a plan for a house. The next family wants the same one, with a garage. Nobody draws the kitchen again.',
      before: 'Without it, you copy the first class, and add to the copy.',
      trouble: 'Find a mistake in the kitchen, and you have to mend it in every copy.',
      idea: 'Write **only what is new**. All the rest comes from the class above.',
      like: [
        ['house', 'The first plan', '`class Animal`'],
        ['plus', '“Like that, with a garage”', '`class Dog extends Animal`'],
        ['ordered', 'The house is built first, then the garage', '`super(name)` in the first line'],
      ],
      terms: [
        ['Base class', 'The class above, that others build on.'],
        ['Subclass', 'The class below, that adds something.'],
        ['super', 'The way up: to the constructor or a method of the base class.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-in-story-plans', caption: 'Take one family. Then copying doesn’t hurt yet, and that is why people do it.' },
    {
      t: 'reason',
      steps: [
        ['What does the second family want?', 'Everything the first has, and one thing more. The kitchen should be the same.'],
        ['Why not just copy the plan?', 'It is quick today. But from now on there are two kitchens to look after, and later twenty.'],
        ['What do I really have to write down?', 'Only the difference: like that plan, with a garage.'],
        ['When may I say “like that”?', 'When the new thing really is one of those. A house with a garage is a house. A garage alone is not.'],
        ['How does Java say it?', '`class Dog extends Animal`: all that an Animal has, and what I add. This is **inheritance**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-in-build', caption: 'How many objects does one new Dog make?' },
    { t: 'syntax', id: 'extends', title: 'A Dog is an Animal' },
    {
      t: 'recipe',
      title: 'How to build on a class',
      steps: [
        ['Say the sentence: “a dog is an animal”.', 'If it sounds wrong, use a field instead.'],
        ['Write `extends`, and add only the new fields and methods.', 'The others are there already.'],
        ['In the constructor, call `super(…)` first.', 'The lower part must stand before the upper one.'],
        ['Use it wherever the base class is wanted.', 'A Dog can do all that an Animal can.'],
      ],
    },
    {
      t: 'lab',
      id: 'order',
      title: 'Three classes deep',
      ask: {
        q: 'Puppy extends Dog extends Animal. Each constructor prints its name. What does new Puppy() print?',
        options: ['Puppy Dog Animal', 'Animal Dog Puppy', 'Puppy'],
        miss: ['Each constructor first calls the one above it.', '', 'The parts from above have to be built too, even if you write no super().'],
        answer: 1,
        why: 'Without a call of your own, Java puts super() in the first line.',
      },
    },
    {
      t: 'worked',
      title: 'Three floors',
      goal: 'Build a Puppy, and see which constructor speaks first.',
      lab: 'order',
      rows: [
        { do: '`new Puppy()` starts at Puppy. Its hidden first line goes up to Dog.' },
        { do: 'Dog goes up first as well, to Animal.' },
        { do: 'Animal is at the bottom of the building, so it runs first.', out: 'Animal' },
        { do: 'Then Dog.', out: 'Dog' },
        { do: 'Then Puppy itself.', out: 'Puppy' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A car and its engine',
          ask: 'A car needs what an engine can do. Should `Car` extend `Engine`?',
          work: ['Say the sentence: a car is an engine. That is wrong.', 'A car **has** an engine.'],
          answer: 'No. Give `Car` a field of type `Engine`.',
        },
        {
          title: 'Who can do what?',
          ask: '`Animal a = new Dog("Rex", 3);` May you call a method that only Dog has?',
          work: ['The object is a Dog, and could do it.', 'But the variable says only: some Animal.', 'The compiler goes by the variable.'],
          answer: 'No, it does not compile. Declare it as a `Dog` if you need that.',
        },
        {
          title: 'No tricks yet',
          ask: 'In the animation, make a dog with 0 tricks. Which part is built first?',
          algo: 'pl-java-in-build',
          input: { s: 'Bo', k: '0' },
          answer: 'The Animal part with the name. Only then come the tricks.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Kinds of errors', '`NumberFormatException` extends `IllegalArgumentException`. Catch the upper one, and you have both.'],
        ['A map with an order', '`LinkedHashMap` extends `HashMap`, and adds the links.'],
      ],
      avoid: [
        'You only want some of its code. Then keep it in a field.',
        'Java’s own Stack extends Vector, and so lets you reach into the middle of the pile.',
      ],
    },
    { t: 'breakit', id: 'no-super', title: 'A dog with a name', say: 'It should print Rex.' },
    {
      t: 'recap',
      mistakes: [
        ['You read a private field of the base class.', 'It does not compile: private means that class only.', 'Ask through its method, such as `name()`.'],
        ['You write `extends A, B`.', 'It does not compile: only one class above.', 'Use interfaces for the rest.'],
      ],
      points: [
        '“Is a” must be true.',
        'Only the new things are written.',
        'The base part is built first.',
      ],
    },
    { t: 'arrange', id: 'bonus', title: 'Pay with a bonus', goal: 'A Manager gets the pay of an Employee plus 500. Print 1500.' },
    {
      t: 'make',
      id: 'savings',
      title: 'A savings account',
      task: '`Account` is ready. Finish `Savings`, which extends it: it also knows a `percent`, and `year()` adds that much **of the current balance** (whole numbers). main reads the start, the percent and the years.',
      tests: [
        { input: '1000 10 2\n', output: '1210\n' },
        { input: '200 5 1\n', output: '210\n' },
        { input: '100 50 3\n', output: '337\n' },
      ],
      hints: ['The balance is private in Account. Use its methods.', 'The constructor first calls `super(start)`, then keeps the percent.', '`void year() { add(balance() * percent / 100); }`'],
      slips: [
        { id: 'simple', out: ['1200\n', '210\n', '250\n'], say: 'Each year adds the same amount. Interest is worked out from the balance now, not from the start.' },
        { id: 'only-interest', out: ['10\n', '10\n', '12\n'], say: 'Only the interest is left. It should be added to what is there.' },
      ],
    },
    { t: 'check', ids: ['in-ex-is', 'in-ex-private', 'in-ex-one'] },
    {
      t: 'deeper',
      title: 'Is a, or has a?',
      blocks: [
        {
          t: 'md',
          md: `Extend only if you can say *every B is an A*, in every situation. A Car is a Vehicle. But a Car is no Engine: it **has** one, so the engine is a field.

If in doubt, take the field. You can swap it, and you show only the methods you want. *Favor composition over inheritance* is one of the best known rules in Java.

Mark a class \`final\` if nobody should extend it. String is final.

Read more: Bloch, *Effective Java*, Items 18 and 19. Horstmann, *Core Java*, Volume I, the chapter on inheritance.`,
        },
      ],
    },
  ],
}

const dispatch: Page = {
  id: 'dispatch',
  title: 'Who answers the call?',
  summary: 'Dynamic dispatch, step by step.',
  blocks: [
    {
      t: 'start',
      title: 'Please sign here',
      scene: 'A courier asks everybody the same: “Please sign here.” Each person signs in their own way. The courier doesn’t need to know how.',
      before: 'Without it, one method asks: is it a dog? a cat? a cow? And then does the right thing.',
      trouble: 'For each new animal you have to find all these questions, and add a line.',
      idea: 'You only say **what** should be done. The **object** knows how, and it answers, not the variable.',
      like: [
        ['loud', '“Please sign here”', 'the call `a.speak()`'],
        ['pencil', 'Each one’s own signature', 'the overridden method'],
        ['people', 'Whoever opens the door', 'the object, known only at run time'],
      ],
      terms: [
        ['Override', 'The subclass replaces a method of the class above.'],
        ['Dispatch', 'Finding the method to run: start at the object’s own class, then go up.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-in-story-courier', caption: 'Put the same person at two doors. The courier’s sentence never changes.' },
    {
      t: 'reason',
      steps: [
        ['What does the courier want?', 'A signature. How it looks is not the courier’s business.'],
        ['What would a list of rules cost?', 'For each new neighbour, one more line: if it is Gran, then a cross. And such a list in every place that asks.'],
        ['Who knows best how Gran signs?', 'Gran. So the knowledge belongs to her, not to the courier.'],
        ['What must all of them share, then?', 'The request. Everyone understands “please sign here”, and answers in their own way.'],
        ['When is it decided who answers?', 'When the door opens. In Java, the object that is really there answers the call: **dynamic dispatch**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-in-climb', caption: 'Which object makes speak climb the furthest?' },
    { t: 'syntax', id: 'override', title: 'The same method, another answer' },
    {
      t: 'recipe',
      title: 'How to let objects answer',
      steps: [
        ['Declare the method in the base class.', 'Only then can you call it on any of them.'],
        ['Override it below, with `@Override` above it.', 'The compiler then checks name and parameters.'],
        ['Need the old one as well? `super.speak()`.', 'It runs the version of the class above.'],
        ['Call it on the base type, in one loop.', 'New kinds fit in without a change to the loop.'],
      ],
    },
    {
      t: 'lab',
      id: 'inside',
      title: 'A call from inside the base',
      ask: {
        q: 'Animal has `hello()`, which calls `speak()`. Dog overrides only speak. What does `new Dog().hello()` print?',
        options: ['Hello, …', 'Hello, Woof', 'Woof'],
        miss: ['Even from inside Animal, the object is asked. And it is a Dog.', '', 'hello still runs, and prints its part.'],
        answer: 1,
        why: 'hello comes from Animal. But speak() means this.speak(), and this is a Dog.',
      },
    },
    {
      t: 'worked',
      title: 'Even from inside',
      goal: 'hello is written in Animal, and calls speak. Whose speak will it be?',
      lab: 'inside',
      rows: [
        { do: 'The object is a Dog.', now: { object: 'a Dog' } },
        { do: '`hello()`: Dog has none, so go up. Animal’s hello runs.', now: { object: 'a Dog' } },
        { do: 'It calls `speak()`. The search starts at the object again, not at Animal.', now: { object: 'a Dog' } },
        { do: 'Dog has a speak of its own, and that one answers.', now: { object: 'a Dog' }, out: 'Hello, Woof' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The area of shapes',
          ask: 'A list holds circles and squares. You want the sum of all areas. Who works out each area?',
          work: ['The loop only says `s.area()`.', 'A circle multiplies by pi, a square multiplies its sides.', 'Tomorrow a triangle comes, and the loop stays as it is.'],
          answer: 'Each shape itself. The loop only adds up.',
        },
        {
          title: 'Nothing of its own',
          ask: '`Puppy` extends `Dog`, and doesn’t write `speak`. What does a puppy say?',
          work: ['The search starts at Puppy: nothing there.', 'One up, at Dog: there is a `speak`.'],
          answer: 'What a Dog says. The search goes up until it finds one.',
        },
        {
          title: 'Another method',
          ask: 'In the animation, call `eat` on a Dog. How far does the call climb?',
          algo: 'pl-java-in-climb',
          input: { s: 'Dog', m: 'eat' },
          answer: 'One step, to Animal. Dog has no `eat` of its own.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['println', 'It calls `toString()` on anything you give it, and your class answers.'],
        ['Shapes, payments, animals', 'One loop asks each for its area, price or sound.'],
      ],
      avoid: [
        'In a constructor: the subclass answers before its own fields are set.',
      ],
    },
    { t: 'breakit', id: 'typo', title: 'What does the dog say?', say: 'It should print Woof.' },
    {
      t: 'recap',
      mistakes: [
        ['You write the sound into an if with `instanceof`.', 'Each new animal means another if, and one is forgotten.', 'Give each class its own `speak`.'],
        ['You try to override a static or private method.', 'Your version is never asked.', 'Only normal methods ask the object.'],
      ],
      points: [
        'The variable’s type says what you may call.',
        'The object’s class says what runs.',
        'Search from the object’s class upwards.',
      ],
    },
    {
      t: 'make',
      id: 'tickets',
      title: 'Three kinds of tickets',
      task: 'A `Ticket` costs its full price. Write two classes that extend it: `Child` pays **half**, `Senior` pays **30 less**. main reads kinds and prices, and prints the sum.',
      tests: [
        { input: 'full 100 child 100 senior 200\n', output: '320\n' },
        { input: 'child 40 child 60\n', output: '50\n' },
        { input: 'senior 80\n', output: '50\n' },
      ],
      hints: ['Both only have to override `price()`.', '`super.price()` is the full price.', '`@Override int price() { return super.price() / 2; }`'],
      slips: [
        { id: 'full-price', out: ['400\n', '100\n', '80\n'], say: 'Everyone pays the full price. Is your method really called price(), with no parameters?' },
        { id: 'percent', out: ['290\n', '50\n', '56\n'], say: 'A senior pays 30 less, not 30 percent less.' },
      ],
    },
    { t: 'check', ids: ['in-di-may', 'in-di-super', 'in-di-final'] },
    {
      t: 'deeper',
      title: 'How the JVM does it fast',
      blocks: [
        {
          t: 'md',
          md: `Nobody really climbs at each call. Each class has a **table of methods**, and a class that does not override one has the entry of its base in that place. So a call is: go to the class of the object, take entry number 5, jump. In bytecode this is \`invokevirtual\`.

And the JIT compiler often sees that only one class ever turns up at a call. Then it copies the method right into the caller.

Never call a method that can be overridden from a constructor: it would run before the fields of the class below are set.

Read more: the [JVM Specification, invokevirtual](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokevirtual). Bloch, *Effective Java*, Item 19.`,
        },
      ],
    },
  ],
}

const lookalike: Page = {
  id: 'overload',
  title: 'It only looks overridden',
  summary: 'Overloads and fields go by type.',
  blocks: [
    {
      t: 'start',
      title: 'Two people called Ravi',
      scene: 'Two people called Ravi work in one office. The post room reads the address on the envelope and picks one. It never opens the letter.',
      before: 'Without overloads, one job needs many names: `printInt`, `printText`, `printChar`.',
      trouble: 'With them, two methods share a name. Then it is easy to write a second one, and believe you replaced the first.',
      idea: '**Overloads** are chosen by the compiler, from the types it can read. **Overrides** are chosen while it runs, by the object.',
      like: [
        ['mail', 'The address on the envelope', 'the declared type of the argument'],
        ['people', 'The two Ravis', 'two overloads of `show`'],
        ['parcel', 'What is really inside', 'the object. Nobody looks.'],
      ],
      terms: [
        ['Overload', 'The same name, with other parameters: one more method.'],
        ['Override', 'The same name and the same parameters: a replacement.'],
        ['Declared type', 'The type written in front of the variable.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['Who picks the right Ravi?', 'The post room, long before the letter is opened. It has only the envelope to go by.'],
        ['What is the envelope in Java?', 'The type written in front of the variable. The compiler sees that, and nothing else.'],
        ['And what is inside?', 'The object. What it really is shows only while the program runs, and by then the choice is made.'],
        ['So are there two choices?', 'Yes. Which method, by name and parameter types: the compiler. Whose version of that method: the object.'],
        ['Where does it go wrong?', 'I write the same name with another parameter, and think I replaced it. I added an **overload**, not an **override**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-in-overload', caption: 'Now give Point an equals(Object).' },
    { t: 'syntax', id: 'both', title: 'Overload or override?' },
    {
      t: 'recipe',
      title: 'How to tell which one runs',
      steps: [
        ['Look at the types as they are written.', 'The compiler knows nothing else.'],
        ['Pick the overload whose parameters fit best.', 'That choice is fixed before the program starts.'],
        ['Now look at the object.', 'If its class overrides that very method, its version runs.'],
        ['Write `@Override` whenever you mean to replace.', 'If it is only an overload, the compiler says so.'],
      ],
    },
    {
      t: 'lab',
      id: 'declared',
      title: 'Which show?',
      ask: {
        q: 'There are show(Object) and show(String). `Object o = "hi"; show(o);` Which one runs?',
        options: ['show(String)', 'show(Object)', 'Both'],
        miss: ['The text is a String, but the compiler goes by the declared type.', '', 'A call always runs exactly one.'],
        answer: 1,
        why: 'Overloads are chosen while compiling. All that is known then is: o is an Object.',
      },
    },
    {
      t: 'worked',
      title: 'One text, two envelopes',
      goal: 'Hand the same text over, once as an Object and once as a String.',
      lab: 'declared',
      rows: [
        { do: 'o leads to the text hi. But it is written down as an Object.', now: { o: 'hi' } },
        { do: '`show(o)`: the compiler reads Object, and picks that one.', now: { o: 'hi' }, out: 'Object' },
        { do: '`show("hi")`: a text in quotes is a String, so the other one fits better.', out: 'String' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A char or an int?',
          ask: "`print(int x)` and `print(char c)` both exist. Which one does `print('a')` call?",
          work: ['The envelope says: a char.', 'There is one that takes exactly a char.'],
          answer: 'The one for char. With only the int version, it would print 97.',
        },
        {
          title: 'A letter too many',
          ask: 'A class writes `public String tostring()`. What does `println(obj)` show?',
          work: ['`println` calls `toString`, with a capital S.', '`tostring` is another name, so one more method.'],
          answer: 'Something like `Cup@1b6d3586`. With `@Override`, the compiler would have told you.',
        },
        {
          title: 'The right parameter',
          ask: 'In the animation, give Point an `equals(Object)`. Does `contains` find it now?',
          algo: 'pl-java-in-overload',
          input: { s: 'Object' },
          answer: 'Yes. Now it replaces the old one, and the list calls it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['println', 'It has ten versions: for int, char, String, Object and more.'],
        ['`@Override`', 'On every method that you replace. It costs one word.'],
      ],
      avoid: [
        'Overloads that do different things. Give them different names.',
      ],
    },
    { t: 'breakit', id: 'field', title: 'The sound of the dog', say: 'It should print Woof.' },
    {
      t: 'recap',
      mistakes: [
        ['You call `sb.append(c)`, and c is an int with a letter’s code.', 'The number is added, not the letter.', '`append((char) c)`: the type picks the method.'],
        ['You give a subclass a field with the same name.', 'Now there are two, and the variable’s type decides.', 'Never repeat a field. Use a method.'],
      ],
      points: [
        'Overload: the compiler picks, by the written types.',
        'Override: the object picks, while it runs.',
        '`equals` takes an Object.',
      ],
    },
    {
      t: 'make',
      id: 'different',
      title: 'Different points',
      task: 'main puts each point into a list, unless the list **already contains** it. Finish `equals` so that points with the same x and y count as one. It prints how many are left.',
      tests: [
        { input: '1 2 1 2 2 1\n', output: '2\n' },
        { input: '0 0 0 1 0 2 0 1\n', output: '3\n' },
        { input: '5 5\n', output: '1\n' },
      ],
      hints: ['contains calls `equals(Object)`. Your method needs exactly that parameter.', 'First ask what it is: `o instanceof Point p`.', '`@Override public boolean equals(Object o) { return o instanceof Point p && x == p.x && y == p.y; }`'],
      slips: [
        { id: 'own-equals', out: ['3\n', '4\n', '1\n'], say: 'The list never calls your method. equals(Point) is another method than equals(Object).' },
        { id: 'x-only', out: ['2\n', '1\n', '1\n'], say: 'Points with the same x count as one. Compare y as well.' },
      ],
    },
    { t: 'check', ids: ['in-ov-which', 'in-ov-annotation', 'in-ov-static'] },
  ],
}

const downwards: Page = {
  id: 'instanceof',
  title: 'What are you, really?',
  summary: 'instanceof, and casts.',
  blocks: [
    {
      t: 'start',
      title: 'Glass, or not?',
      scene: 'At a parcel desk, everything arrives in the same brown boxes. Before they stack one, they ask: is there glass inside?',
      before: 'You asked for the type, then said it again in a cast, then once more for the variable.',
      trouble: 'Three times the same name. If one is wrong, the program stops while it runs.',
      idea: 'Ask, and **get the thing by its real type** in the same breath: `if (a instanceof Dog d)`.',
      like: [
        ['box', 'A brown box', 'a variable of type `Object` or `Animal`'],
        ['question', 'Is there glass inside?', '`instanceof Glass`'],
        ['hand', 'Take it out, with care', 'the new variable `d`'],
      ],
      terms: [
        ['Cast', '“I know better”: `(Dog) a`. It changes nothing, and fails if it is wrong.'],
        ['Pattern', 'A test that names the thing when it fits: `Dog d`.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['What do I know about a brown box?', 'That it is a box. I may carry it and stack it. Whether it breaks, the box doesn’t say.'],
        ['When do I need to know more?', 'When I want to do something that only some of them can take. Before that, I have to ask.'],
        ['What if I just claim it is glass?', 'If I am wrong, everything stops, in the middle of work. A claim is not a question.'],
        ['What do I do after a yes?', 'I use it as what it is. So the answer should hand me the thing with its real type.'],
        ['Can that be one step?', 'Yes: `if (a instanceof Dog d)`. It asks, and if it is true, d is that Dog. This is a **pattern**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-in-down', caption: 'Is a Puppy a Dog? Is a Dog a Puppy?' },
    { t: 'syntax', id: 'pattern', title: 'Ask and name in one go' },
    {
      t: 'recipe',
      title: 'How to find out what it is',
      steps: [
        ['Ask first if you need to know at all.', 'Often a method of the object does it better.'],
        ['Write `if (a instanceof Dog d)`.', 'Inside the if, d is there, and it is a Dog.'],
        ['Add conditions with `&&`.', 'd is known right after the test.'],
        ['Have an answer for “none of them”.', 'Tomorrow, another kind may come.'],
      ],
    },
    {
      t: 'lab',
      id: 'null-check',
      title: 'And null?',
      ask: {
        q: 'What does `null instanceof String` say?',
        options: ['true', 'false', 'It throws an exception'],
        miss: ['Behind null there is no object, so there is no String either.', '', 'instanceof is safe: it only asks.'],
        answer: 1,
        why: 'So after a yes, the variable is never null. No extra check is needed.',
      },
    },
    {
      t: 'worked',
      title: 'Another row of animals',
      goal: 'Ask each of three animals if it is a Dog.',
      algo: 'pl-java-in-down',
      input: { s: 'Cat Puppy Cat' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Better not to ask',
          ask: 'A loop asks each animal: Dog? then bark. Cat? then miaow. Is there a better way?',
          work: ['Every animal makes a sound: that is one request.', 'Each knows its own.', 'A new animal would need another `if` here.'],
          answer: 'Yes: a method `speak()` that each class overrides. Then nobody asks.',
        },
        {
          title: 'A number or a text',
          ask: '`Object x = 7;` What does `x instanceof Integer n && n > 5` give?',
          work: ['7 was put into an Integer box, so the first part is true.', 'n is 7 now, and 7 > 5 is true.'],
          answer: 'true. With a text in x, the second part is never looked at.',
        },
        {
          title: 'Puppies only',
          ask: 'In the animation, take `Puppy Dog`. For how many is “is it a Dog?” true?',
          algo: 'pl-java-in-down',
          input: { s: 'Puppy Dog' },
          answer: 'For both. A Puppy is a Dog as well.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['In `equals`', 'It is handed any Object, and has to ask first.'],
        ['Data from outside', 'A JSON value is a text, a number or a list. You find out by asking.'],
      ],
      avoid: [
        'Each kind should do its own thing. Then override a method, and ask nobody.',
      ],
    },
    { t: 'breakit', id: 'cast', title: 'Only dogs fetch', say: 'There is a cat in the list. It should print Rex fetches, and nothing else.' },
    {
      t: 'recap',
      mistakes: [
        ['You check for null first, then ask `instanceof`.', 'Not wrong, but not needed: null is never an instance.', 'Just ask.'],
        ['You ask for Animal before Dog.', 'Every dog stops at the first question.', 'The special kind first.'],
      ],
      points: [
        'Ask and name in one step.',
        'null is never an instance of anything.',
        'A cast claims, instanceof asks.',
      ],
    },
    { t: 'arrange', id: 'long-words', title: 'Long words only', goal: 'Print the texts with more than 3 letters: milk.' },
    {
      t: 'make',
      id: 'mixed',
      title: 'A mixed bag',
      task: 'The list holds numbers (`Integer`) and words (`String`). Print two numbers: the **sum of the numbers**, and the **number of letters** in all words together.',
      tests: [
        { input: '3 tea 4 milk\n', output: '7 7\n' },
        { input: '10 -4\n', output: '6 0\n' },
        { input: 'a bb ccc\n', output: '0 6\n' },
      ],
      hints: ['Ask each item what it is.', '`if (x instanceof Integer n)` gives you n as a number.', '`if (x instanceof Integer n) sum += n; else if (x instanceof String s) letters += s.length();`'],
      slips: [
        { id: 'counted', out: ['2 2\n', '2 0\n', '0 3\n'], say: 'This counts the items. Add the value of a number, and the length of a word.' },
        { id: 'as-text', out: ['0 9\n', '0 4\n', '0 6\n'], say: 'The numbers are treated as text, too. Ask for Integer first.' },
      ],
    },
    { t: 'check', ids: ['in-in-up', 'in-in-cast', 'in-in-better'] },
  ],
}

export const pages: Page[] = [extending, dispatch, lookalike, downwards]
