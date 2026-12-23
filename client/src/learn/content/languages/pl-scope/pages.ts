import type { Page } from '@/learn/types'

/*
 * Scope and lifetime: the words every language shares. The code is in
 * in/<language>.ts.
 */

export const blocksPage: Page = {
  id: 'blocks',
  title: 'Where a name can be used',
  summary: 'Names live in rooms. Leave the room and the name is gone.',
  blocks: [
    { t: 'viz', algo: 'pl-scope-blocks', caption: 'A scope is the part of a program where a name can be used.' },
    { t: 'syntax', id: 'blocks', title: 'Where each name begins and ends' },
    {
      t: 'lab',
      id: 'blocks',
      title: 'Two loops, one counter name',
      ask: { q: 'Both loops call their counter i. What does the last line print?', options: ['35', '14', '21', 'Nothing: i is taken'], answer: 0, miss: ['', 'That is after the first loop only.', 'That is what the second loop adds. total already held 14.', 'Each loop has an i of its own, so nothing is taken.'], why: 'The second loop has an i of its own, and total lives outside both: 14 + 10 + 11 = 35.' },
    },
    { t: 'breakit', id: 'blocks', title: 'The last square', say: 'Three squares, then the last one again: 1, 4, 9 and last: 9.' },
    {
      t: 'make',
      id: 'marks',
      title: 'A fresh sum for everyone',
      task: 'First the number of pupils, then a line with three marks for each. Print the sum of each line. The first is right, the others are not.',
      tests: [
        { input: '2\n1 2 3\n4 5 6\n', output: '6\n15\n' },
        { input: '1\n5 5 5\n', output: '15\n' },
        { input: '3\n0 1 0\n9 9 9\n2 2 2\n', output: '1\n27\n6\n' },
      ],
      hints: ['The sum is made once, for all pupils together.', 'Each pupil needs a sum that starts at 0.', 'Move the line that makes the sum into the body of the outer loop.'],
      slips: [
        { id: 'keeps', out: ['6\n21\n', '15\n', '1\n28\n34\n'], say: 'The second pupil starts with the marks of the first. Where is the sum made?' },
        { id: 'last', out: ['3\n6\n', '5\n', '0\n9\n2\n'], say: 'That is only the last mark of each line.' },
        { id: 'grand', out: ['21\n', '15\n', '34\n'], say: 'That is one sum for everybody together. Each pupil needs a line of their own.' },
        { id: 'each-mark', out: ['1\n3\n6\n4\n9\n15\n', '5\n10\n15\n', '0\n1\n1\n9\n18\n27\n2\n4\n6\n'], say: "There is a line after every mark. The sum should wait until a pupil's three marks are in." },
      ],
    },
    {
      t: 'bridge',
      id: 'blocks',
      title: 'Rooms elsewhere',
      rows: [
        { id: 'end', name: 'A name made in a loop body' },
        { id: 'counter', name: 'The counter, after the loop' },
        { id: 'bare', name: 'A room without a loop' },
      ],
    },
    { t: 'arrange', id: 'rows', title: 'Put each name in the right room', goal: 'Add up each row from zero, then add the row to the total. The program prints 18.' },
    {
      t: 'deeper',
      title: 'How small should a room be?',
      blocks: [
        { t: 'md', md: 'Make a name where it is first needed, in the smallest room that works. Nothing outside can change it by accident, and a reader can forget it when the room closes.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'In Python the room is the whole **function**, or the whole file outside functions. An `if` or a loop makes none. Comprehensions are the exception: in `[n * n for n in row]` the n stays inside the brackets.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'The old word `var` ignores blocks: `for (var i = 0; i < 3; i++) {}` leaves i = 3 behind. Use `let` and `const`, and treat `var` as something to recognise.' }] },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'A plain local starts with whatever was in its memory. A new `int square;` in each round is a new box, not an empty one, so always give it a value.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: '`if v, err := work(); err != nil { … }` makes v and err for the `if` and its `else` only. Since Go 1.22 a `for` loop also makes a new i for every round.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'A block is also a value: `let area = { let side = 4; side * side };` works out 16 and forgets side.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'A local has no starting value in Java. The compiler refuses to read one that might not have been set.' }] },
        { t: 'md', md: '**Sources.** Bloch, *Effective Java*, item 57; Klabnik & Nichols, *The Rust Programming Language*, ch. 4.1; each language\'s own reference on blocks and scope.' },
      ],
    },
    { t: 'check', ids: ['sc-blk-after', 'sc-blk-python', 'sc-blk-var', 'sc-blk-error'] },
  ],
}

