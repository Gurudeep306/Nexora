import type { Page } from '@/learn/types'

/* Templates: the shared words. The C++ is in in/cpp.ts. */

const functions: Page = {
  id: 'functions',
  title: 'One text, many types',
  summary: 'The compiler writes the rest for you.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-tem-make', caption: 'Add char at the end. What does the compiler write then?' },
    { t: 'syntax', id: 'function', title: 'T stands for a type' },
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
    { t: 'breakit', id: 'two-types', title: 'The larger one', say: 'It should print 3.' },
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
      title: 'Why templates live in headers',
      blocks: [
        {
          t: 'md',
          md: `To fill in a template, the compiler must see its **whole body**. So templates are written in header files, not in a .cpp file. If the body is hidden in another .cpp file, the linker reports an *undefined reference*.

Many types mean many functions, and so a larger program and longer compile times. Code that does not depend on T is better kept outside the template.

\`auto\` in a parameter is a short form: \`void show(const auto& x)\` is a template too.

Read more: Meyers, *Effective Modern C++*, Item 1, and *Effective C++*, Item 44. [eel.is/c++draft/temp](https://eel.is/c++draft/temp).`,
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
    { t: 'viz', algo: 'pl-cpp-tem-last' },
    { t: 'syntax', id: 'class', title: 'A type and a number' },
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
    { t: 'breakit', id: 'other-size', title: 'Copy a block', say: 'It should print 7.' },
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
    { t: 'viz', algo: 'pl-cpp-tem-check', caption: 'Now try Point.' },
    { t: 'syntax', id: 'concept', title: 'Name it, then ask for it' },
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
    { t: 'breakit', id: 'half', title: 'Half of it', say: 'It should print 3 and then 2.5.' },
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
    { t: 'viz', algo: 'pl-cpp-tem-power' },
    { t: 'syntax', id: 'constexpr', title: 'Ask the compiler' },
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
    { t: 'breakit', id: 'late', title: 'The square of 5', say: 'It should print 25.' },
    { t: 'arrange', id: 'gcd', title: 'Test it while compiling', goal: 'gcd finds the largest number that divides both. The compiler checks it once, then main prints 6.' },
    {
      t: 'make',
      id: 'prime',
      title: 'Prime or not',
      task: 'Write `constexpr bool prime(int n)`. main prints `yes` or `no` for each number it reads.',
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
