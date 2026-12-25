import type { Page } from '@/learn/types'

/* Operator overloading: the shared words. The C++ is in in/cpp.ts. */

const plus: Page = {
  id: 'plus',
  title: 'a + b is a call',
  summary: 'Your own types can use + as well.',
  blocks: [
    {
      t: 'start',
      title: 'Why your own types may use +',
      scene: 'At the till, two price tags are added: 2 rupees 70 and 1 rupee 80. The 70 and the 80 paise make 150, so one rupee is carried over.',
      before: 'Without an operator, you call a function by name: `add(add(a, b), c)`.',
      trouble: 'Long sums are hard to read, and nobody sees at a glance that it is only a + b + c.',
      idea: '`a + b` is a **function call** with a short name. Write that function, and + works for your type.',
      like: [
        ['tag', 'A price tag', 'an object of your type'],
        ['plus', 'Add the two', '`operator+`'],
        ['receipt', 'The new sum on the receipt', 'the object that is returned'],
      ],
      but: 'On paper you may add anything. The compiler knows only the pairs for which there is a function.',
      terms: [
        ['Operator', 'A sign that does something with values, such as `+`, `==` or `<<`.'],
        ['Overload', 'A further function with the same name, for other types.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-ope-story-till', caption: 'Try 30 and 40. What is left out this time?' },
    {
      t: 'reason',
      steps: [
        ['What does the till do when it adds two prices?', 'More than one sum. It adds paise to paise and rupees to rupees, and it carries over.'],
        ['Do I want to think of that at every sum?', 'No. I want to say "this price plus that price", and mean all of it.'],
        ['Does C++ know how my two parts belong together?', 'No. It knows how to add ints and doubles. It has never seen a price.'],
        ['So who tells it?', 'I do, once, in a function that takes two prices and gives back a third.'],
        ['And why not just call it `add`?', 'It would work. But `a + b + c` reads as people write sums, and `add(add(a, b), c)` doesn’t.'],
        ['What is the name of that function?', '**`operator+`**. When C++ sees `a + b`, it looks for exactly this function and calls it.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-ope-plus', caption: 'std::string has done this all along: "a" + "b".' },
    { t: 'syntax', id: 'plus', title: 'A function with an odd name' },
    {
      t: 'recipe',
      title: 'How to write one, and why like this',
      steps: [
        ['Write `+=` first, as a member.', 'It changes its own object, so it belongs to the class.'],
        ['Let it return `*this`, as a reference.', 'Then `a += b` can be used on, as with ints.'],
        ['Write `+` outside, with its left side **by value**.', 'That is a copy, so a itself is not touched.'],
        ['Let `+` use `+=` and return the copy.', 'The sum is worked out in one place only.'],
      ],
    },
    {
      t: 'lab',
      id: 'steps',
      title: 'Two steps',
      ask: {
        q: 'What does a += b print, and then a + b?',
        options: ['4 6, then 4 6', '4 6, then 7 10', '1 2, then 4 6'],
        miss: ['+ gives a new object, and it adds b again.', '', '+= has changed a before it is printed.'],
        answer: 1,
        why: '+= changes a to 4 6. Then + adds b once more, to a new object.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'First a += b, then a + b, with two small vectors.',
      lab: 'steps',
      rows: [
        { do: 'Two objects with an x and a y.', now: { a: '1, 2', b: '3, 4' } },
        { do: 'a += b adds x to x and y to y. a itself changes.', now: { a: '4, 6', b: '3, 4' }, out: '4 6' },
        { do: 'a + b gets a copy of a. b is added to that copy.', now: { a: '4, 6', c: '7, 10' } },
        { do: 'The copy is the result. a is still 4, 6.', out: '7 10' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Read it as a call',
          ask: 'p, q and r are prices. Which two calls hide in `p + q + r`?',
          work: ['+ is read from left to right.', '`operator+(p, q)` gives a new price.', '`operator+` is called again, with that price and r.'],
          answer: 'First p + q, then that sum + r.',
        },
        {
          title: 'Which one changes a?',
          ask: 'a is 5 and b is 2. What is a after `a + b;`, and what after `a += b;`?',
          work: ['a + b makes a new value. Nobody stores it here.', 'a is still 5.', 'a += b writes the sum into a.'],
          answer: 'Still 5, then 7.',
        },
        {
          title: 'Nothing to carry',
          ask: 'The paise are 30 and 40 now. Which line does nothing useful this time?',
          algo: 'pl-cpp-ope-plus',
          input: { x: '30', y: '40' },
          answer: 'The one that carries: 70 is under 100.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Strings', '`"a"s + "b"` calls a function of `std::string`.'],
        ['Paths', '`folder / "notes.txt"` joins two parts of a path in `std::filesystem`.'],
        ['Time and money', '`std::chrono` adds hours to minutes and gets the units right.'],
      ],
      avoid: [
        'The sign would surprise people: + for "send this mail". Give the function a name.',
        'Only one place uses it. A function with a good name is enough.',
      ],
    },
    { t: 'breakit', id: 'changes-left', title: 'Add two amounts', say: 'It should print 5 and 2: c is 5, and a is still 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Returning a reference to a local result.', 'Undefined behaviour: the object is gone.', 'Return the object itself.'],
        ['Hoping `+=` appears once `+` is written.', '`a += b` does not compile.', 'Write `+=`, and build `+` from it.'],
      ],
      points: [
        '`a + b` calls `operator+(a, b)`.',
        '`+=` changes its left side, `+` changes neither.',
        'Do with a sign what everybody expects of it.',
      ],
    },
    {
      t: 'make',
      id: 'fraction',
      title: 'Add two fractions',
      task: 'Read four numbers, `a b c d`. Write `operator+` for `Fraction`, and print a/b + c/d **in lowest terms**.',
      tests: [
        { input: '1 2 1 3\n', output: '5/6\n' },
        { input: '1 4 1 4\n', output: '1/2\n' },
        { input: '3 4 5 4\n', output: '2/1\n' },
      ],
      hints: ['a/b + c/d = (a · d + c · b) / (b · d)', 'Divide the top and the bottom by their greatest common divisor.', '`std::gcd` from the header `numeric` finds it.'],
      slips: [
        { id: 'not-reduced', out: ['5/6\n', '8/16\n', '32/16\n'], say: 'The value is right, but it can be written with smaller numbers. Divide both parts by what they share.' },
        { id: 'top-and-bottom', out: ['2/5\n', '1/4\n', '1/1\n'], say: 'You added the tops and the bottoms. A half and a third are more than a half; is yours?' },
      ],
    },
    { t: 'check', ids: ['ope-pl-call', 'ope-pl-which', 'ope-pl-sense'] },
    {
      t: 'deeper',
      title: 'Member or free function?',
      blocks: [
        {
          t: 'md',
          md: `Write \`+=\` as a member, because it changes the object. Write \`+\` as a free function that uses it:

\`\`\`cpp
Money operator+(Money a, const Money& b) {
    a += b;      // a is a copy already
    return a;
}
\`\`\`

A free function treats both sides alike. With a member, \`m + 5\` could work while \`5 + m\` does not.

You cannot invent new operators, and you cannot change which one binds tighter: \`*\` always goes before \`+\`.

Read more: C++ Core Guidelines [C.160 to C.168](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#SS-overload). Meyers, *Effective C++*, Item 24. [eel.is/c++draft/over.oper](https://eel.is/c++draft/over.oper).`,
        },
      ],
    },
  ],
}

const print: Page = {
  id: 'print',
  title: 'Print your own type',
  summary: 'Tell the stream what it looks like.',
  blocks: [
    {
      t: 'start',
      title: 'Why a type says how it looks',
      scene: 'An address has a fixed form: name, street, town. Whoever writes one, on a letter or a parcel, follows the same form.',
      before: 'Without it, every place that prints a point writes its x, a comma and its y by hand.',
      trouble: 'Then one place has brackets and the next has not. For a change you must find them all.',
      idea: 'Say **once** how your type is written. After that, `<<` works with it everywhere.',
      like: [
        ['form', 'The form of an address', 'your `operator<<`'],
        ['letters', 'A letter, a parcel, a list', 'screen, file, text'],
        ['repeat', 'Go on writing on the same page', 'the stream is handed back'],
      ],
      but: 'A letter shows only what you write on it. A stream also keeps settings, such as the number of digits.',
      terms: [
        ['Stream', 'Something you can write to or read from, piece by piece: the screen, a file, a text.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-ope-story-letters', caption: 'Look at line 3 with the form, and without it.' },
    {
      t: 'reason',
      steps: [
        ['What makes sorting these letters slow?', 'Every sender decided anew how an address is written. So I have to read each one to understand it.'],
        ['What would help?', 'One form that everyone uses. Then I know where the town stands before I look.'],
        ['Where does the same thing happen in a program?', 'Wherever a point is printed: `x`, a comma, `y`, by hand, each time a bit differently.'],
        ['Who should know the form?', 'The type itself. There it stands once, and a change is made once.'],
        ['`cout << 5` works. Why doesn’t `cout << p`?', 'Somebody wrote a `<<` for int. For my type, nobody has yet.'],
        ['So what do I write?', 'An **`operator<<`** that takes the stream and my point, writes the form, and gives the stream back.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-ope-print', caption: 'The left side of << is always a stream. That is why it cannot be a member of Point.' },
    { t: 'syntax', id: 'print', title: 'Take the stream, hand it back' },
    {
      t: 'recipe',
      title: 'How to write it, and why each part is there',
      steps: [
        ['Write it outside the class.', 'The left side of `<<` is the stream, not your object.'],
        ['Take the stream by reference: `std::ostream& out`.', 'There is only one screen, and it can’t be copied.'],
        ['Take your object by `const&`.', 'Printing changes nothing.'],
        ['Write to `out`, not to `std::cout`.', 'So the same function serves files and texts too.'],
        ['Return `out`.', 'The next `<<` in the line needs a stream on its left.'],
      ],
    },
    {
      t: 'lab',
      id: 'to-text',
      title: 'Not only to the screen',
      ask: {
        q: 'The same operator writes into a string stream. What is printed?',
        options: ['The size 6', 'The size 0', 'It does not compile'],
        miss: ['', 'The stream was written to, just not the screen.', 'A string stream is a stream like cout.'],
        answer: 0,
        why: '(3, 4) has six characters. The operator writes to whatever stream it is given: screen, file or text.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Write a point into a text, and count the characters.',
      lab: 'to-text',
      rows: [
        { do: '`text` is a stream that writes into a string, not onto the screen.' },
        { do: '`text << Point{3, 4}` calls your function. out is `text` this time.' },
        { do: 'It writes a bracket, 3, a comma and a space, 4, a bracket: (3, 4)' },
        { do: 'Count them: ( 3 , space 4 ) makes six.', out: '6' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Why give the stream back?',
          ask: '`cout << p << q` prints two points. What does the second `<<` work on?',
          work: ['`cout << p` is done first.', 'It returns out, which is cout.', 'So `<< q` has a stream on its left again.'],
          answer: 'On what the first one gave back: the stream.',
        },
        {
          title: 'Into a file',
          ask: 'Your `operator<<` was written for the screen. What must change so that it writes to a file?',
          work: ['A file stream is an ostream too.', 'The function writes into whatever stream it gets.'],
          answer: 'Nothing, if it takes a `std::ostream&`.',
        },
        {
          title: 'Another point',
          ask: 'Say what will be printed, bracket by bracket, before you play it.',
          algo: 'pl-cpp-ope-print',
          input: { x: '0', y: '12' },
          answer: '(0, 12)',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Messages for finding errors', 'One line shows a whole object.'],
        ['Files', 'The same function writes to a `std::ofstream`.'],
        ['Tests', 'When a check fails, the test tool can show the value it got.'],
      ],
      avoid: [
        'The output differs from place to place. Write a function that returns a string for each form.',
      ],
    },
    { t: 'breakit', id: 'void', title: 'Print a point', say: 'It should print 3 4 and end the line.' },
    {
      t: 'recap',
      mistakes: [
        ['Ending with `std::endl` or "\\n" inside the operator.', 'Two objects can’t stand on one line.', 'Leave the line end to the caller.'],
        ['Giving the parameter without `const`.', 'A constant or a fresh object can’t be printed.', 'Write `const Point&`.'],
      ],
      points: [
        '`<<` for your type is a free function.',
        'Stream in by reference, the same stream back.',
        'Write to `out`, and it works for every stream.',
      ],
    },
    { t: 'arrange', id: 'operator', title: 'Write it yourself', goal: 'Print the two points: (1, 2) (3, 4).' },
    {
      t: 'make',
      id: 'opening',
      title: 'Opening hours',
      task: 'Read `h m h m`: when a shop opens and closes. Write `operator<<` for `Time`, so that the given line prints them like `9:05 - 17:30`.',
      tests: [
        { input: '9 5 17 30\n', output: '9:05 - 17:30\n' },
        { input: '0 0 23 59\n', output: '0:00 - 23:59\n' },
        { input: '10 10 12 9\n', output: '10:10 - 12:09\n' },
      ],
      hints: ['`std::ostream& operator<<(std::ostream& out, const Time& t)`', 'Print to `out`, and put a `0` before minutes below 10.', 'At the end: `return out;`'],
      slips: [
        { id: 'no-zero', out: ['9:5 - 17:30\n', '0:0 - 23:59\n', '10:10 - 12:9\n'], say: 'Five past nine is 9:05. Minutes below 10 need a zero.' },
        { id: 'own-newline', out: ['9:05\n - 17:30\n\n', '0:00\n - 23:59\n\n', '10:10\n - 12:09\n\n'], say: 'The line is broken in the middle. Leave the end of the line to the one who prints; your operator prints only the time.' },
      ],
    },
    { t: 'check', ids: ['ope-pr-return', 'ope-pr-friend', 'ope-pr-out'] },
  ],
}

const compare: Page = {
  id: 'compare',
  title: 'Compare: == and <=>',
  summary: 'Two lines give you all six.',
  blocks: [
    {
      t: 'start',
      title: 'Why one line is enough for six signs',
      scene: 'Two playing cards lie on the table. Which one is higher? First you look at the rank. Only if the ranks are equal do you look at the suit.',
      before: 'Without help, you write six functions: `==`, `!=`, `<`, `<=`, `>` and `>=`.',
      trouble: 'They all say nearly the same. One slip, and `a < b` and `b > a` disagree.',
      idea: 'Ask once for the **order** of two objects: less, equal or greater. All the other answers follow from it.',
      like: [
        ['scale', 'The two cards side by side', '`a <=> b`'],
        ['number', 'Rank first', 'the first member'],
        ['star', 'Then the suit', 'the next member'],
      ],
      but: 'A trump card can beat every rank. A comparison made by the compiler knows only the order of the members.',
      terms: [
        ['Three-way comparison', 'One question with three answers: less, equal, greater. It is written `<=>`.'],
        ['`= default`', '"Dear compiler, please write this one for me."'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-ope-story-cards', caption: 'Give both cards different ranks. The suits go grey.' },
    {
      t: 'reason',
      steps: [
        ['How do I compare two cards?', 'I look at the rank. Only if that is equal do I look at the suit.'],
        ['What do I know after that?', 'Everything about their order: whether mine is higher, lower or equal.'],
        ['So how many times do I have to look?', 'Once. "Is it at least as high?" needs no new look at the cards.'],
        ['And in a program with six operators?', 'The same holds: `<`, `<=`, `>`, `>=`, `==` and `!=` are six questions about one answer.'],
        ['What do I write, then?', 'One function that gives the answer: less, equal or greater. That is **`<=>`**.'],
        ['And if member by member is just what I want?', 'Then I don’t write a body at all: `= default` compares the members from top to bottom.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-ope-three', caption: 'People call <=> the spaceship.' },
    { t: 'syntax', id: 'default', title: 'Let the compiler write it' },
    {
      t: 'recipe',
      title: 'How to get all six, and why it works',
      steps: [
        ['Put the members in the order of their weight.', 'They are compared from top to bottom.'],
        ['Write `auto operator<=>(const Card&) const = default;`.', 'It goes through the members and stops at the first difference.'],
        ['That gives you `==` as well.', 'With the default form, the compiler writes both.'],
        ['Use the signs as always: `a < b`.', 'The compiler turns them into the one question.'],
      ],
    },
    {
      t: 'lab',
      id: 'member-order',
      title: 'In which order?',
      ask: {
        q: 'Card has rank first, then suit. Which card is the largest?',
        options: ['9 of clubs', '9 of spades', '2 of spades'],
        miss: ['The ranks are equal, so the suits decide.', '', 'The rank counts first, and 2 is less than 9.'],
        answer: 1,
        why: 'The members are compared in the order of the class: first the rank, then the suit.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Find the largest of three cards.',
      lab: 'member-order',
      rows: [
        { do: 'Three cards: 9 of clubs, 2 of spades, 9 of spades.' },
        { do: '9 of clubs against 2 of spades. The ranks differ, 9 is larger, and the suit is not read.' },
        { do: '9 of clubs against 9 of spades. The ranks are equal, so the suits decide.' },
        { do: '"spades" comes after "clubs" in the alphabet, so it is larger.', now: { best: '9 spades' } },
        { do: 'Print the best one.', out: '9 of spades' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Order of the members',
          ask: 'A date has the members `day`, `month`, `year`, in this order, and a default `<=>`. Is 2 Jan 2025 before 1 Feb 2025?',
          work: ['Default goes from top to bottom, so day comes first.', '2 is more than 1: greater. That is the answer.', 'Write year, month, day, and it is right.'],
          answer: 'No, it says. The day is compared first.',
        },
        {
          title: 'Read the rest off',
          ask: '`a <=> b` says greater. What do `a <= b`, `a != b` and `b < a` say?',
          work: ['Greater means: not less, and not equal.', 'So a <= b is false, and a != b is true.', 'b < a is the same question from the other side.'],
          answer: 'false, true, true.',
        },
        {
          title: 'The major decides',
          ask: 'The first numbers differ this time. How many members are compared?',
          algo: 'pl-cpp-ope-three',
          input: { a: '3 1', b: '2 9' },
          answer: 'Only one. The second pair is never looked at.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Sorting your own types', '`std::sort` needs only `<`, and now it is there.'],
        ['Keys of a map or set', 'They ask "is a before b?".'],
        ['Versions and dates', 'Largest part first, and the default does the rest.'],
      ],
      avoid: [
        'You need several orders: by name here, by price there. Give sort a lambda.',
        'Objects are only equal or not, like colours. Then write `==` alone.',
      ],
    },
    { t: 'breakit', id: 'no-equal', title: 'Are they the same?', say: 'It should print same.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing your own `<=>` and expecting `==` with it.', '`a == b` does not compile.', 'Add `bool operator==(const T&) const = default;`.'],
        ['Putting the members in any order.', 'It compiles, and sorts by the wrong thing first.', 'The most important one goes first.'],
      ],
      points: [
        'One `<=>` answers `<`, `<=`, `>` and `>=`.',
        '`= default` compares member by member, from the top.',
        'The result is an order, not a yes or no.',
      ],
    },
    {
      t: 'make',
      id: 'newest',
      title: 'The newest version',
      task: 'Read versions such as `2.10.1` until the input ends. Give `Version` its comparisons, and print the **newest** one.',
      tests: [
        { input: '1.9.0\n1.10.0\n1.2.7\n', output: '1.10.0\n' },
        { input: '3.0.1\n3.0.0\n', output: '3.0.1\n' },
        { input: '0.0.1\n', output: '0.0.1\n' },
      ],
      hints: ['Three ints as members: major, minor, patch, in this order.', '`auto operator<=>(const Version&) const = default;`', 'Now `std::max` and `std::max_element` work with your type.'],
      slips: [
        { id: 'as-text', out: ['1.9.0\n', '3.0.1\n', '0.0.1\n'], say: 'Compared as text, 1.9 comes after 1.10. The parts have to be numbers.' },
        { id: 'oldest', out: ['1.2.7\n', '3.0.0\n', '0.0.1\n'], say: 'This is the oldest one. Look at which end you take.' },
      ],
    },
    { t: 'check', ids: ['ope-co-default', 'ope-co-needs', 'ope-co-equal'] },
    {
      t: 'deeper',
      title: 'Before C++20',
      blocks: [
        {
          t: 'md',
          md: `Older code writes \`operator<\` and \`operator==\` by hand, and often the other four as well. \`std::sort\`, \`std::set\` and \`std::map\` need only \`<\`.

The result of \`<=>\` is not a bool but an order, and you can compare it with 0: \`(a <=> b) < 0\` means a is less. For doubles there is a fourth answer, *unordered*, because NaN is neither less than, equal to nor greater than anything.

Read more: Josuttis, *C++20 – The Complete Guide*, chapter 1. [eel.is/c++draft/class.compare](https://eel.is/c++draft/class.compare). C++ Core Guidelines [C.161](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Ro-symmetric).`,
        },
      ],
    },
  ],
}

const index: Page = {
  id: 'index',
  title: '[ ] and ( )',
  summary: 'An object like a vector, or a function.',
  blocks: [
    {
      t: 'start',
      title: 'Why an object can act like a table or a function',
      scene: 'A cinema numbers its seats from 0 to 11. Your ticket says row 1, seat 2. With four seats in a row, that is seat 6.',
      before: 'Without it, that sum stands at every place where the grid is used: `cells[r * width + c]`.',
      trouble: 'Swap r and c once, and you read the wrong cell without any error.',
      idea: 'Put the sum into **one** function of the class. Outside, you only say row and column.',
      like: [
        ['ticket', 'Row 1, seat 2', '`g(1, 2)`'],
        ['calculator', '1 × 4 + 2', 'the body of the operator'],
        ['pin', 'Seat number 6', 'the cell that is handed back'],
      ],
      but: 'If you ask for row 9, a cinema laughs. The operator doesn’t check, unless you write a check.',
      terms: [
        ['Function object', 'An object that can be called like a function, because it has `operator()`.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-ope-story-cinema', caption: 'Try row 0. Then the row needs no walking at all.' },
    {
      t: 'reason',
      steps: [
        ['How do I find seat 2 in row 1?', 'I pass one whole row, that is four seats, and then two more. So it is number 6.'],
        ['Can I write that as a sum?', 'Row times seats in a row, plus seat: `r * width + c`.'],
        ['Why not write the sum wherever I need it?', 'Because one day I write `c * width + r`, and get a wrong seat without any warning.'],
        ['Who does it in the cinema?', 'The usher. I show my ticket, and the usher knows how the seats are numbered.'],
        ['Who is the usher in my program?', 'A function of the grid. It takes row and column, and gives back the cell.'],
        ['What do I call it?', '**`operator()`**, so that I can write `g(1, 2)`. For a single index there is **`operator[]`**, as in vector.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-ope-grid', caption: 'Images, game boards and matrices are stored like this.' },
    { t: 'syntax', id: 'index', title: 'Hand back the cell, not its value' },
    {
      t: 'recipe',
      title: 'How to write them, and why with &',
      steps: [
        ['`operator[]` takes one place, `operator()` as many as you like.', 'So a grid with row and column uses the round ones.'],
        ['Work out the position inside.', 'Every caller is then right, or none is.'],
        ['Return a **reference**, `int&`.', 'With it, `g(1, 2) = 7` writes into the grid itself.'],
        ['Add a second one that is `const`.', 'A grid that must not change can still be read.'],
      ],
    },
    {
      t: 'lab',
      id: 'adder',
      title: 'An object you can call',
      ask: {
        q: 'What is printed?',
        options: ['1 2 3', '1 3 6', '6 6 6'],
        miss: ['That is what came in. The object adds them up.', '', 'Each sum is stored as it was at that moment.'],
        answer: 1,
        why: 'The object keeps its sum between the calls. A function alone could not do that so simply.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Call an object three times, and let it remember.',
      lab: 'adder',
      rows: [
        { do: 'The object is made. Its sum is 0.', now: { sum: '0' } },
        { do: 'add(1) looks like a function call. It adds 1 to the sum and gives it back.', now: { x: '1', sum: '1' } },
        { do: 'add(2): the sum is still there from before.', now: { x: '2', sum: '3' } },
        { do: 'add(3).', now: { x: '3', sum: '6' } },
        { do: 'Three calls, one line.', out: '1 3 6' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A wider hall',
          ask: 'A grid has 10 columns. Which place in memory is row 3, column 4?',
          work: ['Three whole rows come before it: 3 × 10 = 30.', 'Then 4 more in its own row.'],
          answer: '34.',
        },
        {
          title: 'Why the &?',
          ask: '`int& operator()(int r, int c)` returns a reference. What goes wrong with `g(1, 2) = 5;` if the & is missing?',
          work: ['Without &, the function returns a copy of the number.', 'A copy that nobody keeps can’t be assigned to.', 'With &, it is the cell itself.'],
          answer: 'It does not compile.',
        },
        {
          title: 'The last cell',
          ask: 'Which number has the cell at the bottom right?',
          algo: 'pl-cpp-ope-grid',
          input: { r: '2', c: '3' },
          answer: '2 × 4 + 3 = 11, the last of 12.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Pictures and game boards', 'One long vector inside, rows and columns outside.'],
        ['Lambdas', 'A lambda **is** such an object. The compiler writes its class for you.'],
        ['In the library', '`v[i]`, `m[key]` and `std::greater<int>()` are all calls of this kind.'],
      ],
      avoid: [
        'The call does something other than reading a place or working something out. A name says more.',
      ],
    },
    { t: 'breakit', id: 'by-value', title: 'Write into the row', say: 'It should print 5.' },
    {
      t: 'recap',
      mistakes: [
        ['Returning a reference to a local variable from `[]`.', 'Undefined behaviour when it is read.', 'Return a reference to the stored item.'],
        ['Writing only the version without `const`.', 'A `const` grid can’t even be read.', 'Write both.'],
      ],
      points: [
        '`[ ]` and `( )` are functions you can write.',
        'Return a reference if the caller may write.',
        'An object with `( )` can remember things between calls.',
      ],
    },
    { t: 'arrange', id: 'grid', title: 'A small grid', goal: 'Write to row 1, column 0 of a grid with 3 columns. It prints 0 0 0 7 0 0.' },
    {
      t: 'make',
      id: 'from-the-end',
      title: 'Count from the end',
      task: 'Read `n` and n numbers, then places until the input ends. Write `operator[]` so that **negative places count from the end**: -1 is the last item. Print each item asked for.',
      tests: [
        { input: '4\n10 20 30 40\n0 -1 -4 2\n', output: '10\n40\n10\n30\n' },
        { input: '1\n5\n-1 0\n', output: '5\n5\n' },
        { input: '3\n7 8 9\n-2\n', output: '8\n' },
      ],
      hints: ['When `i` is negative, add the size to it.', 'With 4 items, -1 becomes 3. That is the last place.', '`if (i < 0) i += v.size();`'],
      slips: [
        { id: 'mirrored', out: ['10\n20\n10\n30\n', '5\n5\n', '9\n'], say: '-1 gave the second item. You only dropped the minus; the count should start at the end.' },
        { id: 'first-for-all', out: ['10\n10\n10\n30\n', '5\n5\n', '7\n'], say: 'Every negative place gives the first item. Each of them needs its own.' },
      ],
    },
    { t: 'check', ids: ['ope-in-ref', 'ope-in-pair', 'ope-in-call'] },
  ],
}

export const pages: Page[] = [plus, print, compare, index]