export const globalsPage: Page = {
  id: 'globals',
  title: 'Shared by the whole program',
  summary: 'A name made outside every function, and who may change it.',
  blocks: [
    { t: 'viz', algo: 'pl-scope-global', caption: 'A global lives in the outermost room. A local lives in one call.' },
    { t: 'syntax', id: 'globals', title: 'Making one and changing it' },
    {
      t: 'lab',
      id: 'globals',
      title: 'Two functions, one till',
      ask: { q: 'Two sales and a refund. What is printed?', options: ['80', '50', '30', '0'], answer: 1, miss: ['The refund is missing: it takes 30 away again.', '', 'One sale is missing.', 'A shared till does not start again for every call.'], why: 'All calls change the same till: 30 + 50 − 30 = 50.' },
    },
    {
      t: 'only',
      langs: ['c', 'cpp', 'java', 'python', 'js', 'go'],
      blocks: [{ t: 'breakit', id: 'globals', title: 'Three rows of stars', say: 'It should print three rows with three stars each.' }],
    },
    { t: 'only', langs: ['rust'], blocks: [{ t: 'breakit', id: 'till', title: 'Thirty in the till', say: 'One sale of 30. It should print 30.' }] },
    {
      t: 'make',
      id: 'add',
      title: 'Fill the shared total',
      task: 'Finish `add` so that every number it is given lands in the shared total.',
      tests: [
        { input: '3 9 4\n', output: '16\n' },
        { input: '7\n', output: '7\n' },
        { input: '5 -5 2 1\n', output: '3\n' },
      ],
      hints: ['add receives every number, but nothing adds up yet.', 'The total outside the function must change, not a new one inside.', 'Add n to the shared total.'],
      slips: [
        { id: 'last', out: ['4\n', '7\n', '1\n'], say: 'Only the last number is left. Each call throws away what was there.' },
        { id: 'counts', out: ['3\n', '1\n', '4\n'], say: 'That is how many numbers there were, not their sum.' },
        { id: 'own', langs: ['c', 'cpp', 'java', 'python', 'js'], out: ['0\n', '0\n', '0\n'], say: 'The shared total never moved. add changed a total of its own.' },
        { id: 'undeclared', langs: ['python'], out: [{ stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }], say: 'Python took total for a name of add itself, and that one has no value yet. Which word says you mean the shared one?' },
      ],
    },
    {
      t: 'bridge',
      id: 'globals',
      title: 'Shared names elsewhere',
      rows: [
        { id: 'make', name: 'Making one' },
        { id: 'change', name: 'Changing it in a function' },
        { id: 'fixed', name: 'One that never changes' },
      ],
    },
    {
      t: 'deeper',
      title: 'Why programmers avoid them',
      blocks: [
        { t: 'md', md: 'When a shared value is wrong, every function is a suspect. Share what never changes, such as a limit or a table. Pass the rest as arguments and hand results back.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Python decides for the **whole function**: one assignment to a name anywhere in it makes the name local everywhere in it. Reading alone needs no `global`. For a name in an outer function, the word is `nonlocal`.' }] },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'A global starts at 0 when no value is given. Written with `static` in front, it stays private to its file.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Java has nothing outside a class, so a `static` field does the job. `private` keeps it inside the class; `final` stops it from changing.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'A module keeps its top-level names to itself; other files see only what it exports. Assigning to a name nobody declared makes a true global in old scripts, and an error in modules.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'The first letter decides who sees a package-level name: `Total` is visible to other packages, `total` only to its own.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Two threads could change a shared number at the same moment, so Rust refuses plain changing globals. An **atomic** makes each change in one step. Most programs keep the value in main and lend it to functions, which is the next stop.' }] },
        { t: 'md', md: '**Sources.** Kernighan & Ritchie, *The C Programming Language*, §4.3 and §4.4; the Python FAQ on local and global variables; the Go specification, "Exported identifiers"; the Rust reference on static items.' },
      ],
    },
    { t: 'check', ids: ['sc-glob-shared', 'sc-glob-python', 'sc-glob-read', 'sc-glob-go'] },
  ],
}

