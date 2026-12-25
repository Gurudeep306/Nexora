import type { Page } from '@/learn/types'

/* Classes and objects: the shared words. The C++ is in in/cpp.ts. */

const object: Page = {
  id: 'object',
  title: 'Data with functions',
  summary: 'A class is a plan, an object is one of it.',
  blocks: [
    {
      t: 'start',
      title: 'Why data and functions belong together',
      scene: 'Two people count visitors at two doors. Each has a clicker in the hand. A click changes only the number on that one clicker.',
      before: 'Without classes, the numbers are loose variables, and any function anywhere may change them.',
      trouble: 'With ten counters and five functions, you can no longer see which function belongs to which number.',
      idea: 'Put the data and the functions that work on it into **one thing**. Then make as many of it as you need.',
      like: [
        ['pencil', 'The drawing of a clicker', 'the **class**'],
        ['hand', 'The clicker in your hand', 'an **object**'],
        ['number', 'The number on it', 'a **member variable**'],
        ['plus', 'Press it once', 'a **member function**'],
      ],
      but: 'A drawing is not needed once the clicker is made. The class stays: its functions are shared by all objects.',
      terms: [
        ['Class', 'The plan: which data an object has and what it can do.'],
        ['Object', 'One thing made from the plan, with data of its own.'],
        ['Member', 'A variable or a function that belongs to a class.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-cla-story-clickers', caption: 'The same press on either clicker. Only the one in that hand changes.' },
    {
      t: 'reason',
      steps: [
        ['What does each person at the door need?', 'A number of their own. If they shared one, nobody could say how many came through which door.'],
        ['What can they do with it?', 'Press once, and read it. Nothing else makes sense for a clicker.'],
        ['Do two clickers need two different sets of rules?', 'No. Pressing works the same on both. Only the numbers are separate.'],
        ['So what do I write once, and what do I make many times?', 'I write once what a clicker has and can do. Then I make as many clickers as there are doors.'],
        ['How does a press know which number to change?', 'It belongs to the clicker in my hand. In code, that is the thing before the dot.'],
        ['What are the two called?', 'The drawing is a **class**, each clicker made from it is an **object**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-cla-this', caption: '`this` is the hidden extra argument of every member function.' },
    { t: 'syntax', id: 'class', title: 'The plan, and a thing made from it' },
    {
      t: 'recipe',
      title: 'How to write a class, and why each step is there',
      steps: [
        ['Name the thing: `struct Counter { … };`.', 'Now it is a type, like int or string.'],
        ['Write its data inside, with starting values.', 'Every object gets its own copy of these.'],
        ['Write its functions inside too.', 'They use the data by name, with no argument for it.'],
        ['Make an object: `Counter a;`.', 'Only now is there a number in memory.'],
        ['Call it with a dot: `a.click();`.', 'The object before the dot is the one that changes.'],
      ],
    },
    {
      t: 'lab',
      id: 'clicks',
      title: 'Two counters',
      ask: {
        q: 'a is clicked twice and b once. What is printed?',
        options: ['3 3', '2 1', '3 0'],
        miss: ['That needs one n shared by both. Each object has its own.', '', 'b was clicked once as well.'],
        answer: 1,
        why: 'Each object has its own n. A click changes only the object before the dot.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Click one counter twice, and the other once.',
      lab: 'clicks',
      rows: [
        { do: 'Two objects are made. Each has its own n.', now: { a: 'n is 0', b: 'n is 0' } },
        { do: 'a.click() adds one to the n of a.', now: { a: 'n is 1', b: 'n is 0' } },
        { do: 'Once more.', now: { a: 'n is 2', b: 'n is 0' } },
        { do: 'b.click() runs the same function, but now on the n of b.', now: { a: 'n is 2', b: 'n is 1' } },
        { do: 'Print both numbers.', out: '2 1' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two pots',
          ask: 'A pot holds 0 litres when it is made and can be filled. `a.fill(3); b.fill(1); a.fill(2);` What is in each?',
          work: ['a and b are made: 0 and 0.', '`a.fill(3)`: a holds 3. b is not touched.', '`b.fill(1)`: b holds 1.', '`a.fill(2)`: a holds 5.'],
          answer: '5 litres in a, 1 litre in b.',
        },
        {
          title: 'What is what?',
          ask: 'A program has "Train", "the 7:15 to Pune", "number of seats" and "stop at the next station". Which are class, object, data, function?',
          work: ['"Train" is the kind of thing, not one you can board.', 'The 7:15 is one of them.', 'Seats are something it has, stopping is something it does.'],
          answer: 'Train is the class, the 7:15 an object, the seats data, stopping a function.',
        },
        {
          title: 'Two other amounts',
          ask: 'The animation adds 5 to one account and 5 to the other. Are they the same object now?',
          algo: 'pl-cpp-cla-this',
          input: { x: '5', y: '5' },
          answer: 'No. They hold equal numbers, but each has its own. The next change shows it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['You have used it all along', '`std::string` is a class. `s.size()` asks the object s.'],
        ['Things of the real world', 'An account, a player, a train ticket.'],
        ['Things of the program', 'A window, an open file, a timer.'],
      ],
      avoid: [
        'It is one calculation with no data to keep. A plain function is enough.',
        'It only holds values side by side. A struct with no functions is fine.',
      ],
    },
    { t: 'breakit', id: 'semicolon', title: 'A point on the map', say: 'It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling `Counter.click()`.', 'It does not compile: a plan has no number to change.', 'Make an object, and call it on that.'],
        ['Giving a parameter the same name as a member: `n = n;`.', 'Nothing changes: both mean the parameter.', 'Write `this->n = n;`, or choose another name.'],
      ],
      points: [
        'A class is the plan, an object is one thing made from it.',
        'Each object has its own data. The functions are shared.',
        'Inside a member function, `this` points to the object before the dot.',
      ],
    },
    {
      t: 'make',
      id: 'robot',
      title: 'Drive the robot',
      task: 'A robot starts at 0 0. Read a text of steps: `U` adds 1 to y, `D` takes 1 away, `R` adds 1 to x, `L` takes 1 away. Write `step` as a member of `Robot`, and print x and y.',
      tests: [
        { input: 'UURD\n', output: '1 1\n' },
        { input: 'LLL\n', output: '-3 0\n' },
        { input: 'UDLR\n', output: '0 0\n' },
        { input: 'DDR\n', output: '1 -2\n' },
      ],
      hints: ['The robot remembers where it is: two members, `x` and `y`, both starting at 0.', '`void step(char c)` changes x or y.', 'Make **one** robot before the loop, and call `r.step(c)` for each letter.'],
      slips: [
        { id: 'new-robot', out: ['0 -1\n', '-1 0\n', '1 0\n', '1 0\n'], say: 'Only the last step counts. Each letter seems to get a fresh robot at 0 0.' },
        { id: 'upside-down', out: ['1 -1\n', '-3 0\n', '0 0\n', '1 2\n'], say: 'Up and down are swapped: here, U makes y larger.' },
      ],
    },
    { t: 'check', ids: ['cla-ob-this', 'cla-ob-struct', 'cla-ob-size'] },
    {
      t: 'deeper',
      title: 'class or struct?',
      blocks: [
        {
          t: 'md',
          md: `The only difference: in a \`struct\` everything is public until you say otherwise, in a \`class\` everything is private. By custom, a struct is a plain bundle of values, and a class has a rule to protect.

The functions take no room in the object. Two ints make 8 bytes, with or without member functions.

Read more: C++ Core Guidelines [C.2](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-struct): use class if the class has an invariant. Stroustrup, *A Tour of C++*, chapter 5. [eel.is/c++draft/class](https://eel.is/c++draft/class).`,
        },
      ],
    },
  ],
}

const build: Page = {
  id: 'build',
  title: 'Constructors',
  summary: 'What runs when an object is made.',
  blocks: [
    {
      t: 'start',
      title: 'Why an object should be ready at once',
      scene: 'A new phone asks for your language and the time before it lets you do anything. After that, everything on it makes sense.',
      before: 'Without this step, you make an object and fill in its parts one by one afterwards.',
      trouble: 'Forget one part, and the object is there but holds rubbish. The error shows up much later.',
      idea: 'Let the class have a function that runs **by itself** when an object is made, and that fills every part.',
      like: [
        ['phone', 'The new phone', 'the object'],
        ['settings', 'Its first questions', 'the **constructor**'],
        ['clock', 'Your answers', 'its arguments'],
      ],
      but: 'A phone lets you skip questions. A constructor with a parameter doesn’t: without it, the program does not compile.',
      terms: [
        ['Constructor', 'A function with the name of the class. It runs once, when an object is made.'],
        ['Member list', 'The part after the colon. It gives every member its first value.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-cla-story-phone', caption: 'Phone A asks first. Phone B lets you skip it, and that comes back weeks later.' },
    {
      t: 'reason',
      steps: [
        ['What is in a phone nobody has set up?', 'No language and no time. If it let me go on, every message would carry a wrong date.'],
        ['Can I trust everybody to set it up afterwards?', 'No. Someone will forget, and the wrong date turns up weeks later, far from the mistake.'],
        ['When is the only moment nobody can skip?', 'The very first one, before the phone can do anything at all.'],
        ['What do I ask then?', 'Only what I can’t know: the language, say. For the rest there is a usual value.'],
        ['Who makes sure that it happens?', 'The phone itself does. It isn’t a step the owner has to remember.'],
        ['What is that first step called?', 'The **constructor**: it has the name of the class and runs once, when the object is made.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-cla-build', caption: 'After the constructor, every member has a sensible value. That is its whole job.' },
    { t: 'syntax', id: 'ctor', title: 'The name of the class, and a colon' },
    {
      t: 'recipe',
      title: 'How to write a constructor, and why like this',
      steps: [
        ['Give it the name of the class and no return type.', 'That is how the compiler knows it.'],
        ['Ask for what the object can’t do without.', 'Then nobody can make a half-finished one.'],
        ['Fill the members after a colon: `: width(w)`.', 'They are born with the right value, not overwritten later.'],
        ['Give the others a value in the class: `int height = 1;`.', 'It is used whenever the list says nothing.'],
        ['Write `explicit` when there is one parameter.', 'Otherwise a plain number could turn into an object by accident.'],
      ],
    },
    {
      t: 'lab',
      id: 'defaults',
      title: 'Values set in the class',
      ask: {
        q: 'What is printed for the box made with one number?',
        options: ['5 x 0', '5 x 1', '5 x 5'],
        miss: ['The int is never left at 0: a value is written beside it.', '', 'The one number fills only the first member.'],
        answer: 1,
        why: 'The list fills width. height is not in it, so the value written beside the member is used.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Make one box with a width, and one without anything.',
      lab: 'defaults',
      rows: [
        { do: 'The class says: width is 1 and height is 1, unless told otherwise.' },
        { do: '`Box(5)` picks the constructor with one number. Its list sets width to 5.', now: { width: '5' } },
        { do: 'height is not in the list, so the value in the class counts.', now: { height: '1' }, out: '5 x 1' },
        { do: '`Box()` picks the empty one. No list at all, so both are 1.', now: { width: '1', height: '1' }, out: '1 x 1' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A ticket is made',
          ask: '`Ticket(int seat)` sets the seat, and `price` has the value 100 in the class. What is in `Ticket t(12);`?',
          work: ['The constructor is given 12.', 'Its list sets the seat to 12.', 'price is not in the list, so the 100 from the class counts.'],
          answer: 'Seat 12, price 100.',
        },
        {
          title: 'Which lines compile?',
          ask: 'A class has only the constructor `Room(int beds)`. Which are fine: `Room a(2);`, `Room b;`, `Room c{3};`?',
          work: ['a gets its number.', 'b gets none, and there is no constructor without one.', 'c gets a number too: braces are fine.'],
          answer: 'The first and the third. For the second, the compiler asks: how many beds?',
        },
        {
          title: 'Less than a minute',
          ask: 'The animation is given 45 seconds. What do the two members hold?',
          algo: 'pl-cpp-cla-build',
          input: { n: '45' },
          answer: '0 minutes and 45 seconds. The constructor works for every number, so nobody needs a special case.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Objects of the library', '`std::vector<int> v(10)` calls a constructor: ten items, all 0.'],
        ['Things that need something to exist', 'A file needs a name, a timer needs a length.'],
        ['Turning one form into another', '200 seconds become 3 minutes and 20 seconds, once, at the start.'],
      ],
      avoid: [
        'All members may have any value. Leave the constructor out, and write `Point p{3, 4};`.',
      ],
    },
    { t: 'breakit', id: 'no-default', title: 'Three timers', say: 'It should print 0.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `Timer t();`.', 'It declares a function, and `t.show()` does not compile.', 'Write `Timer t;` or `Timer t{};`.'],
        ['Leaving an `int` member without a value.', 'It holds whatever was in memory.', 'Write `int n = 0;` in the class.'],
      ],
      points: [
        'The constructor runs by itself, once per object.',
        'Fill members in the list after the colon.',
        'The order in the class decides which member is filled first.',
        'Write one constructor, and the empty one is no longer made for you.',
      ],
    },
    { t: 'arrange', id: 'box', title: 'A whole class', goal: 'Write Box, so that main can make a box of 3 by 4 and print its area, 12.' },
    {
      t: 'make',
      id: 'clock',
      title: 'Time of day',
      task: 'Read minutes since midnight. Give `Clock` a constructor that turns them into hours and minutes, and start again after 24 hours. Print it as `h:mm`.',
      tests: [
        { input: '75\n', output: '1:15\n' },
        { input: '5\n', output: '0:05\n' },
        { input: '1500\n', output: '1:00\n' },
        { input: '1439\n', output: '23:59\n' },
      ],
      hints: ['`total / 60` are the hours, `total % 60` the minutes.', 'The hours start again: `total / 60 % 24`.', 'Print a `0` before minutes that are less than 10.'],
      slips: [
        { id: 'no-zero', out: ['1:15\n', '0:5\n', '1:0\n', '23:59\n'], say: 'Five past midnight is 0:05. Minutes below 10 need a zero in front.' },
        { id: 'no-wrap', out: ['1:15\n', '0:05\n', '25:00\n', '23:59\n'], say: 'A clock never shows 25 hours. After 23 it starts again at 0.' },
      ],
    },
    { t: 'check', ids: ['cla-bu-order', 'cla-bu-explicit', 'cla-bu-const'] },
    {
      t: 'deeper',
      title: 'Why the list, and not the body',
      blocks: [
        {
          t: 'md',
          md: `Before the body starts, every member has been made already. \`name = n;\` in the body therefore makes an empty string first and then overwrites it. A const member or a reference cannot be overwritten at all, so it has to be in the list.

The members are filled in the order **of the class**, whatever order the list has. Write both the same way.

\`explicit\` in front of a constructor with one argument stops \`Timer t = 5;\` and other silent conversions.

Read more: Meyers, *Effective C++*, Item 4. C++ Core Guidelines [C.47](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-order), [C.49](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-initialize) and [C.46](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-explicit).`,
        },
      ],
    },
  ],
}

const guard: Page = {
  id: 'private',
  title: 'private keeps a rule',
  summary: 'Hide the data, keep the rule.',
  blocks: [
    {
      t: 'start',
      title: 'Why not everybody may touch everything',
      scene: 'A cash machine lets you ask for money. It checks your balance and then pays, or says no. Nobody reaches into the box behind the wall.',
      before: 'If all data is open, any line of the program can write any number into it.',
      trouble: 'One day the balance is −500, and you have to read the whole program to find out who did it.',
      idea: 'Lock the data away, and offer a few **functions** that keep the rule. Then there is only one place to look.',
      like: [
        ['lock', 'The box behind the wall', '`private`'],
        ['keyboard', 'The keys at the front', '`public`'],
        ['shield', 'Never more than you have', 'the **rule**'],
      ],
      but: 'A cash machine is locked against thieves. `private` guards against mistakes, not against people who read the code.',
      terms: [
        ['Private', 'Only functions of the same class can use it.'],
        ['Public', 'Everyone can use it.'],
        ['Invariant', 'A rule that is always true for an object, such as "never below 0".'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-cla-story-machine', caption: 'Try to take more than there is. The answer is no, and nothing has changed.' },
    {
      t: 'reason',
      steps: [
        ['What must never happen to an account here?', 'It must never go below 0. That is one sentence I can check.'],
        ['Who could break that?', 'Everyone who can write the number. If the box is open, that is everybody.'],
        ['Should everyone check before they write?', 'Then the check stands in a hundred places, and one of them will be wrong.'],
        ['Where can one check catch all of them?', 'At a single door that everybody has to go through. So the box is locked, and there is one window.'],
        ['What does the window offer?', 'What people really want: pay in, take out, read the balance. Not "set the number to anything".'],
        ['What are lock and window called?', '**`private`** for the data, **`public`** for the functions. The sentence they protect is the **invariant**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-cla-guard', caption: 'Make one amount larger than all there is.' },
    { t: 'syntax', id: 'access', title: 'What others may touch' },
    {
      t: 'recipe',
      title: 'How to guard a rule, and why each step is there',
      steps: [
        ['Say the rule in one sentence.', 'If you can’t find one, you need no guard.'],
        ['Put the data under `private:`.', 'Now the compiler stops everybody else.'],
        ['Let the constructor start with values that fit.', 'The rule must hold from the first moment.'],
        ['Check in each public function before you change anything.', 'A refusal has to leave the object as it was.'],
        ['Offer reading as a `const` function.', 'Others may look, but not change.'],
      ],
    },
    {
      t: 'lab',
      id: 'wallet',
      title: 'Two tries',
      ask: {
        q: 'The wallet holds 50. What is printed?',
        options: ['1 1 -10', '1 0 20', '1 0 50'],
        miss: ['A balance below zero is what the check prevents.', '', 'The first 30 really were taken.'],
        answer: 1,
        why: 'The first 30 are taken. 20 is left, so the second 30 are refused.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Try twice to take 30 from a wallet with 50.',
      lab: 'wallet',
      rows: [
        { do: 'The wallet starts with 50.', now: { balance: '50' } },
        { do: 'take(30): 30 is not more than 50. So 20 is left, and the answer is yes, printed as 1.', now: { amount: '30', balance: '20' } },
        { do: 'take(30) again: 30 is more than 20. Nothing changes, and the answer is no: 0.', now: { amount: '30', balance: '20' } },
        { do: 'get reads what is left. The line is complete.', out: '1 0 20' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Is there a rule?',
          ask: 'Which of these needs a guard: a point on a map, a clock showing hours and minutes, a colour name?',
          work: ['A point may have any x and y.', 'A clock with 75 minutes makes no sense: there is a rule.', 'A colour name can be any text.'],
          answer: 'The clock. Its minutes must stay below 60.',
        },
        {
          title: 'A seat sold once',
          ask: '`sell()` may work only once. Which data is private, and what does `sell` do first?',
          work: ['If `sold` were open, anybody could set it back to false.', 'First call: not sold yet. Set it to true and answer yes.', 'Second call: sold already. Change nothing, answer no.'],
          answer: '`sold` is private. `sell` looks at it first, and refuses the second time.',
        },
        {
          title: 'Exactly everything',
          ask: 'The machine holds 100, and somebody takes 100. Is that allowed? And 1 more after that?',
          algo: 'pl-cpp-cla-guard',
          input: { a: '100 1' },
          answer: 'The 100 yes, the 1 no. "Never below 0" allows 0 itself.',
        },
        {
          title: 'Less than nothing',
          ask: 'Somebody asks to take −50 out of 100. What would happen without the test `amount < 0`?',
          algo: 'pl-cpp-cla-guard',
          input: { a: '-50 30' },
          answer: '−50 is not more than 100, so it would pass, and 100 − (−50) makes 150. The test refuses it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Inside a vector', 'Its size and its block are private. If you could change the size alone, it would read past its items.'],
        ['Limits', 'A volume from 0 to 100, a seat that is sold only once.'],
        ['Room for change', 'You can store paise instead of rupees later, and no caller notices.'],
      ],
      avoid: [
        'Every value is allowed, as for a point on a map. Then `private` only adds work: use a struct.',
      ],
    },
    { t: 'breakit', id: 'reach-in', title: 'Put 10 more in', say: 'It should print 60.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing a `set_balance(x)` that takes anything.', 'The data is private, but the rule is gone.', 'Offer what people want to do: `add`, `take`.'],
        ['Handing out a reference to private data.', 'Outsiders can change it after all.', 'Return a copy or a `const&`.'],
      ],
      points: [
        'Private data, public functions.',
        'The rule lives in one class, so there is one place to look.',
        'Objects of the same class may read each other’s private members.',
      ],
    },
    { t: 'arrange', id: 'take', title: 'Write the guard', goal: 'take refuses a negative amount, and more than there is. It prints 1 20, then 0 20.' },
    {
      t: 'make',
      id: 'battery',
      title: 'Between 0 and 100',
      task: 'A battery starts at 50. Read numbers and add each one to its level, which **always stays between 0 and 100**. Print the level after each.',
      tests: [
        { input: '30 40 -10\n', output: '80\n100\n90\n' },
        { input: '-70 5\n', output: '0\n5\n' },
        { input: '50 1 -200 10\n', output: '100\n100\n0\n10\n' },
      ],
      hints: ['Make `level` private, with `change(int by)` and `get()` around it.', 'In `change`, add first, then pull the value back into the range.', '`level = std::clamp(level + by, 0, 100);`'],
      slips: [
        { id: 'refuse', out: ['80\n80\n70\n', '50\n55\n', '100\n100\n100\n100\n'], say: 'A change that goes too far is ignored. The level should go as far as it can: to 100, or to 0.' },
        { id: 'top-only', out: ['80\n100\n90\n', '-20\n-15\n', '100\n100\n-100\n-90\n'], say: 'The top is guarded, the bottom is not. A battery cannot be below 0.' },
      ],
    },
    { t: 'check', ids: ['cla-pr-who', 'cla-pr-why', 'cla-pr-same'] },
    {
      t: 'deeper',
      title: 'What an invariant is',
      blocks: [
        {
          t: 'md',
          md: `A rule that is true for every object at all times, such as "never below 0", is called an **invariant**. The constructor makes it true, and every public function keeps it true. When something is wrong with the balance, you have to look at one class only, not at the whole program.

Not everything needs this. A point may have any x and any y, so there is no rule, and public members are fine.

Read more: Meyers, *Effective C++*, Item 22: declare data members private. Stroustrup, *A Tour of C++*, chapter 5.`,
        },
      ],
    },
  ],
}

const constant: Page = {
  id: 'const',
  title: 'const and static',
  summary: 'What must not change, and what is shared.',
  blocks: [
    {
      t: 'start',
      title: 'Why some things are shared and some stay fixed',
      scene: 'At the doctor’s you take a ticket from a roll. The roll is one for everybody. The number on your ticket is yours and never changes.',
      before: 'Without a shared member, the count is a loose variable outside, and everyone has to remember to raise it.',
      trouble: 'Someone forgets, and two tickets have the same number.',
      idea: 'Give the **class** one variable for all objects. And mark with `const` what must not change.',
      like: [
        ['repeat', 'The roll of tickets', 'a **static** member'],
        ['ticket', 'The number on your ticket', 'a normal member'],
        ['stamp', 'Printed, not written in pencil', '**const**'],
      ],
      but: 'A roll of tickets runs out. A static counter is there from start to end of the program.',
      terms: [
        ['Static member', 'One variable that belongs to the class. All objects share it.'],
        ['Const function', 'A member function that promises not to change its object.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-cla-story-roll', caption: 'One roll for everybody, one number for each. Try a single patient.' },
    {
      t: 'reason',
      steps: [
        ['Who knows which number is next?', 'The roll. No single patient does, for each has only their own ticket.'],
        ['Whose is the roll, then?', 'Nobody’s. There is one for the whole practice, however many patients come.'],
        ['And the number on my ticket?', 'Mine alone. It was the roll’s next number once, and then it stopped changing.'],
        ['What if the roll were kept by the patients?', 'Each would start at 1, and everybody would hold the same number.'],
        ['How do I say "this doesn’t change"?', 'It is printed, not written in pencil. Whoever tries to change it is stopped before the program runs.'],
        ['What are the two words?', '**`static`**: one for the whole class. **`const`**: may be read, but not changed.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-cla-static', caption: 'An object holds what is its own. The class holds what all share.' },
    { t: 'syntax', id: 'const-static', title: 'Two small words' },
    {
      t: 'recipe',
      title: 'How to use the two words, and why',
      steps: [
        ['Write `static inline int count = 0;` in the class.', 'There is one of it, however many objects you make.'],
        ['Raise it in the constructor.', 'It runs for each object, so nobody can forget.'],
        ['Read it through the class: `Thing::alive()`.', 'No object is needed for that.'],
        ['Write `const` behind a function that only reads.', 'Now it may be called on objects that must not change.'],
      ],
    },
    {
      t: 'lab',
      id: 'alive',
      title: 'How many are there?',
      ask: {
        q: 'Two in main, and one more inside the block. What is printed?',
        options: ['3 3', '3 2', '1 1'],
        miss: ['c did not live to see the second line.', '', 'a and b are still there at the end.'],
        answer: 1,
        why: 'At the end of the block, c is gone, and its destructor counts down.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Count how many objects live at each moment.',
      lab: 'alive',
      rows: [
        { do: 'a and b are made. Each constructor adds one.', now: { count: '2' } },
        { do: 'A block begins, and c is made in it.', now: { count: '3' } },
        { do: 'Printed inside the block, that is 3.' },
        { do: 'The block ends, so c is gone. Its destructor takes one away.', now: { count: '2' } },
        { do: 'Printed after the block, that is 2.', out: '3 2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Static or not?',
          ask: 'A class `Car` has a colour, a mileage and a number of cars built. Which one is static?',
          work: ['Each car has its own colour.', 'Each car has its own mileage.', '"How many were built" is not about one car, it is about all.'],
          answer: 'Only the number of cars built.',
        },
        {
          title: 'May it be called?',
          ask: '`void show(const Account& a)`. Inside: `a.balance()` is marked `const`, `a.pay_in(5)` is not. Which compiles?',
          work: ['`a` is promised not to change.', 'balance promises to change nothing. That fits.', 'pay_in makes no such promise, so the compiler refuses.'],
          answer: 'Only `a.balance()`. Without the mark, not even that would.',
        },
        {
          title: 'A single ticket',
          ask: 'Only one ticket is taken. What does the ticket hold, and what does the class hold?',
          algo: 'pl-cpp-cla-static',
          input: { n: '1' },
          answer: 'The ticket has number 1, and the class has a count of 1. Equal today, but two different things.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Giving out numbers', 'Tickets, orders, players: each gets the next one.'],
        ['A value that is the same for all', 'The number of days in a week, the largest size allowed.'],
        ['Everything passed as `const&`', 'Only const functions can be called on it. That is most of what functions receive.'],
      ],
      avoid: [
        'Different objects might need different values. Then it is a normal member.',
        'Several threads make objects at the same time. A plain static counter then loses counts.',
      ],
    },
    { t: 'breakit', id: 'not-const', title: 'Show the area', say: 'It should print 12.' },
    {
      t: 'recap',
      mistakes: [
        ['Expecting each object to have its own static.', 'A change through one shows up in all.', 'Leave out `static`.'],
        ['Reading a normal member in a static function.', 'It does not compile: there is no object, and so no `this`.', 'Pass an object, or make the function a normal one.'],
      ],
      points: [
        'A normal member: one per object. A static one: one for the class.',
        '`const` behind a function means: it changes nothing here.',
        'Make every function const that can be.',
      ],
    },
    {
      t: 'make',
      id: 'tickets',
      title: 'Next, please',
      task: 'Read names until the input ends. Make a `Ticket` for each, which **takes the next number by itself**, starting at 1. Print the number and the name.',
      tests: [
        { input: 'Asha Ravi Zoya\n', output: '1 Asha\n2 Ravi\n3 Zoya\n' },
        { input: 'Meera\n', output: '1 Meera\n' },
        { input: 'A A\n', output: '1 A\n2 A\n' },
      ],
      hints: ['One counter for the whole class: `static inline int next = 1;`', 'Each ticket copies it into its own `number`, and the counter moves on.', '`Ticket(std::string n) : number(next++), name(n) {}`'],
      slips: [
        { id: 'own-counter', out: ['1 Asha\n1 Ravi\n1 Zoya\n', '1 Meera\n', '1 A\n1 A\n'], say: 'Every ticket got a counter of its own, and each one starts at 1. The counter has to be shared.' },
        { id: 'from-two', out: ['2 Asha\n3 Ravi\n4 Zoya\n', '2 Meera\n', '2 A\n3 A\n'], say: 'The first ticket should have number 1. Is the counter moved before or after it is read?' },
      ],
    },
    { t: 'check', ids: ['cla-co-call', 'cla-co-static', 'cla-co-which'] },
    {
      t: 'deeper',
      title: 'Make const the habit',
      blocks: [
        {
          t: 'md',
          md: `Most objects travel as \`const T&\`. On those, only const functions can be called, so a getter without const is useless to half of the program. Write const on every member function that changes nothing.

A static member function has no \`this\`, because it is called without an object: \`Ticket::count()\`.

Read more: Meyers, *Effective C++*, Item 3: use const whenever possible. C++ Core Guidelines [Con.2](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rconst-fct). [eel.is/c++draft/class.static](https://eel.is/c++draft/class.static).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [object, build, guard, constant]
