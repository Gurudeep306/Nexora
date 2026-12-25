import type { Page } from '@/learn/types'

/* Inheritance: the shared words. The C++ is in in/cpp.ts. */

const derive: Page = {
  id: 'derive',
  title: 'A Dog is an Animal',
  summary: 'Take a class and add what is new.',
  blocks: [
    {
      t: 'start',
      title: 'Why build on what is there',
      scene: 'A lorry driver may drive everything a car driver may, and lorries too. For the new licence, nobody learns to steer all over again.',
      before: 'Without it, you copy the whole class Animal into Dog and add a line.',
      trouble: 'Then every correction has to be made twice, and sooner or later one is forgotten.',
      idea: 'Say that a Dog **is an** Animal. It gets everything an Animal has, and you write only what is new.',
      like: [
        ['card', 'The car licence', 'the **base** class'],
        ['truck', 'The lorry licence', 'the **derived** class'],
        ['plus', 'What is new in it', 'its own members'],
      ],
      but: 'A licence can be taken away. A Dog is an Animal for good: you can’t change the base while the program runs.',
      terms: [
        ['Base class', 'The class you build on, here Animal.'],
        ['Derived class', 'The new class. It contains a whole base object, and more.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-inh-story-licence', caption: 'Lesson 2 changes. See where the old one survives.' },
    {
      t: 'reason',
      steps: [
        ['What does a lorry driver need to know?', 'Everything a car driver knows, and a few things more.'],
        ['Why not write it all into a second course?', 'It is quickly done. But then there are two lessons on braking, and one of them will grow old.'],
        ['What do I really want to write down?', 'Only the difference: "the car course, and also these".'],
        ['Is that right for any two things?', 'Only if one really is a kind of the other. A lorry driver may do all that a car driver may.'],
        ['How do I test that?', 'I say it aloud: "a Dog is an Animal". If the sentence is wrong, so is the idea.'],
        ['How do I write "is an, and also"?', '`class Dog : public Animal`, and then only the new members. That is **inheritance**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-inh-inside', caption: 'Animal is the base class, Dog the derived class.' },
    { t: 'syntax', id: 'derive', title: 'A colon, and public' },
    {
      t: 'recipe',
      title: 'How to derive, and why each step is there',
      steps: [
        ['Ask first: is every Dog an Animal?', 'If the answer is "mostly", take a member instead.'],
        ['Write `class Dog : public Animal`.', '`public` means: everybody may use a Dog as an Animal.'],
        ['Write only the new members.', 'The others are there already.'],
        ['Use the old ones by name: `d.birthday()`.', 'They work on the Animal part of the dog.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'One dog gets older and learns something.',
      lab: 'both',
      rows: [
        { do: 'd has an Animal part, with name and age, and its own part, with tricks.', now: { d: 'Rex, 3 years, 0 tricks' } },
        { do: 'birthday was written in Animal. It adds a year to the Animal part.', now: { d: 'Rex, 4 years, 0 tricks' } },
        { do: 'learn was written in Dog.', now: { d: 'Rex, 4 years, 1 trick' } },
        { do: 'Print old and new members together.', out: 'Rex 4 1' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'What can it do?',
          ask: 'Animal has `eat`. Dog is derived from it and adds `bark`. Which calls work: `d.eat()`, `d.bark()`, `a.bark()`?',
          work: ['d is a Dog, so it has its own bark.', 'It is also an Animal, so it has eat.', 'a is only an Animal. Not every animal barks.'],
          answer: 'The first two.',
        },
        {
          title: 'Say it aloud',
          ask: 'Which of these fit inheritance: Square and Shape, Page and Book, Student and Person?',
          work: ['A square is a shape. Yes.', 'A page is a book? No: a book has pages.', 'A student is a person. Yes.'],
          answer: 'The first and the last.',
        },
        {
          title: 'No tricks yet',
          ask: 'The dog is 9 years old and knows 0 tricks. How many ints lie in the object now?',
          algo: 'pl-cpp-inh-inside',
          input: { a: '9', k: '0' },
          answer: 'Two, as before. A 0 needs its place too.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Errors of the library', '`std::runtime_error` is a `std::exception`, so one `catch` can take both.'],
        ['Files', 'A `std::ofstream` is a `std::ostream`: whatever prints to the screen also prints to it.'],
        ['Windows and buttons', 'Each button is a widget: it has a place, a size and a picture.'],
      ],
      avoid: [
        'You only want to use some code again. Put an object of that class inside as a member.',
        'The base was not made for it, like `std::vector`. Write a class that has a vector.',
      ],
    },
    { t: 'breakit', id: 'closed', title: 'Feed the dog', say: 'It should print yum.' },
    {
      t: 'recap',
      mistakes: [
        ['Reading a private member of the base.', 'It does not compile. The member is there, but locked.', 'Use the public functions of the base.'],
        ['Giving the derived class a member with the same name.', 'Now there are two, and each part uses its own.', 'Leave it out: it is there already.'],
      ],
      points: [
        'A derived object holds a whole base object.',
        'Say it aloud: "a Dog is an Animal". If it sounds wrong, it is.',
        '`public` in that line is what you want, nearly always.',
      ],
    },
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
    {
      t: 'start',
      title: 'Why the base comes first',
      scene: 'A house is built from the ground up: foundation, walls, roof. When it is pulled down, the roof goes first. Any other order ends badly.',
      before: 'If the upper part came first, it would have to use a part that is not there yet.',
      trouble: 'A dog would ask its Animal part for a name, and find rubbish.',
      idea: 'Build the **base** completely, then the rest. Take it down the other way round.',
      like: [
        ['layers', 'The foundation', 'the **base** part'],
        ['house', 'The walls on it', 'the derived part'],
        ['repeat', 'Pull it down, roof first', 'the destructors, in reverse'],
      ],
      but: 'Builders can go back and change the foundation. When your constructor body runs, the base is finished.',
      terms: [
        ['Constructor chain', 'The constructors of all levels, which run one after the other from the base up.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-inh-story-house', caption: 'Add floors. The rule doesn’t change.' },
    {
      t: 'reason',
      steps: [
        ['Why does nobody start with the roof?', 'It has to rest on something. Until the walls stand, there is nothing.'],
        ['What does a Dog rest on?', 'On its Animal part. The code of Dog may use the name, so the name must be there already.'],
        ['So who comes first when a Dog is made?', 'The Animal part, complete. Then the Dog’s own members and its constructor.'],
        ['And when it goes?', 'The Dog part may still use the name while it says goodbye. So the Animal part has to stay longest.'],
        ['Do I have to call these in the right order?', 'No. The compiler does that, always, for any number of levels.'],
        ['What is left for me to say?', 'What the base needs to begin: `Dog(string n) : Animal(n)`. That stands in the **initialiser list**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-inh-order', caption: 'A house: foundation first, roof last. And the roof comes off first.' },
    { t: 'syntax', id: 'base-ctor', title: 'Hand the values down' },
    {
      t: 'recipe',
      title: 'How to hand values down, and why there',
      steps: [
        ['Take all values the whole object needs.', 'A dog needs a name, though the name belongs to Animal.'],
        ['Hand the base its share first: `: Animal(name)`.', 'It is built before anything of Dog, so it stands at the start of the list.'],
        ['Then your own members: `, tricks(t)`.', 'They come right after the base.'],
        ['Use the body only for what is left.', 'By then everything exists.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Make one Puppy and listen.',
      lab: 'three-levels',
      rows: [
        { do: 'Puppy wants to start, but it is a Dog. So the Dog has to be built first.' },
        { do: 'The Dog wants to start, but it is an Animal. So that comes before it.' },
        { do: 'Animal has no base. It is built, and prints first.' },
        { do: 'Then the Dog part is built and prints.' },
        { do: 'Last comes the Puppy itself.', out: 'Animal Dog Puppy' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Three levels, backwards',
          ask: 'Puppy is a Dog, and Dog is an Animal. The object ends. Which destructor runs first?',
          work: ['They were built Animal, Dog, Puppy.', 'They are taken down the other way round.'],
          answer: 'That of Puppy, then Dog, then Animal.',
        },
        {
          title: 'The base wants a name',
          ask: 'Animal has only one constructor: `Animal(std::string n)`. You write `Dog() {}`. What does the compiler say?',
          work: ['Before the body of Dog, the Animal part must be built.', 'You named no constructor, so it looks for one without arguments.', 'There is none. Write `Dog() : Animal("Rex") {}`.'],
          answer: 'An error: it can’t make the Animal part.',
        },
        {
          title: 'Another name',
          ask: 'The dog is called Bo. Which line is printed first?',
          algo: 'pl-cpp-inh-order',
          input: { s: 'Bo' },
          answer: '"Bo is an animal". That part is built before anything of Dog runs.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every derived object', 'The order is always the same, whatever you write in the list.'],
        ['Errors of your own', 'Your exception hands its text down: `: std::runtime_error("no key")`.'],
        ['Cleaning up', 'The derived part may still use the base while it ends, for that is still there.'],
      ],
      avoid: [
        'The base needs no values and has an empty constructor. Then you needn’t mention it.',
        'Your constructor only passes everything on. `using Animal::Animal;` takes over those of the base.',
      ],
    },
    { t: 'breakit', id: 'no-base-value', title: 'Name the dog', say: 'It should print Rex.' },
    {
      t: 'recap',
      mistakes: [
        ['Setting a member of the base in your own list.', 'It does not compile: only the base fills its members.', 'Hand the value to the constructor of the base.'],
        ['Using your own member to build the base.', 'It has no value yet, whatever order you write.', 'Work it out from the parameters.'],
      ],
      points: [
        'Base first, then the members, then the body.',
        'Destroying goes the other way round.',
        '`: Animal(name)` is the only place to hand values to the base.',
      ],
    },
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
  summary: 'A copy into the base loses the rest.',
  blocks: [
    {
      t: 'start',
      title: 'Why part of an object can get lost',
      scene: 'You put a large photo into a small frame. It fits only because the edges are cut off. The frame looks fine, and nobody tells you what is missing.',
      before: 'An Animal variable has room for an Animal, and for nothing more.',
      trouble: 'Copy a Dog into it, and its tricks are gone. The compiler says nothing.',
      idea: 'Don’t put the dog into an Animal box. Use a **reference** or a pointer: they only show where the dog is.',
      like: [
        ['square', 'The large photo', 'a Dog'],
        ['scissors', 'Cut to fit the frame', '`Animal a = d;`'],
        ['link', 'A note that says where the photo hangs', '`Animal& a = d;`'],
      ],
      but: 'Cut-off edges lie on the floor. The dog itself is not damaged: only the copy is smaller.',
      terms: [
        ['Slicing', 'Copying only the base part of a derived object.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-inh-story-photo', caption: 'Make the frame larger. When is nobody missing?' },
    {
      t: 'reason',
      steps: [
        ['Why is something cut off?', 'The frame was made for a small picture. It can’t grow because a larger one arrives.'],
        ['What is the frame in a program?', 'A variable of type Animal. It has exactly as many bytes as an Animal needs.'],
        ['What happens when I assign a Dog to it?', 'The Animal part is copied. The rest has no place, so it is left behind, without a message.'],
        ['Is that ever what I want?', 'Hardly ever. I meant the dog, not a copy of the part of it that is any animal.'],
        ['How do I mean the dog itself?', 'I say where it is, instead of copying it. An address has the same size for every animal.'],
        ['What do I write?', '`Animal& a = d;` or a pointer. The loss in the copy has a name: **slicing**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-inh-slice', caption: 'The compiler says nothing, because an Animal can be made from an Animal.' },
    { t: 'syntax', id: 'slice', title: 'One sign makes the difference' },
    {
      t: 'recipe',
      title: 'How to avoid it, and why it works',
      steps: [
        ['Take parameters as `const Animal&`.', 'No new Animal is made, so nothing is cut.'],
        ['For a list of mixed kinds, store pointers.', 'A vector of Animal has places of one size only.'],
        ['If you need the Dog part, keep a Dog.', 'An Animal can never give back what was not copied.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Measure a Dog, and the Animal copied from it.',
      lab: 'sizes',
      rows: [
        { do: 'An Animal holds one int, the age: 4 bytes.', now: { a: 'not made yet' } },
        { do: 'A Dog holds that one and its tricks: 4 + 4 = 8 bytes.', now: { d: 'age 3, tricks 5' } },
        { do: '`Animal a = d;` makes a new Animal. Only the age is copied.', now: { a: 'age 3' } },
        { do: 'Print both sizes.', out: '8 4' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Through a function',
          ask: '`void feed(Animal a)` is called with a Dog. Is the dog fed?',
          work: ['The parameter has no &, so a copy is made.', 'The copy is an Animal: the tricks are gone.', 'Write `Animal& a`, and it is the dog itself.'],
          answer: 'No. A cut copy is fed, and then thrown away.',
        },
        {
          title: 'A list of animals',
          ask: '`std::vector<Animal> v; v.push_back(dog);` What is in the vector?',
          work: ['Each place in the vector has the size of one Animal.', 'The dog is cut to that size.', 'For a mixed list, store pointers: that is the next chapter.'],
          answer: 'An Animal. The dog in it is lost.',
        },
        {
          title: 'Nothing to lose?',
          ask: 'This dog knows 0 tricks. Is it sliced all the same?',
          algo: 'pl-cpp-inh-slice',
          input: { k: '0' },
          answer: 'Yes. The number 0 is lost as a member, even if you don’t miss it.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Catching errors', 'The C++ Core Guidelines say: catch by reference. By value, your exception would be sliced.'],
        ['Mixed lists', 'Shapes, accounts or players of several kinds stay whole behind pointers.'],
        ['Functions for all kinds', 'One function with `Animal&` works for every animal.'],
      ],
      avoid: [
        'You want just the base part, and on purpose. Say so: `static_cast<Animal>(d)` or a comment.',
      ],
    },
    { t: 'breakit', id: 'gone', title: 'Count the tricks', say: 'It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Taking a parameter by value: `void show(Animal a)`.', 'Every dog that is handed over loses its own part.', 'Write `const Animal& a`.'],
        ['Assigning through a reference: `a = otherDog;`.', 'Only the Animal parts are copied: a mixture of two dogs.', 'Assign Dog to Dog.'],
      ],
      points: [
        'A base variable has room for the base only.',
        'References and pointers don’t cut.',
        'There is no warning, so look for the missing `&`.',
      ],
    },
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
    { t: 'check', ids: ['inh-sl-lines', 'inh-sl-vector', 'inh-sl-twice'] },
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
  summary: 'A member is usually the better choice.',
  blocks: [
    {
      t: 'start',
      title: 'Why having is often better than being',
      scene: 'A car has an engine. Nobody would say that a car is an engine. You start the car with a key, and it starts the engine for you.',
      before: 'With inheritance, a Car would offer everything an Engine can do, to everybody.',
      trouble: 'Then someone calls `burn(5)` on a car that is standing still, and your rules are broken.',
      idea: 'Put the engine **inside**, as a private member. The car decides what to pass on.',
      like: [
        ['car', 'The car', 'your class'],
        ['gauge', 'The engine under the bonnet', 'a private **member**'],
        ['key', 'You turn the key', 'a public function that uses it'],
      ],
      but: 'You can open the bonnet. A private member can’t be reached from outside at all.',
      terms: [
        ['Composition', 'Building an object out of others: "has a".'],
        ['Interface', 'All that a class offers to the outside.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-inh-story-car', caption: 'Watch the tank: once it is wasted, once it is used.' },
    {
      t: 'reason',
      steps: [
        ['Inheritance saved me writing. Should a Car inherit from Engine too?', 'I say it aloud: "a car is an engine". That sounds wrong, and it is.'],
        ['What would go wrong?', 'All that an engine can do, everyone could do with my car, even while it stands there.'],
        ['What do I have in reality?', 'A car with an engine **in** it. The driver knows the key, not the lever.'],
        ['How do I put it inside?', 'As a private member: `Engine engine;`. Then only the functions of Car reach it.'],
        ['Then nobody can use the engine?', 'They can, through the car. `start` checks what it must, and then calls `engine.start()`.'],
        ['What is this called?', '**Composition**: a "has a". If you are unsure which to take, take this one.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-inh-has', caption: 'Say it aloud: "a car is an engine" sounds wrong, and it is wrong.' },
    { t: 'syntax', id: 'has', title: 'A member instead of a base' },
    {
      t: 'recipe',
      title: 'How to decide, and why this way',
      steps: [
        ['Say both aloud: "a Car is an Engine", "a Car has an Engine".', 'The wrong one sounds wrong.'],
        ['If it is "has", make it a private member.', 'Nobody outside can depend on it.'],
        ['Offer only the functions that make sense.', 'Each passes the work on to the member.'],
        ['If it is "is", ask once more: everywhere, without a surprise?', 'Only then derive.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'See what a Pile gives away when it is a vector.',
      lab: 'too-much',
      rows: [
        { do: 'Pile is derived from vector, and adds one function: put.', now: { p: 'empty' } },
        { do: 'put(1) and put(2) work as planned.', now: { p: '1 2' } },
        { do: 'clear was never written in Pile. But a vector has it, so Pile has it too.', now: { p: 'empty' } },
        { do: 'Everything is gone.', out: '0' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Is or has?',
          ask: 'Decide for each: Phone and Battery, Circle and Shape, Playlist and Song.',
          work: ['A phone is a battery? No, it has one.', 'A circle is a shape. Yes.', 'A playlist has songs.'],
          answer: 'Has, is, has.',
        },
        {
          title: 'Changing the inside',
          ask: 'The Car gets an electric motor in place of the engine. Who must be changed: Car, or all who drive cars?',
          work: ['The engine was private, so nobody outside used it.', '`start` and `drive` keep their names.', 'Inheritance would have shown the engine to everyone.'],
          answer: 'Only Car.',
        },
        {
          title: 'An empty tank',
          ask: 'Now there are 0 litres. What does start give back, and who decides that?',
          algo: 'pl-cpp-inh-has',
          input: { n: '0' },
          answer: 'false. The engine decides, by its own rule, and the car hands the answer on.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Inside the library', '`std::stack` has a container inside, and offers only a few of its calls.'],
        ['Exchanging a part', 'You can take another container inside, and no caller notices.'],
        ['The C++ Core Guidelines', 'C.120: use class hierarchies only for things that really form one.'],
      ],
      avoid: [
        'Others must be able to use your object **as** the other one, through a reference. That is what inheritance is for.',
      ],
    },
    { t: 'breakit', id: 'square', title: 'A wider square', say: 'It should print 4 x 4.' },
    {
      t: 'recap',
      mistakes: [
        ['Making the inner part public, or handing out a reference to it.', 'Everybody can get round your class again.', 'Keep it private.'],
        ['Deriving to save a few lines that pass calls on.', 'You get all functions, also those that break your rule.', 'Write the few lines.'],
      ],
      points: [
        '"Is a" is public inheritance, "has a" is a member.',
        'When in doubt, take a member.',
        'A derived class must be able to stand in for its base everywhere.',
      ],
    },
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