export const shadowingPage: Page = {
  id: 'shadowing',
  title: 'Two variables, one name',
  summary: 'An inner name can hide an outer one. Sometimes by accident.',
  blocks: [
    { t: 'viz', algo: 'pl-scope-shadow', caption: 'The inner name shadows the outer one: hidden for a while, never changed.' },
    { t: 'syntax', id: 'shadowing', title: 'New variable, or the old one?' },
    {
      t: 'lab',
      id: 'shadowing',
      title: 'One change, one new x',
      ask: { q: 'First x is changed to 5, then an inner x is made with 9. What does the last line print?', options: ['1', '5', '9'], answer: 1, miss: ['The first inner room changed the outer x.', '', 'The x with 9 was a new one, and it went away with its room.'], why: 'The first inner room changed the outer x. The second made its own, and took it away again.' },
    },
    { t: 'breakit', id: 'shadowing', title: 'The best score', say: 'The last line should say best 9.' },
    {
      t: 'make',
      id: 'best',
      title: 'Find the best score',
      task: 'Every mark is 0 or more. The program should print the best one, but keeps printing 0. One line makes a second best.',
      tests: [
        { input: '3 9 4\n', output: '9\n' },
        { input: '12\n', output: '12\n' },
        { input: '1 2 8 8 5\n', output: '8\n' },
      ],
      hints: ['There are two variables called best.', 'The inner best disappears as soon as its room closes.', 'Change the outer best instead of making a new one.'],
      slips: [
        { id: 'zero', out: ['0\n', '0\n', '0\n'], say: 'The outer best is still 0. Another best got the numbers.' },
        { id: 'last', out: ['4\n', '12\n', '5\n'], say: 'That is the last number, not the largest. When should best change?' },
        { id: 'each-time', out: ['3\n9\n9\n', '12\n', '1\n2\n8\n8\n8\n'], say: 'The largest number is there, but a line comes out for every mark. Where does the last line belong?' },
        { id: 'undeclared', langs: ['python'], out: [{ stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }], say: 'Python took best for a name of look itself, and that one has no value yet. Which word says you mean the shared one?' },
      ],
    },
    {
      t: 'bridge',
      id: 'shadowing',
      title: 'Hiding a name elsewhere',
      rows: [
        { id: 'inner', name: 'The same name in an inner block' },
        { id: 'same', name: 'Twice in the same block' },
        { id: 'fresh', name: 'What makes it a new one' },
      ],
    },
    {
      t: 'deeper',
      title: 'When hiding a name is fine',
      blocks: [
        { t: 'md', md: 'A parameter called `n` that hides a shared `n` does no harm when the function only means its own. It hurts when you wanted the outer one. A different name costs nothing.' },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'Build with `-Wshadow` and the compiler points at every name that hides another. `-Wall` does not include it.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Java lets a local hide a **field**, but never another local. The hidden field can still be reached: `Main.x` for a static one, `this.x` for one that belongs to an object.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'The trap is `:=`. In an inner block `v, err := work()` makes a **new** err, and the outer err stays nil. Declare v first and use `=`.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Rust programs use this on purpose. `let n = "42"; let n: i32 = n.parse().unwrap();` gives one thing one name as it changes type. The old n cannot be used by mistake.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Built-in names can be hidden too. After `list = [1, 2]` the call `list("ab")` fails, because list is now your own list.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'Two `let x` in the same block are refused, but in an inner block a second one is quietly allowed. ESLint has the rule `no-shadow` for it.' }] },
        { t: 'md', md: '**Sources.** Klabnik & Nichols, *The Rust Programming Language*, ch. 3.1 ("Shadowing"); Donovan & Kernighan, *The Go Programming Language*, §2.7; the Java Language Specification, §6.4.' },
      ],
    },
    { t: 'check', ids: ['sc-sh-out', 'sc-sh-java', 'sc-sh-go', 'sc-sh-rust'] },
  ],
}

