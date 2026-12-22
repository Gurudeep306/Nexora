import type { Page } from '@/learn/types'

/* Inheritance: the shared words. The C++ is in in/cpp.ts. */

const derive: Page = {
  id: 'derive',
  title: 'A Dog is an Animal',
  summary: 'Start from a class that exists, and add what is new.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-inh-inside', caption: 'Animal is the base class, Dog the derived class.' },
    { t: 'syntax', id: 'derive', title: 'A colon, and public' },
    {
      t: 'lab',
      id: 'both',
      title: 'Old and new together',
      ask: {
        q: 'What is printed?',
        options: ['Rex 4 1', 'Rex 3 1', 'It does not compile: Dog has no birthday'],
        miss: ['', 'He had a birthday, so he is 4.', 'It was inherited: a Dog has it too.'],
        answer: 0,
        why: 'birthday comes with the Animal part. learn is the new function of Dog.',
      },
    },
    { t: 'breakit', id: 'closed', title: 'Feed the dog', say: 'It should print yum.' },
    { t: 'arrange', id: 'bark', title: 'Make it bark', goal: 'Write Dog, so that a dog can eat and bark. It prints yum, then woof.' },
    {
      t: 'make',
      id: 'savings',
      title: 'An account that grows',
      task: 'Read a start amount and a number of years. Derive `Savings` from `Account`. Its `year()` adds a **tenth of the balance**, in whole rupees. Print the balance after each year.',
      tests: [
        { input: '100 3\n', output: '110\n121\n133\n' },
        { input: '50 1\n', output: '55\n' },
        { input: '9 2\n', output: '9\n9\n' },
      ],
      hints: ['`class Savings : public Account`', '`using Account::Account;` takes over the constructors.', 'year uses what Account offers: `add(get() / 10);`'],
      slips: [
        { id: 'same-each-year', out: ['110\n120\n130\n', '55\n', '9\n9\n'], say: 'The balance grows by the same amount each year. The interest of last year should earn interest too.' },
        { id: 'interest-only', out: ['10\n11\n12\n', '5\n', '0\n0\n'], say: 'You print what was added. The whole balance is asked for.' },
      ],
    },
    { t: 'check', ids: ['inh-de-has', 'inh-de-access', 'inh-de-way'] },
    {
      t: 'deeper',
      title: 'What public means here',
      blocks: [
        {
          t: 'md',
          md: `\`class Dog : public Animal\` says: every Dog **is an** Animal, and everybody may use it as one. Whatever is true for all animals must be true for dogs.

Without the word, a \`class\` inherits privately: Dog uses Animal inside, but nobody outside may know. A \`struct\` inherits publicly. \`protected\` members can be used in derived classes, but not by others; prefer private ones with functions.

Read more: Meyers, *Effective C++*, Item 32: make sure public inheritance models "is-a". Stroustrup, *A Tour of C++*, chapter 5. [eel.is/c++draft/class.derived](https://eel.is/c++draft/class.derived).`,
        },
      ],
    },
  ],
}

const order: Page = {
  id: 'order',
  title: 'Base first',
  summary: 'Who fills the base part, and when.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-inh-order', caption: 'A house: foundation first, roof last. And the roof comes off first.' },
    { t: 'syntax', id: 'base-ctor', title: 'Hand the values down' },
    {
      t: 'lab',
      id: 'three-levels',
      title: 'Three levels',
      ask: {
        q: 'Puppy is a Dog, and Dog is an Animal. In which order do the constructors print?',
        options: ['Puppy Dog Animal', 'Animal Dog Puppy', 'Only Puppy'],
        miss: ['Destructors go that way. Constructors start at the base.', '', 'The Animal and the Dog inside it must be made as well.'],
        answer: 1,
        why: 'Each one waits for its base. Animal has none, so it is the first to finish.',
      },
    },
    { t: 'breakit', id: 'no-base-value', title: 'Name the dog', say: 'It should print Rex.' },
    { t: 'arrange', id: 'constructor', title: 'Write the constructor', goal: 'A Dog gets a name and a number of tricks. It prints: Rex knows 3.' },
    {
      t: 'make',
      id: 'staff',
      title: 'Staff list',
      task: 'Read pairs of name and job until the input ends. `Person` keeps the name. Derive `Worker` with a job, and print `Asha (cook)` for each.',
      tests: [
        { input: 'Asha cook\nRavi driver\n', output: 'Asha (cook)\nRavi (driver)\n' },
        { input: 'Zoya pilot\n', output: 'Zoya (pilot)\n' },
      ],
      hints: ['Worker has one member of its own: job.', 'The name goes to the base in the list: `Person(n)`.', '`Worker(std::string n, std::string j) : Person(n), job(j) {}`'],
      slips: [
        { id: 'nobody', out: ['? (cook)\n? (driver)\n', '? (pilot)\n'], say: 'The names are missing. The base part was made without a name; hand it down in the list.' },
        { id: 'swapped', out: ['cook (Asha)\ndriver (Ravi)\n', 'pilot (Zoya)\n'], say: 'Name and job changed places. Check which argument goes where.' },
      ],
    },
    { t: 'check', ids: ['inh-or-steps', 'inh-or-list', 'inh-or-using'] },
  ],
}

