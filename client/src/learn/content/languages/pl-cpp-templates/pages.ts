import type { Page } from '@/learn/types'

/* Templates: the shared words. The C++ is in in/cpp.ts. */

const functions: Page = {
  id: 'functions',
  title: 'One text, many types',
  summary: 'The compiler writes the rest for you.',
  blocks: [
    {
      t: 'start',
      title: 'Why you write it once for every type',
      scene: 'With one biscuit cutter you cut stars from any dough: vanilla, chocolate, ginger. The shape is made once, the dough can be anything.',
      before: 'Without it, you write `larger` for int, again for double, and again for string.',
      trouble: 'Three texts that differ in one word. A mistake in one has to be mended in all.',
      idea: 'Leave the type **open**, and call it T. The compiler fills it in for each type you use.',
      like: [
        ['star', 'The cutter', 'the **template**'],
        ['food', 'The dough', 'the type T'],
        ['sparkles', 'A star of chocolate', 'the function made for one type'],
      ],
      but: 'A cutter works on any dough. A template compiles only for types that can do what its lines ask for.',
      terms: [
        ['Template', 'A pattern with an open type. The compiler makes real functions from it.'],
        ['Instantiate', 'To fill in the type and make the real function.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-tem-story-cutter', caption: 'Take four doughs. How many cutters does each way need?' },
    {
      t: 'reason',
      steps: [
        ['I have `larger` for int. Now I need it for double. What do I do?', 'I copy it and change one word. That works, and it is where the trouble starts.'],
        ['What is the trouble?', 'A mistake in the first one is now in the second one too. After five types, I mend it five times.'],
        ['What is really different in the copies?', 'Only the type. The shape of the function is the same, like the shape of the star.'],
        ['So what would I like to write?', 'The shape, with a gap where the type stood. Someone else should fill the gap.'],
        ['Who can fill it, and when?', 'The compiler. At the call `larger(3, 8)` it sees two ints, so it knows what belongs in the gap.'],
        ['What do I call the gap, and the whole thing?', 'The gap is usually T. The function with the gap is a **template**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-tem-make', caption: 'Add char at the end. What does the compiler write then?' },
    { t: 'syntax', id: 'function', title: 'T stands for a type' },
    {
      t: 'recipe',
      title: 'How to write one, and why each step is there',
      steps: [
        ['Write it for one type first, and test it.', 'Mistakes are easier to see there.'],
        ['Put `template <typename T>` above it.', 'It says: T stands for a type that will come later.'],
        ['Replace the type by T where it may change.', 'A count stays an int, even if the items are strings.'],
        ['Call it as usual: `larger(3, 8)`.', 'The compiler reads the type from the arguments.'],
      ],
    },
    {
      t: 'lab',
      id: 'static',
      title: 'Who is counting?',
      ask: {
        q: 'count<int> is called twice, then count<double> once. What is printed?',
        options: ['1 2 3', '1 2 1', '1 1 1'],
        miss: ['That would be one function for all. There are two.', '', 'A static n keeps its value until the next call.'],
        answer: 1,
        why: 'count<int> and count<double> are two functions, so each has its own n.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Two calls for int, one for double. Who shares a counter?',
      lab: 'static',
      rows: [
        { do: '`count<int>()` is needed, so the compiler makes it. It has an n of its own.', now: { n: '1' } },
        { do: '`count<int>()` again: the same function, and the same n.', now: { n: '2' } },
        { do: '`count<double>()` is another function. Its n starts afresh.', now: { n: '1' } },
        { do: 'Three calls, one line.', out: '1 2 1' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'How many functions?',
          ask: '`larger(1, 2); larger(2.5, 1.0); larger(7, 4);` How many functions does the compiler write?',
          work: ['1 and 2 are ints: larger<int> is written.', '2.5 and 1.0 are doubles: larger<double>.', '7 and 4 are ints again, and that one exists.'],
          answer: 'Two.',
        },
        {
          title: 'What must T be able to do?',
          ask: 'The body says `return a < b ? b : a;`. A class Point has no `<`. What happens with `larger(p, q)`?',
          work: ['T becomes Point.', 'The compiler comes to the line a < b, and there is no < for points.', 'Give Point an `operator<`, and it works.'],
          answer: 'It does not compile.',
        },
        {
          title: 'The same type, four times',
          ask: 'Four calls, all with double. How many functions are written?',
          algo: 'pl-cpp-tem-make',
          input: { s: 'double double double double' },
          answer: 'One. The other three calls use it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['In the library', '`std::max`, `std::swap` and `std::sort` are templates.'],
        ['Tools for any container', 'Printing, searching, adding up: written once.'],
        ['No price while running', 'Each type gets a function made to measure, as if you had written it by hand.'],
      ],
      avoid: [
        'You need it for one type only. A plain function is easier to read and has clearer messages.',
        'The code differs from type to type. Then write separate functions with one name.',
      ],
    },
    { t: 'breakit', id: 'two-types', title: 'The larger one', say: 'It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Leaving out what can’t be guessed: `make()` for `T make()`.', 'It does not compile: no argument shows the type.', 'Write it: `make<int>()`.'],
        ['Using T for something only some types can do.', 'The error appears at the first type that can’t.', 'Say what you need: that is the page on concepts.'],
      ],
      points: [
        'A template is a pattern, not yet a function.',
        'For each type used, the compiler makes one function.',
        'The type is read from the arguments, or written in `< >`.',
      ],
    },
    { t: 'arrange', id: 'show', title: 'Show any vector', goal: 'One function prints a vector of ints, and then a vector of strings.' },
    {
      t: 'make',
      id: 'largest',
      title: 'The largest of anything',
      task: 'Write `largest` as a template. It gets a vector with at least one item and returns the largest. main uses it for int, double and std::string.',
      tests: [
        { input: 'int 4 9 2\n', output: '9\n' },
        { input: 'word pear fig plum\n', output: 'plum\n' },
        { input: 'double 0.25 1.5\n', output: '1.5\n' },
        { input: 'int -5 -2 -9\n', output: '-2\n' },
      ],
      hints: ['`template <typename T>` goes on the line above the function.', 'Start with the first item: `T best = v[0];`', 'You need only `<` or `>`, and int, double and string all have it.'],
      slips: [
        { id: 'from-zero', out: ['9\n', 'plum\n', '1.5\n', '0\n'], say: 'Look at the last test: 0 is not even in the list. What does `T best{};` start with?' },
        { id: 'smallest', out: ['2\n', 'fig\n', '0.25\n', '-9\n'], say: 'This is the smallest one. Check which way your comparison points.' },
      ],
    },
    { t: 'check', ids: ['tem-fu-when', 'tem-fu-count', 'tem-fu-deduce'] },
    {
      t: 'deeper',
      title: 'Templates in headers, and one type that is special',
      blocks: [
        {
          t: 'md',
          md: `To fill in a template, the compiler must see its **whole body**. So templates are written in header files, not in a .cpp file. If the body is hidden in another .cpp file, the linker reports an *undefined reference*.

Many types mean many functions, and so a larger program and longer compile times. Code that does not depend on T is better kept outside the template.

\`auto\` in a parameter is a short form: \`void show(const auto& x)\` is a template too.

Read more: Meyers, *Effective Modern C++*, Item 1, and *Effective C++*, Item 44. [eel.is/c++draft/temp](https://eel.is/c++draft/temp).`,
        },
        { t: 'md', md: 'One type may need a text of its own. `template <>` and then `name<int>()` is a version for int alone. It is called a **specialisation**, and it goes before the general one.' },
          {
            t: 'lab',
            id: 'special',
            title: 'One type is special',
            ask: {
              q: 'name<int> has a version of its own. What is printed for int, then for long?',
              options: ['int int', 'int something', 'something something'],
              miss: ['long is another type, even where it has the same size.', '', 'For int, the special version goes first.'],
              answer: 1,
              why: 'A specialisation fits exactly one type. All others use the general text.',
            },
          },
      ],
    },
  ],
}

const classes: Page = {
  id: 'classes',
  title: 'Classes for any type',
  summary: 'This is how vector is made.',
  blocks: [
    {
      t: 'start',
      title: 'Why a container needn’t know what it holds',
      scene: 'A factory makes egg boxes and chocolate boxes. The machine is the same. You only set two things: what goes in, and how many places.',
      before: 'Without it, you write a class for a list of ints, and one more for each other type.',
      trouble: 'The logic is the same in all of them, and so is every mistake.',
      idea: 'Leave the type **and the number** open in the class. Both are filled in when you use it.',
      like: [
        ['factory', 'The machine', 'the class template'],
        ['boxes', 'What goes in', 'the type `T`'],
        ['grid', 'How many places', 'the number `N`'],
      ],
      but: 'The machine can be set again tomorrow. Here T and N are fixed when the program is compiled.',
      terms: [
        ['Class template', 'A pattern for classes. `Block<int, 4>` is a class made from it.'],
        ['Template parameter', 'What is left open in the pattern: a type or a number.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-tem-story-factory', caption: 'Turn one knob. Is it still the same kind of box?' },
    {
      t: 'reason',
      steps: [
        ['Does a list of ints work differently from a list of texts?', 'No. Add, look up, count: all of that is the same.'],
        ['So what is different?', 'What lies in the places. And for a fixed box, how many places there are.'],
        ['For a function I left the type open. Can I do that here?', 'Yes, for the whole class: `T data[N]`. Both T and N are gaps.'],
        ['Can the compiler guess them from a call?', 'Mostly not: an empty box shows nothing. So I write them: `Block<int, 4>`.'],
        ['Is a box for 4 the same as a box for 5?', 'No. The number is part of the type, so they are two classes with two sizes.'],
        ['Have I seen this before?', 'All the time: `std::vector<int>`. Vector is a **class template**, and int fills its gap.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-tem-last' },
    { t: 'syntax', id: 'class', title: 'A type and a number' },
    {
      t: 'recipe',
      title: 'How to write one, and why each step is there',
      steps: [
        ['Write `template <typename T, int N>` above the class.', 'Both names can be used inside.'],
        ['Use T for the items and N for the size.', '`T data[N]` lies in the object itself, with no extra block.'],
        ['Write the functions inside the class.', 'The compiler must see their bodies to fill in T.'],
        ['Use it with both filled in: `Block<int, 4> b;`.', 'That makes a class of its own, with its own size.'],
      ],
    },
    {
      t: 'lab',
      id: 'sizes',
      title: 'How large is it?',
      ask: {
        q: 'Block<T, N> has one member, T data[N]. How large are Block<int, 4> and Block<char, 4>?',
        options: ['16 and 4', '16 and 16', '4 and 4'],
        miss: ['', 'A char takes one byte, not four.', 'That is the number of items. An int takes 4 bytes.'],
        answer: 0,
        why: 'Each is a type of its own, with its own size: 4 × 4 bytes and 4 × 1 byte.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'How many bytes are four ints, and four chars?',
      lab: 'sizes',
      rows: [
        { do: '`Block<int, 4>`: the compiler puts in int and 4. The member is `int data[4]`.' },
        { do: 'An int has 4 bytes here: 4 × 4 = 16.' },
        { do: '`Block<char, 4>` is another class, with `char data[4]`.' },
        { do: 'A char always has 1 byte: 4 × 1 = 4.', out: '16 and 4' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A week of temperatures',
          ask: 'One temperature for each day of a week, each a double. What do you write in `Block<…>`, and how many bytes is it?',
          work: ['The type of one value comes first: double.', 'Then how many: 7.', 'A double has 8 bytes here: 7 × 8.'],
          answer: '`Block<double, 7>`, with 56 bytes.',
        },
        {
          title: 'Read the type',
          ask: 'What is `std::array<std::vector<int>, 7>`?',
          work: ['From the inside: vector<int> is a list of ints.', 'array<…, 7> has seven of what stands before the comma.'],
          answer: 'Seven lists of ints, for example one for each day.',
        },
        {
          title: 'A smaller box',
          ask: 'N is 2 now, and five values come. Which two are left at the end?',
          algo: 'pl-cpp-tem-last',
          input: { a: '4 8 1 6 9', n: '2' },
          answer: 'The last two, 6 and 9. The others were overwritten.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every container', '`std::vector<int>`, `std::map<std::string, int>`.'],
        ['Fixed sizes', '`std::array<int, 3>` has the 3 in its type.'],
        ['Boxes for one value', '`std::optional<T>` and `std::unique_ptr<T>`.'],
      ],
      avoid: [
        'The number is known only when the program runs. Take a `std::vector`.',
        'Only one type will ever go in. An ordinary class is enough.',
      ],
    },
    { t: 'breakit', id: 'other-size', title: 'Copy a block', say: 'It should print 7.' },
    {
      t: 'recap',
      mistakes: [
        ['Reading N from the keyboard.', 'It does not compile: N must be known before the program runs.', 'Use a vector.'],
        ['Putting the functions into a .cpp file.', 'The linker reports an undefined reference.', 'Keep them in the header.'],
      ],
      points: [
        '`Block<int, 3>` and `Block<int, 4>` are two different types.',
        'Type and number are filled in while compiling.',
        'This is how vector, map and array are made.',
      ],
    },
    {
      t: 'make',
      id: 'recent',
      title: 'The last three',
      task: 'Finish `Last<T, N>`. push keeps only the last N values. items gives them back, oldest first. main asks for the last 3 words.',
      tests: [
        { input: 'a b c d e\n', output: 'c d e\n' },
        { input: 'x y\n', output: 'x y\n' },
        { input: 'one two three four\n', output: 'two three four\n' },
      ],
      hints: ['Count all pushes: `data[count % N] = x; count++;`', 'The oldest one still there has the number `count - N`, or 0 if fewer came.', 'In items, go from that number up to count, and read `data[i % N]`.'],
      slips: [
        { id: 'slot-order', out: ['d e c\n', 'x y\n', 'four two three\n'], say: 'The right words, in the order of the places. Which place holds the oldest one?' },
        { id: 'first-ones', out: ['a b c\n', 'x y\n', 'one two three\n'], say: 'These are the first three. When all places are full, a new value has to replace the oldest.' },
      ],
    },
    { t: 'check', ids: ['tem-cl-same', 'tem-cl-size', 'tem-cl-need'] },
    {
      t: 'deeper',
      title: 'Only what you use',
      blocks: [
        {
          t: 'md',
          md: `The compiler writes a member function of a class template only when somebody **calls** it. So a \`std::vector<Point>\` is fine without \`<\` for Point, as long as nobody sorts it. The other side: a mistake in a function that is never called may stay hidden.

Since C++17 the type can often be left out: \`std::vector v = {1, 2, 3};\` is a \`std::vector<int>\`.

A template parameter may have a default. \`std::vector<int>\` is short for \`std::vector<int, std::allocator<int>>\`.

Read more: Stroustrup, *A Tour of C++*, the chapter on templates. C++ Core Guidelines [T.1](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rt-raise).`,
        },
      ],
    },
  ],
}

const concepts: Page = {
  id: 'concepts',
  title: 'Concepts',
  summary: 'Say what a type has to be able to do.',
  blocks: [
    {
      t: 'start',
      title: 'Why a template should say what it needs',
      scene: 'At a fairground ride stands a sign: at least 120 cm. You see at the entrance whether you may go in, not halfway through the ride.',
      before: 'Without a sign, a template takes any type and tries.',
      trouble: 'If it doesn’t fit, the error comes from deep inside, in code you have never seen.',
      idea: 'Write the condition **at the entrance**. The compiler checks it at the call and says what is missing.',
      like: [
        ['ruler', 'The sign: at least 120 cm', 'the **concept**'],
        ['person', 'A guest', 'the type'],
        ['ticket', 'You may ride, or you may not', 'it compiles, or a clear message'],
      ],
      but: 'A sign can’t tell whether you will enjoy it. A concept checks that the lines compile, not that they make sense.',
      terms: [
        ['Concept', 'A condition on a type, with a name. It is true or false while compiling.'],
        ['Requires', 'The word behind which you list what a type must be able to do.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-tem-story-ride', caption: 'Try 119, then 120.' },
    {
      t: 'reason',
      steps: [
        ['My template needs `<`. Where does that stand?', 'Nowhere. Somebody finds out by passing a type that can’t do it.'],
        ['What do they get to see?', 'An error from inside my code, about a line they never wrote. Like "Bar error 7".'],
        ['When would they like to know?', 'Before they queue. At the call, with a sentence that says what is missing.'],
        ['So what do I put at the entrance?', 'A sign: only types that can be compared. A condition with a name.'],
        ['How does the compiler check such a sign?', 'It tries the lines I listed. If they compile for the type, the answer is yes.'],
        ['What is the sign called?', 'A **concept**. `requires` lists what must work, and its name goes where `typename` stood.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-tem-check', caption: 'Now try Point.' },
    { t: 'syntax', id: 'concept', title: 'Name it, then ask for it' },
    {
      t: 'recipe',
      title: 'How to ask for it, and why each step is there',
      steps: [
        ['Look for a ready one: `std::integral`, `std::floating_point`.', 'They are tested, and every reader knows them.'],
        ['If there is none, write your own with `requires`.', 'List the lines that must compile for the type.'],
        ['Put its name where `typename` stood.', 'Now the condition is part of the function.'],
        ['Write a second function for the others.', 'The compiler takes the one whose condition fits best.'],
      ],
    },
    {
      t: 'lab',
      id: 'pick',
      title: 'Three functions, one name',
      ask: {
        q: 'show is called with 3, with \'a\' and with 2.5. What is printed?',
        options: ['whole other fraction', 'other other fraction', 'whole whole fraction'],
        miss: ['Try to add 1 to a char: it behaves like a number.', 'std::integral is made for ints.', ''],
        answer: 2,
        why: 'A char is a small whole number for C++, so std::integral says yes to it too.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Three functions called show. Which one takes which value?',
      lab: 'pick',
      rows: [
        { do: 'show(3): an int is a whole number, so `std::integral` says yes. "whole" fits better than "other".' },
        { do: 'show(\'a\'): a char is also a whole number for C++. "whole" again.' },
        { do: 'show(2.5): `std::integral` says no, `std::floating_point` says yes.' },
        { do: '"other" was never needed.', out: 'whole whole fraction' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which one is taken?',
          ask: 'There is `show(std::integral auto x)` and `show(auto x)`. Which one is called for 5, and which for "hi"?',
          work: ['5 is an int, so both fit.', 'The one with the condition fits more closely, so it is taken.', '"hi" is no whole number: only the second one fits.'],
          answer: 'The first for 5, the second for "hi".',
        },
        {
          title: 'Too strict',
          ask: 'A function adds up a list, and asks for `std::integral`. Someone wants to add prices such as 2.5. What is wrong?',
          work: ['The body only needs `+`.', '2.5 can be added, but it isn’t integral.', 'Ask for what the body uses, and doubles may come in.'],
          answer: 'The sign, not the prices.',
        },
        {
          title: 'Text and points',
          ask: 'Can two strings be added and compared? And two points of our class Point?',
          algo: 'pl-cpp-tem-check',
          input: { s: 'string Point' },
          answer: 'Strings can do both. Our Point is turned away.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The library since C++20', '`std::ranges::sort` asks for something that can be sorted, and says so if it can’t.'],
        ['Several versions', 'Numbers are doubled, everything else is written twice.'],
        ['Reading other people’s code', 'The condition tells you what may go in.'],
      ],
      avoid: [
        'The function should take any type at all. Then ask for nothing.',
        'Your compiler is older than C++20. A `static_assert` in the body gives a clear message too.',
      ],
    },
    { t: 'breakit', id: 'half', title: 'Half of it', say: 'It should print 3 and then 2.5.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking for one exact type when several would do.', '`long` is refused, though it would work.', 'Ask for what the type can do, not for its name.'],
        ['Asking for more than the body uses.', 'Types are turned away without need.', 'List only the lines you really use.'],
      ],
      points: [
        'A concept is a yes or no about a type.',
        'The error appears at your call, in one line.',
        'With several functions, the one with the closest condition is taken.',
      ],
    },
    {
      t: 'make',
      id: 'twice',
      title: 'Twice, whatever it is',
      task: 'Write `twice`. A number is doubled. Anything else is written two times, with a space between.',
      tests: [
        { input: 'int 7\n', output: '14\n' },
        { input: 'word tea\n', output: 'tea tea\n' },
        { input: 'double 2.5\n', output: '5\n' },
      ],
      hints: ['Two templates may have the same name, if their concepts differ.', 'For numbers: `requires std::integral<T> || std::floating_point<T>`.', 'Or use one template and ask inside: `if constexpr (std::is_arithmetic_v<T>)`.'],
      slips: [
        { id: 'glued', out: ['14\n', 'teatea\n', '5\n'], say: '`x + x` works for numbers. For a string it glues, with no space. This type needs a way of its own.' },
        { id: 'all-written', out: ['7 7\n', 'tea tea\n', '2.5 2.5\n'], say: 'Numbers are written twice, not doubled. How can the function find out that T is a number?' },
      ],
    },
    { t: 'check', ids: ['tem-co-why', 'tem-co-most', 'tem-co-std'] },
    {
      t: 'deeper',
      title: 'Before concepts, and after',
      blocks: [
        {
          t: 'md',
          md: `Without a concept, a wrong type is found deep **inside** the template, and the error shows code you did not write. With one, the error is at your call.

A concept checks only that the lines compile. That \`+\` really adds, and that \`<\` is a proper order, is a promise the compiler cannot test.

The library brings many: \`std::integral\`, \`std::same_as\`, \`std::totally_ordered\` in \`<concepts>\`, and \`std::ranges::range\` in \`<ranges>\`. Look there before you write your own.

Read more: C++ Core Guidelines [T.10](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rt-concepts) and [T.11](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rt-std-concepts). Meyers, *Effective C++*, Item 41.`,
        },
      ],
    },
  ],
}

const early: Page = {
  id: 'constexpr',
  title: 'Done while compiling',
  summary: 'The fastest work is already done.',
  blocks: [
    {
      t: 'start',
      title: 'Why work can be done beforehand',
      scene: 'For a party, the food is cooked the evening before. When the guests come, it only has to be carried in. Nobody waits.',
      before: 'A value that never changes is worked out again each time the program starts.',
      trouble: 'And a mistake in it shows up only when somebody runs that part.',
      idea: 'Let the **compiler** work it out. The finished program has only the result.',
      like: [
        ['clock', 'The evening before', 'while compiling'],
        ['food', 'The finished dish', 'the result, stored in the program'],
        ['people', 'The guests arrive', 'the program runs'],
      ],
      but: 'Food goes cold. A result from the compiler stays right for as long as the program does.',
      terms: [
        ['`constexpr`', 'On a variable: known while compiling. On a function: may be run by the compiler.'],
        ['`static_assert`', 'A check by the compiler. If it is false, there is no program.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-tem-story-party', caption: 'More guests, more waiting. But only one of the two ways.' },
    {
      t: 'reason',
      steps: [
        ['What do I have to know to cook the evening before?', 'What the guests will eat. If I know that, nobody has to wait.'],
        ['Which values in a program are known so early?', 'Those that stand in the text itself: `square(5)`. Not what the user will type.'],
        ['Who could work them out before the program runs?', 'The compiler. It reads the function anyway, so it can also run it.'],
        ['What else do I gain, besides time?', 'I can taste beforehand. If a result is wrong, there is no program at all.'],
        ['How do I ask for it?', 'With **`constexpr`** before the variable. Before the function, it says that the compiler may run it.'],
        ['And how do I taste?', '`static_assert(square(5) == 25);` It costs nothing when the program runs.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-tem-power' },
    { t: 'syntax', id: 'constexpr', title: 'Ask the compiler' },
    {
      t: 'recipe',
      title: 'How to use it, and why each step is there',
      steps: [
        ['Write `constexpr` before the function.', 'It allows the compiler to run it. The body stays as it was.'],
        ['Store the result in a `constexpr` variable.', 'This makes sure that it is done while compiling.'],
        ['Give only values that are known by then.', 'The compiler can’t wait for the keyboard.'],
        ['Test it with `static_assert`.', 'A wrong result stops the build, long before a user sees it.'],
      ],
    },
    {
      t: 'lab',
      id: 'early-late',
      title: 'Early and late',
      ask: {
        q: 'seats gives 4 places for each row. It is used for a size, and for a number that changes. What is printed?',
        options: ['12 24', '3 24', 'It does not compile'],
        miss: ['', '3 is the number of rows. The size of bus is what seats makes of it.', 'The size is known in time: the compiler runs seats(3) itself.'],
        answer: 0,
        why: 'seats(3) runs while compiling, or it could not be a size. seats(rows) runs later, like any function.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'One function, used by the compiler and by the running program.',
      lab: 'early-late',
      rows: [
        { do: 'While compiling: the size of bus is `seats(3)`. The compiler runs the function and writes 12 there.' },
        { do: 'Still while compiling: `static_assert` checks that it is 12. It is, so there is a program.' },
        { do: 'Now the program runs. rows starts at 5 and goes up by one.', now: { rows: '6' } },
        { do: '`seats(rows)` is an ordinary call: 6 × 4 = 24.', out: '12 24' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'When is it worked out?',
          ask: '`constexpr int a = square(4); int n; std::cin >> n; int b = square(n);` When is each one worked out?',
          work: ['4 stands in the text, and a is constexpr.', 'n is known only when the user has typed it.', 'It is the same function both times.'],
          answer: 'a while compiling, b while the program runs.',
        },
        {
          title: 'A size from a function',
          ask: 'Does `int seats[square(3)];` compile, if square is constexpr? And without constexpr?',
          work: ['The size of an array must be known while compiling.', 'constexpr lets the compiler run square there.', 'Some compilers allow the other one as an extra of their own.'],
          answer: 'With it, yes: 9 places. Without it, not in standard C++.',
        },
        {
          title: 'To the power of 0',
          ask: 'e is 0. How many times does the function call itself?',
          algo: 'pl-cpp-tem-power',
          input: { b: '7', e: '0' },
          answer: 'Never. The very first call gives 1.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Sizes and limits', '`std::array<int, square(5)>` needs its number while compiling.'],
        ['Tables', 'Square roots or check sums, worked out once by the compiler.'],
        ['Tests that cost nothing', 'They run with each build and are not in the finished program.'],
      ],
      avoid: [
        'The value comes from a file or from the user. Then it is an ordinary function.',
        'The calculation is huge. Everybody who builds the program waits for it each time.',
      ],
    },
    { t: 'breakit', id: 'late', title: 'The square of 5', say: 'It should print 25.' },
    {
      t: 'recap',
      mistakes: [
        ['Taking `const` for the same thing.', 'A `const` may get its value at run time, and then can’t be a size.', 'Write `constexpr`.'],
        ['Thinking a `constexpr` function always runs early.', 'With run-time values it runs like any other.', 'Store it in a `constexpr` variable.'],
      ],
      points: [
        'The compiler can run functions and keep the results.',
        '`constexpr` on a function means "may", on a variable "must".',
        '`static_assert` tests without running the program.',
      ],
    },
    { t: 'arrange', id: 'gcd', title: 'Test it while compiling', goal: 'gcd finds the largest number that divides both. The compiler checks it once, then main prints 6.' },
    {
      t: 'make',
      id: 'prime',
      title: 'Prime or not',
      task: 'Write `constexpr bool prime(int n)`. main prints `yes` or `no` for each number it reads. The `static_assert` below it lets **the compiler** call prime as well, so leave the `constexpr` there.',
      tests: [
        { input: '7 8 9 1 2\n', output: 'yes no no no yes\n' },
        { input: '25 97\n', output: 'no yes\n' },
        { input: '0 3 49\n', output: 'no yes no\n' },
      ],
      hints: ['Numbers below 2 are not prime.', 'Try d = 2, 3, 4 and so on. If `n % d == 0`, it is not prime.', 'You may stop when `d * d > n`.'],
      slips: [
        { id: 'one-too', out: ['yes no no yes yes\n', 'no yes\n', 'yes yes no\n'], say: '0 and 1 are called prime. No d is tried for them, so they need a test of their own.' },
        { id: 'squares', out: ['yes no yes no yes\n', 'yes yes\n', 'no yes yes\n'], say: '9, 25 and 49 are called prime. Does your loop still try d when d * d is exactly n?' },
      ],
    },
    { t: 'check', ids: ['tem-ce-if', 'tem-ce-may', 'tem-ce-assert'] },
    {
      t: 'deeper',
      title: 'may, must, and never',
      blocks: [
        {
          t: 'md',
          md: `\`constexpr\` on a function means it **may** run while compiling. With arguments that are known only at run time, it is an ordinary function. \`consteval\` means it **must** run while compiling.

A constexpr function that would do something undefined, such as reading outside an array, does not compile when the compiler runs it. So \`static_assert\` tests also catch bugs of that kind.

Before C++11, people did this with recursive templates. You will still meet \`Factorial<5>::value\` in old code.

Read more: Meyers, *Effective Modern C++*, Item 15. C++ Core Guidelines [Con.5](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rconst-constexpr) and [Per.11](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rper-Comp).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [functions, classes, concepts, early]