export const lifetimePage: Page = {
  id: 'lifetime',
  title: 'How long a value lives',
  summary: 'Scope is about where. Lifetime is about when.',
  blocks: [
    { t: 'viz', algo: 'pl-scope-life', caption: 'The lifetime of a value is the time from when it is made until it is gone.' },
    { t: 'syntax', id: 'lifetime', title: 'Asking for a value that stays' },
    {
      t: 'lab',
      id: 'lifetime',
      title: 'Three calls',
      ask: { q: 'Each call adds 1 to both and prints fresh, then kept. What does the third call print?', options: ['1 1', '3 3', '1 3', '3 1'], answer: 2, miss: ['fresh starts again. The other one does not.', 'Only one of them remembers.', '', 'The first number is the one that starts again.'], why: 'fresh starts again at 0 in every call. The other one remembers the two calls before.' },
    },
    { t: 'breakit', id: 'lifetime', title: 'The ticket machine', say: 'Two people take a ticket. It should print 1, then 2.' },
    { t: 'arrange', id: 'tickets', title: 'Build the ticket machine', goal: 'Three calls should print 1, 2 and 3.' },
    {
      t: 'make',
      id: 'highest',
      title: 'The highest so far',
      task: 'Each call of `highest` is given a mark, 0 or more. It should hand back the largest one so far.',
      tests: [
        { input: '3 9 4 12\n', output: '3\n9\n9\n12\n' },
        { input: '8 2 5\n', output: '8\n8\n8\n' },
        { input: '6\n', output: '6\n' },
      ],
      hints: ['One call cannot know what the calls before it were given.', 'Keep the largest number somewhere that outlives the call.', 'If n is larger than the kept number, replace it. Then hand the kept number back.'],
      slips: [
        { id: 'own', out: ['3\n9\n4\n12\n', '8\n2\n5\n', '6\n'], say: 'Every call hands back its own number. Nothing is kept from the calls before.' },
        { id: 'late', out: ['0\n3\n9\n9\n', '0\n8\n8\n', '0\n'], say: 'Every answer comes one call late. Look at the order: replace, then hand back.' },
        { id: 'undeclared', langs: ['python'], out: [{ stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }], say: 'Python took top for a name of highest itself, and that one has no value yet. Which word says you mean the shared one?' },
        { id: 'stuck', out: ['0\n0\n0\n0\n', '0\n0\n0\n', '0\n'], say: 'The kept number never leaves 0. When should it be replaced?' },
        { id: 'adds', out: ['3\n12\n16\n28\n', '8\n10\n15\n', '6\n'], say: 'The numbers are added up. The task wants the largest of them.' },
      ],
    },
    {
      t: 'bridge',
      id: 'lifetime',
      title: 'Keeping a value elsewhere',
      rows: [
        { id: 'kept', name: 'Kept between calls' },
        { id: 'who', name: 'Who else can touch it' },
        { id: 'freed', name: 'Who clears up unused data' },
      ],
    },
    {
      t: 'deeper',
      title: 'Three kinds of lifetime',
      blocks: [
        { t: 'md', md: '- **One call.** Locals come and go with their frame.\n- **The whole run.** Globals, and anything else kept beside the stack.\n- **As long as needed.** Data made while the program runs, such as a growing list. It outlives the call that made it.' },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'Never hand back the address of a local. `return &value;` points at a frame that is gone, and gcc warns: *function returns address of local variable*. Hand back the value itself.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'Memory from `malloc` lives until you call `free`. Forgetting is a leak; using it afterwards is a bug. The Memory stop draws both.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'A `std::vector` or `std::string` frees its memory when its own room closes. That is why modern C++ rarely writes `delete`.' }] },
        { t: 'only', langs: ['java', 'js', 'go'], blocks: [{ t: 'md', md: 'A **garbage collector** looks for data that nothing refers to any more and frees it. You never free by hand, but a list kept in a global is never garbage.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Python counts how many names refer to each object and frees it at zero. A second collector finds groups that only refer to each other.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Every value has one owner. When the owner\'s room closes, the value is freed at once, with no collector. The compiler refuses a reference that would outlive its value.' }] },
        { t: 'md', md: '**Sources.** Bryant & O\'Hallaron, *Computer Systems: A Programmer\'s Perspective*, ch. 9; Klabnik & Nichols, *The Rust Programming Language*, ch. 4.1; cppreference, "Storage duration".' },
      ],
    },
    { t: 'check', ids: ['sc-life-static', 'sc-life-vs', 'sc-life-gc', 'sc-life-dangle'] },
  ],
}