const slicing: Page = {
  id: 'slicing',
  title: 'Slicing',
  summary: 'A copy into the base type keeps only the base part.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-inh-slice', caption: 'The compiler says nothing, because an Animal can be made from an Animal.' },
    { t: 'syntax', id: 'slice', title: 'One sign makes the difference' },
    {
      t: 'lab',
      id: 'sizes',
      title: 'Before and after',
      ask: {
        q: 'An Animal has one int, a Dog has two. An int has 4 bytes. What is printed?',
        options: ['8 8', '8 4', '4 8'],
        miss: ['A Dog has one int more than an Animal.', '', 'It is the other way round: a Dog has more in it.'],
        answer: 1,
        why: 'The Dog has 8 bytes. The copy is an Animal, whatever it was copied from.',
      },
    },
    { t: 'breakit', id: 'gone', title: 'Count the tricks', say: 'It should print 3.' },
    {
      t: 'make',
      id: 'birthday',
      title: 'Happy birthday',
      task: 'Read a name, an age and a number of tricks. Write a free function `birthday` that makes **any Animal** one year older. Call it with the dog, then print all three.',
      tests: [
        { input: 'Rex 3 5\n', output: 'Rex 4 5\n' },
        { input: 'Luna 0 0\n', output: 'Luna 1 0\n' },
        { input: 'Moti 9 1\n', output: 'Moti 10 1\n' },
      ],
      hints: ['The function takes an Animal, and a Dog fits, because it is one.', 'By value, the function would get a cut-off copy.', '`void birthday(Animal& a) { a.age++; }`'],
      slips: [
        { id: 'on-a-slice', out: ['Rex 3 5\n', 'Luna 0 0\n', 'Moti 9 1\n'], say: 'The dog did not get older. The function changed a copy of its Animal part.' },
        { id: 'tricks-lost', out: ['Rex 4 0\n', 'Luna 1 0\n', 'Moti 10 0\n'], say: 'The age is right, but the tricks are gone. The dog went through an Animal, and came back without them.' },
      ],
    },
    { t: 'check', ids: ['inh-sl-lines', 'inh-sl-vector', 'inh-sl-down'] },
    {
      t: 'deeper',
      title: 'How to forbid it',
      blocks: [
        {
          t: 'md',
          md: `A base class that is meant for families should not be copyable from outside. Delete the copy operations, or make the class abstract, as in the next chapter. Then \`Animal a = d;\` no longer compiles.

Read more: C++ Core Guidelines [C.67](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-copy-virtual): a polymorphic class should suppress public copy and move, and [ES.63](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Res-slice): don't slice.`,
        },
      ],
    },
  ],
}

const has: Page = {
  id: 'has-a',
  title: 'Is a, or has a?',
  summary: 'Most of the time a member is the better choice.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-inh-has', caption: 'Say it aloud: "a car is an engine" sounds wrong, and it is wrong.' },
    { t: 'syntax', id: 'has', title: 'A member instead of a base' },
    {
      t: 'lab',
      id: 'too-much',
      title: 'Too much for free',
      ask: {
        q: 'Pile is derived from vector. Someone calls clear(). What is printed?',
        options: ['2', '0', 'It does not compile'],
        miss: ['It would be 2 if clear were not there for everyone.', '', 'clear is public in vector, so it is public here.'],
        answer: 1,
        why: 'With public inheritance, Pile offers everything a vector can do, wanted or not.',
      },
    },
    { t: 'breakit', id: 'square', title: 'A wider square', say: 'It should print 4 x 4.' },
    {
      t: 'make',
      id: 'recent',
      title: 'The last three',
      task: 'Read words. Write a class `Recent` that **has** a container inside and never keeps more than the last three. Print them, oldest first.',
      tests: [
        { input: 'a b c d e\n', output: 'c d e\n' },
        { input: 'one two\n', output: 'one two\n' },
        { input: 'x x y z\n', output: 'x y z\n' },
      ],
      hints: ['A `std::deque` as a private member can lose items at the front.', '`add` puts the word at the back. If there are more than three, the front one goes.', 'Offer only `add` and `show`. Then the rule of three can never be broken.'],
      slips: [
        { id: 'first-three', out: ['a b c \n', 'one two \n', 'x x y \n'], say: 'You kept the first three and turned the later ones away. The oldest one has to make room.' },
        { id: 'keeps-all', out: ['a b c d e \n', 'one two \n', 'x x y z \n'], say: 'Nothing is ever thrown out. After each add, look at the size.' },
      ],
    },
    { t: 'check', ids: ['inh-ha-which', 'inh-ha-square', 'inh-ha-prefer'] },
    {
      t: 'deeper',
      title: 'Why the square is no rectangle',
      blocks: [
        {
          t: 'md',
          md: `In geometry, a square is a rectangle. In code, a rectangle also promises: "set the width, and the height stays". A square cannot keep that promise, so it is not a rectangle *that can change*.

The test is behaviour, not words: can a Square stand in everywhere a Rectangle is used, without a surprise? This is the **Liskov substitution principle**.

Read more: Meyers, *Effective C++*, Items 32 and 38. C++ Core Guidelines [C.120](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rh-domain).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [derive, order, slicing, has]