export const lookupPage: Page = {
  id: 'lookup',
  title: 'Finding a name',
  summary: 'The nearest room that has the name wins.',
  blocks: [
    { t: 'viz', algo: 'pl-scope-lookup', caption: 'Look in this room, then the one around it, and so on outwards. The first match wins.' },
    { t: 'syntax', id: 'lookup', title: 'One line, three rooms' },
    {
      t: 'lab',
      id: 'lookup',
      title: 'Whose x does f see?',
      ask: { q: 'g has its own x and calls f, which hands back x. What is printed?', options: ['1 2', '2 2', '1 1', '2 1'], answer: 0, miss: ['', 'f does not see into g, even when g calls it.', 'The second one is printed by g itself, and g has its own.', 'It is the other way round: f sees the outer one.'], why: 'The rooms are the ones around the place where f is written. Who calls f makes no difference.' },
    },
    { t: 'breakit', id: 'lookup', title: 'The price of a ticket', say: 'It should print 40.' },
    {
      t: 'make',
      id: 'limit',
      title: 'Two speed limits',
      task: 'Print how far a car is over the limit of 50. The second number is 1 near a school: give that room its own `limit` of 30. The last line shows the limit everywhere else.',
      tests: [
        { input: '60 0\n', output: '10\n50\n' },
        { input: '60 1\n', output: '30\n50\n' },
        { input: '40 1\n', output: '10\n50\n' },
        { input: '30 0\n', output: '0\n50\n' },
      ],
      hints: ['The search for limit starts in the room where the line stands.', 'If that room has a limit, the outer one is never looked at.', 'Make a new limit of 30 in the school room, above the line that prints.'],
      slips: [
        { id: 'fifty', out: ['10\n50\n', '10\n50\n', '0\n50\n', '0\n50\n'], say: 'Near the school the limit is still 50. That room has no limit of its own yet.' },
        { id: 'everywhere', out: ['30\n30\n', '30\n30\n', '10\n30\n', '0\n30\n'], say: 'Now the limit is 30 on every road. Leave the outer one alone.' },
        { id: 'leaks', langs: ['c', 'cpp', 'java', 'python', 'go'], out: ['10\n50\n', '30\n30\n', '10\n30\n', '0\n50\n'], say: 'Near the school it is right. But the limit of all other roads went down as well. Leave that one alone.' },
      ],
    },
    {
      t: 'bridge',
      id: 'lookup',
      title: 'The search elsewhere',
      rows: [
        { id: 'last', name: 'The outermost room' },
        { id: 'early', name: 'Used above its own line' },
        { id: 'nobody', name: 'A name nobody has' },
      ],
    },
    {
      t: 'deeper',
      title: 'Written, not called',
      blocks: [
        { t: 'md', md: 'This rule is called **lexical scope**: you can see what a name means by reading the text around it, without running anything. All seven languages here use it.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'The four rooms have a nickname, **LEGB**: Local, Enclosing, Global, Built-in.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'A `let` owns its whole block, even above its own line. Using it there is an error, not a look further out. The stretch before the line is called the *temporal dead zone*.' }] },
        { t: 'only', langs: ['c', 'cpp', 'java', 'go', 'rust'], blocks: [{ t: 'md', md: 'The search happens while the program is being compiled. Nothing is searched for while it runs, so a name far outside costs no time.' }] },
        { t: 'md', md: '**Sources.** Nystrom, *Crafting Interpreters*, ch. 11; the Python tutorial, §9.2; MDN, "let".' },
      ],
    },
    { t: 'check', ids: ['sc-look-order', 'sc-look-builtin', 'sc-look-start', 'sc-look-lexical'] },
  ],
}
