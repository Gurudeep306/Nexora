import type { Page } from '@/learn/types'

/* Virtual functions: the shared words. The C++ is in in/cpp.ts. */

const dispatch: Page = {
  id: 'dispatch',
  title: 'One call, many answers',
  summary: 'The object decides, not the pointer.',
  blocks: [
    {
      t: 'start',
      title: 'Why one call can do different things',
      scene: 'The conductor lifts one hand, and everybody plays. The drummer drums, the violinist bows. The conductor doesn’t tell each one how.',
      before: 'Without this, the caller asks each object what it is: if circle, then this, else if square, then that.',
      trouble: 'For each new shape, you have to find every such chain in the program and add a branch.',
      idea: 'Give all of them the same call. The **object** decides which function runs.',
      like: [
        ['hand', 'One sign to everybody', 'the call `s->draw()`'],
        ['people', 'Drummer, violinist, singer', 'objects of different classes'],
        ['note', 'Each plays their own part', 'the function each class wrote'],
      ],
      but: 'A musician can ignore the sign. An object always answers, if need be with the version of the base.',
      terms: [
        ['Virtual function', 'A function for which the object, not the type of the pointer, decides which version runs.'],
        ['Override', 'To write a version of one’s own for a virtual function of the base.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-vir-story-conductor', caption: 'Add a player. What does the conductor have to learn?' },
    {
      t: 'reason',
      steps: [
        ['How do I get different things to play at once?', 'I could ask each one what it is, and tell it what to do.'],
        ['What is wrong with asking?', 'I have to know every instrument there is. A new one means more for me to learn, everywhere I ask.'],
        ['Who knows best how a violin is played?', 'The violinist. So I should only say that it is time, and leave the "how" to them.'],
        ['What do all of them need for that?', 'One sign that they all understand. In a program: one function name that all shapes have.'],
        ['I call through an `Animal&`. How does C++ know whose version I mean?', 'Normally it goes by the type I wrote: Animal. I have to say that the object shall decide.'],
        ['How do I say that?', 'With one word in the base class: **`virtual`**. Then the call asks the object, while the program runs.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-vir-which', caption: 'main never asks "what kind are you?". It just calls.' },
    { t: 'syntax', id: 'virtual', title: 'Two words, on two sides' },
    {
      t: 'recipe',
      title: 'How to set it up, and why each step is there',
      steps: [
        ['In the base, write `virtual` before the function.', 'This says: derived classes may do it in their own way.'],
        ['In the derived class, write it again with `override`.', 'The compiler then checks that it really fits.'],
        ['Keep the objects behind pointers or references.', 'By value, a derived object would be cut down to its base.'],
        ['Call it through the base.', 'The caller needs no list of kinds, so new ones fit in.'],
      ],
    },
    {
      t: 'lab',
      id: 'two-names',
      title: 'With and without',
      ask: {
        q: 'c is a Cat, and a is an Animal& to it. What is printed?',
        options: ['cat cat', 'animal cat', 'animal animal'],
        miss: ['plain is not virtual, so it never looks at the object.', '', 'sound is virtual, so it asks the object.'],
        answer: 1,
        why: 'plain goes by the type of the reference, Animal. sound is virtual, so it goes by the object.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Call two functions through an Animal& that means a Cat.',
      lab: 'two-names',
      rows: [
        { do: 'c is a Cat. a is another name for it, with the type Animal&.' },
        { do: '`a.plain()`: plain is not virtual, so the type of a counts. The version of Animal runs. It prints "animal".' },
        { do: '`a.sound()`: sound is virtual, so the object is asked. It is a Cat.', out: 'animal cat' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A new shape',
          ask: 'A program draws a list of Shape pointers with `s->draw()`. You add a class Star. What changes in the loop?',
          work: ['Star is derived from Shape and brings its own draw.', 'The loop only says "draw yourself".', 'With a chain of ifs, you would have to add a branch to each.'],
          answer: 'Nothing.',
        },
        {
          title: 'Copy or reference?',
          ask: '`void hear(Animal a) { a.sound(); }` gets a Cat, and sound is virtual. What is heard?',
          work: ['There is no &, so the Cat is cut down to an Animal.', 'The object in the function really is an Animal.', 'With `Animal& a`, it is the cat.'],
          answer: 'The sound of an Animal.',
        },
        {
          title: 'The same shape twice',
          ask: 'Two of three are the same kind. How many different functions run through `kind`?',
          algo: 'pl-cpp-vir-which',
          input: { s: 'Star Circle Star' },
          answer: 'Two: one of Star, called twice, and one of Circle.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Windows and buttons', 'In Qt, each widget overrides `paintEvent` to draw itself.'],
        ['Games', '"Move one step" is one call for players, enemies and balls.'],
        ['Plug-ins', 'The program knows only the base. The rest is added later.'],
      ],
      avoid: [
        'There is only one kind. An ordinary function is simpler.',
        'The kinds are few and fixed. `std::variant` keeps them by value, without pointers.',
      ],
    },
    {
      t: 'md',
      md: '`std::unique_ptr<Shape>` is a pointer that **owns** its object and deletes it by itself. `std::make_unique<Circle>()` makes both. A `std::vector<Shape>` would slice the shapes, so a list holds such pointers. The next topic explains them: [smart pointers](/learn/languages/pl-cpp-raii).',
    },
    { t: 'breakit', id: 'by-value', title: 'A list of shapes', say: 'It should print square circle.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting `virtual` in the base.', 'The base version runs, without any message.', 'Write `override` below: then the compiler complains.'],
        ['Asking for the kind with a chain of `if`.', 'Each new class means a change here too.', 'Put the difference into a virtual function.'],
      ],
      points: [
        'Not virtual: the type of the pointer or reference decides.',
        'Virtual: the object decides.',
        'It needs a pointer or a reference.',
      ],
    },
    { t: 'arrange', id: 'family', title: 'A mixed list', goal: 'Fill the list and ask each shape for its name. It prints square, then circle.' },
    {
      t: 'make',
      id: 'farm',
      title: 'What does it say?',
      task: 'Read animals. `cat` says meow, `dog` says woof, and any other says `...`. Write the two derived classes; do not change the loop.',
      tests: [
        { input: 'cat dog cat\n', output: 'meow\nwoof\nmeow\n' },
        { input: 'fish dog\n', output: '...\nwoof\n' },
        { input: 'fish\n', output: '...\n' },
      ],
      hints: ['`struct Cat : Animal` with a function `sound`.', 'In Animal, sound has to be virtual. In Cat and Dog, write `override` behind it.', '`make` gives back a `std::make_unique<Cat>()` for "cat".'],
      slips: [
        { id: 'not-virtual', out: ['...\n...\n...\n', '...\n...\n', '...\n'], say: 'Every animal gives the answer of the base class. Which word in Animal lets the object decide?' },
        { id: 'always-woof', out: ['meow\nwoof\nmeow\n', 'woof\nwoof\n', 'woof\n'], say: 'Unknown animals bark. For anything that is not a cat or a dog, make a plain Animal.' },
      ],
    },
    {
      t: 'make',
      id: 'steps',
      title: 'A chain of steps',
      task: 'Read a start number, then steps such as `add 5` or `mul 2`. Derive `Add` and `Mul` from `Step`, and send the number through all of them, in order.',
      tests: [
        { input: '3 add 5 mul 2\n', output: '16\n' },
        { input: '3 mul 2 add 5\n', output: '11\n' },
        { input: '7\n', output: '7\n' },
      ],
      hints: ['Each step keeps its own number, given to its constructor.', '`int run(int x) const override { return x + n; }`', 'Collect them in the vector of `std::unique_ptr<Step>`, then call `x = s->run(x)` for each.'],
      slips: [
        { id: 'backwards', out: ['11\n', '16\n', '7\n'], say: 'The steps ran from last to first. Try both orders on paper: 3 add 5 mul 2 is 16.' },
        { id: 'unchanged', out: ['3\n', '3\n', '7\n'], say: 'The number comes out as it went in: only the run of the base class was called.' },
      ],
    },
    { t: 'check', ids: ['vir-di-who', 'vir-di-need', 'vir-di-word', 'inh-sl-down'] },
  ],
}

const table: Page = {
  id: 'table',
  title: 'The table behind it',
  summary: 'How the right function is found.',
  blocks: [
    {
      t: 'start',
      title: 'How the object knows',
      scene: 'At the office phone hangs a card: 1 for the caretaker, 2 for the kitchen. In every building you press 1, and the right person answers.',
      before: 'At compile time, the compiler can’t know what kind of object a pointer will mean.',
      trouble: 'So it can’t write the address of one function into the program.',
      idea: 'Give each **class** a table of its functions, and each object a pointer to the table of its class.',
      like: [
        ['card', 'The card beside the phone', 'the table of a class'],
        ['pin', '"See the card in this building"', 'the hidden pointer in the object'],
        ['number', 'Number 1, in every building', 'the same place in every table'],
      ],
      but: 'A card on the wall may be changed. These tables are fixed when the program is built.',
      terms: [
        ['Table of functions', 'The addresses of the virtual functions of one class. Also called vtable.'],
        ['Hidden pointer', 'A member you didn’t write. It leads from the object to that table.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-vir-story-card', caption: 'Go to another building, and press the same number.' },
    {
      t: 'reason',
      steps: [
        ['The compiler sees `s->area()`. What does it not know?', 'What kind of shape will be there. Perhaps the user chooses it in an hour.'],
        ['What does it know?', 'That every shape has an area. So "function number 1" means the same for all of them.'],
        ['Where can the difference be kept?', 'In a list for each class: under number 1, this class’s own function. Like the card in each building.'],
        ['One list for every object?', 'No. All circles do the same, so one list for the class is enough.'],
        ['How does an object find its list?', 'It carries the address of it, set when it was made. That costs 8 bytes in each object.'],
        ['So what is a virtual call?', 'Go to the object, follow the address to its **vtable**, and call what stands under the number.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-vir-table', caption: 'The table is called the vtable, the hidden pointer the vptr. The area of the circle uses 3 for pi.' },
    { t: 'syntax', id: 'by-hand', title: 'The same, written by hand' },
    {
      t: 'recipe',
      title: 'What happens in a call, and why it is quick',
      steps: [
        ['Go to the object.', 'The pointer you call through leads there.'],
        ['Read the hidden pointer in it.', 'It was set by the constructor, so it fits the real class.'],
        ['Read the entry at the fixed place.', 'area is always entry 0, say, whichever class it is.'],
        ['Jump to that function.', 'Two reads and a jump, however many classes there are.'],
      ],
    },
    {
      t: 'lab',
      id: 'sizes',
      title: 'The hidden pointer',
      ask: {
        q: 'Both have one int of 4 bytes. The second also has a virtual function. How large are they?',
        options: ['4 and 4', '4 and 16', '4 and 8'],
        miss: ['Something must tell the object which functions are its own.', '', '4 and 8 make 12, and that is rounded up to 16.'],
        answer: 1,
        why: 'The pointer takes 8 bytes, the int 4, and 4 more keep the next object in line.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Compare a class with and without a virtual function.',
      lab: 'sizes',
      rows: [
        { do: 'Plain has one int. Its function takes no room in the object: 4 bytes.' },
        { do: 'Virtual has the same int, and the hidden pointer: 8 more bytes.' },
        { do: 'That makes 12. The pointer must stand at an address divisible by 8, also in the next object.' },
        { do: 'So 4 empty bytes are added at the end: 16.', out: '4 and 16' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A million circles',
          ask: 'You have a million circles in memory. How many tables are there, and how many hidden pointers?',
          work: ['The table belongs to the class Circle.', 'Each object needs its own pointer to it.', 'That is about 8 MB for the pointers.'],
          answer: 'One table and a million pointers.',
        },
        {
          title: 'Ten functions',
          ask: 'A class gets ten virtual functions instead of one. How much larger is each object?',
          work: ['The object has one pointer to the table.', 'Only the table grows, to ten lines.', 'And there is just one table for the class.'],
          answer: 'Not at all.',
        },
        {
          title: 'Other sizes',
          ask: 'Both numbers have changed. Which part of the picture stays exactly the same?',
          algo: 'pl-cpp-vir-table',
          input: { a: '1', b: '10' },
          answer: 'The tables and the arrows. Only r, side and the results differ.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['In g++ and clang++', 'Both follow one published rule for these tables, the Itanium C++ ABI.'],
        ['Counting the price', 'One pointer per object, one table per class, two reads per call.'],
        ['Reading a debugger', 'The entry `_vptr` that it shows is this pointer.'],
      ],
      avoid: [
        'Millions of tiny objects, and every byte counts. A pointer in each may double their size.',
        'The innermost loop of heavy calculations. A template can choose the function while compiling.',
      ],
    },
    { t: 'breakit', id: 'in-constructor', title: 'Say your name', say: 'It should print square.' },
    {
      t: 'recap',
      mistakes: [
        ['Copying objects with `memcpy`.', 'The hidden pointer is copied blindly: undefined behaviour.', 'Use the copy that the class offers.'],
        ['Expecting a second virtual function to make objects larger.', 'They stay the same: only the table grows.', 'Count one pointer per object, once.'],
      ],
      points: [
        'One table per class, one hidden pointer per object.',
        'A call reads the pointer, reads the table, and jumps.',
        'The constructor sets the pointer, so in it the class is still the base.',
      ],
    },
    {
      t: 'make',
      id: 'hand-table',
      title: 'Build the table yourself',
      task: 'Read shapes: `square 3` or `circle 1`. Make **one table for each kind**, and give every shape the address of its table. Print its area and the way around it, both called **through the table**. For circles, pi is 3 here.',
      tests: [
        { input: 'square 3\ncircle 1\n', output: '9 12\n3 6\n' },
        { input: 'circle 2\n', output: '12 12\n' },
        { input: 'square 5\nsquare 1\n', output: '25 20\n1 4\n' },
      ],
      hints: ['A table is an object: `const Table square_table = {square_area, square_around};`', 'Only the place where the shape is made looks at the kind: `s.vptr = &circle_table;`', 'The call reads the table: `s.vptr->area(s.size)`.'],
      slips: [
        { id: 'one-table', out: ['9 12\n1 4\n', '4 8\n', '25 20\n1 4\n'], say: 'The circles answer like squares. Whose table does their vptr lead to?' },
        { id: 'slots-swapped', out: ['12 9\n6 3\n', '12 12\n', '20 25\n4 1\n'], say: 'Area and way around changed places. The first entry of a table is area, in every table.' },
      ],
    },
    { t: 'check', ids: ['vir-ta-count', 'vir-ta-price', 'vir-ta-slot'] },
    {
      t: 'deeper',
      title: 'What it costs, and who says so',
      blocks: [
        {
          t: 'md',
          md: `The standard does not mention a table. It only says which function has to run. All common compilers do it with one table per class and one pointer per object.

The two extra reads are cheap. The larger cost is that the compiler cannot see which function will run, so it cannot build it into the loop. With \`final\` on a class or function, it often can again.

In a constructor, the hidden pointer still points to the table of the class that is **being built**. This is why virtual calls there do not reach the derived class.

Read more: Meyers, *Effective C++*, Items 9 and 34 to 36. C++ Core Guidelines [C.82](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-ctor-virtual). [eel.is/c++draft/class.virtual](https://eel.is/c++draft/class.virtual).`,
        },
      ],
    },
  ],
}

const abstract: Page = {
  id: 'abstract',
  title: 'override and = 0',
  summary: 'A promise that each class keeps.',
  blocks: [
    {
      t: 'start',
      title: 'Why a promise without a body is useful',
      scene: 'A wall socket promises: any plug of this shape gets power. It doesn’t care whether a lamp or a kettle follows.',
      before: 'In the base class, you would have to write an area for "some shape". There is no right answer.',
      trouble: 'Return 0, and a class that forgets its own area is wrong without a word.',
      idea: 'Write only the **promise** in the base. Each class must keep it, or no object of it can be made.',
      like: [
        ['plug', 'The shape of the socket', 'the **abstract** class'],
        ['stamp', '"Every device must fit this"', '`= 0`'],
        ['bulb', 'A lamp, a kettle', 'classes that keep the promise'],
      ],
      but: 'A wrong plug can be forced in. A class with an open promise does not even compile when you make one.',
      terms: [
        ['Pure virtual', 'A virtual function with `= 0`: promised, but not written here.'],
        ['Abstract class', 'A class with at least one open promise. You can’t make objects of it.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-vir-story-socket', caption: 'Bring only mugs. When do you find out?' },
    {
      t: 'reason',
      steps: [
        ['What is the area of "a shape"?', 'There is no answer. There are only areas of squares, of circles and so on.'],
        ['Then why speak of it at all?', 'Because the caller counts on it: whatever comes, it has an area.'],
        ['Could I return 0 in the base?', 'I could. But then a class that forgets its area says 0, and nobody notices.'],
        ['When do I want to notice?', 'At once, like at the socket: no plug, no connection. Not in the evening.'],
        ['So what belongs in the base?', 'The promise without a body: `virtual double area() const = 0;`. A class with that is **abstract**.'],
        ['And how do I check that I keep it?', 'I write **`override`**. If my function matches no promise, the compiler tells me.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-vir-abstract', caption: 'Let Square override only name. What happens?' },
    { t: 'syntax', id: 'pure', title: 'A promise, and keeping it' },
    {
      t: 'recipe',
      title: 'How to promise and keep, and why each part is there',
      steps: [
        ['In the base: `virtual int area() const = 0;`.', 'It says what every shape can do, not how.'],
        ['In each class: `int area() const override`.', '`override` checks name, parameters and `const` letter by letter.'],
        ['Work only with the base: `const Shape&`.', 'This code will also fit shapes that nobody has written yet.'],
        ['Give the base a virtual destructor.', 'Objects will be deleted through it. The next page shows why.'],
      ],
    },
    {
      t: 'lab',
      id: 'total',
      title: 'All areas together',
      ask: {
        q: 'A square of 2 and a rectangle of 3 by 4. What is printed?',
        options: ['0', '16', '9'],
        miss: ['Shape has no area of its own to run.', '', 'Two shapes are added: 4 and 12.'],
        answer: 1,
        why: '4 + 12. The loop knows only Shape, and each object works out its own area.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Add up the areas of a square and a rectangle.',
      lab: 'total',
      rows: [
        { do: 'Square(2) is a Rect with 2 by 2. Rect(3, 4) is another. Both stand in a list of Shape pointers.' },
        { do: 'The sum starts at 0.', now: { sum: '0' } },
        { do: 'The first s answers with its own area: 2 × 2.', now: { sum: '4' } },
        { do: 'The second one: 3 × 4.', now: { sum: '16' } },
        { do: 'The loop never asked what they are.', out: '16' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'What may you make?',
          ask: 'Shape has `area() = 0`. Square overrides it, Blob doesn’t. Which work: `Shape s;`, `Square q;`, `Blob b;`?',
          work: ['Shape has an open promise.', 'Square keeps it, so nothing is open.', 'Blob inherits the open promise, so it is abstract too.'],
          answer: 'Only `Square q;`.',
        },
        {
          title: 'One word missing',
          ask: 'The base has `virtual int size() const`. You write `int size()` in the derived class, with no const and no override. What happens?',
          work: ['Without const, it is another function.', 'It fills no line of the table.', 'With `override`, the compiler would have refused it.'],
          answer: 'It compiles, and the base version is called.',
        },
        {
          title: 'Only the name',
          ask: 'Square brings a name, but no area. Can you make one?',
          algo: 'pl-cpp-vir-abstract',
          input: { s: 'name' },
          answer: 'No. One line of its table is still empty.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Something to exchange', 'Save to a file today, to a database tomorrow: one promise, two classes.'],
        ['Tests', 'A class that keeps the promise with fixed answers stands in for the real one.'],
        ['Java and others', 'An `interface` there is a class with nothing but promises.'],
      ],
      avoid: [
        'There is a sensible answer for most classes. Then write a normal virtual function with that answer.',
        'There will only ever be one class. Leave the promise out until a second one comes.',
      ],
    },
    { t: 'breakit', id: 'almost', title: 'Area of a square', say: 'It should print 9.' },
    {
      t: 'recap',
      mistakes: [
        ['Trying to make one: `Shape s;`.', 'It does not compile, and the message names the open promise.', 'Make a Square, and look at it as a Shape&.'],
        ['Calling a promised function in the constructor of the base.', 'There is no derived part yet that could answer: undefined behaviour.', 'Call it when the object is complete.'],
      ],
      points: [
        '`= 0` means: every class must bring its own.',
        'No objects of an abstract class, but pointers and references to it.',
        '`override` costs nothing and finds slips.',
      ],
    },
    { t: 'arrange', id: 'interface', title: 'Promise and keep', goal: 'Shape promises an area, and Square keeps it. It prints 25.' },
    {
      t: 'make',
      id: 'fence',
      title: 'Fence for the garden',
      task: 'Read beds: `square a` or `rect a b`. Give each its own class with `length()`, the way around it. Print the **total length** of fence.',
      tests: [
        { input: 'square 2 rect 3 4\n', output: '22\n' },
        { input: 'rect 1 1\n', output: '4\n' },
        { input: 'square 5 square 1\n', output: '24\n' },
      ],
      hints: ['`struct Bed` with `virtual int length() const = 0;`', 'Around a square: 4 · a. Around a rectangle: 2 · (a + b).', 'Keep them in a `std::vector<std::unique_ptr<Bed>>` and add up the lengths.'],
      slips: [
        { id: 'area', out: ['16\n', '1\n', '26\n'], say: 'This is the area of the beds. The fence goes around them.' },
        { id: 'two-sides', out: ['15\n', '2\n', '24\n'], say: 'The rectangle has four sides. You counted only one of each.' },
      ],
    },
    { t: 'check', ids: ['vir-ab-make', 'vir-ab-override', 'vir-ab-final'] },
    {
      t: 'deeper',
      title: 'Always write override',
      blocks: [
        {
          t: 'md',
          md: `Two functions override only if name, parameters and const all match. If one letter is off, you get a **new** function, and the base version keeps running. \`override\` makes the compiler check it.

Write exactly one of the three words: \`virtual\` where it first appears, \`override\` in the derived class, \`final\` when nobody may override it any more.

A class with only pure virtual functions is what Java calls an interface.

Read more: Meyers, *Effective Modern C++*, Item 12. C++ Core Guidelines [C.128](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rh-override) and [C.121](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rh-abstract).`,
        },
      ],
    },
  ],
}

const destructor: Page = {
  id: 'destructor',
  title: 'The virtual destructor',
  summary: 'One line that every base class needs.',
  blocks: [
    {
      t: 'start',
      title: 'Why the base must let the right one clean up',
      scene: 'A band rents a hall. Afterwards the hall’s staff put the chairs away. If nobody tells the band, its own drums stay on the stage.',
      before: '`delete p` goes by the type of p. If that is the base, only the destructor of the base runs.',
      trouble: 'What the derived class had opened or taken stays open and is lost.',
      idea: 'Make the destructor **virtual** too. Then the object says who has to clean up.',
      like: [
        ['people', 'The band clears its drums', 'the derived destructor'],
        ['box', 'The staff put the chairs away', 'the base destructor'],
        ['bell', '"Everybody, please clear up"', '`virtual ~Shape()`'],
      ],
      but: 'Drums left behind are found the next day. Memory left behind can’t be reached again while the program runs.',
      terms: [
        ['Virtual destructor', 'A destructor that is found through the object, like any virtual function.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-vir-story-hall', caption: 'Give the band more drums. Who carries them?' },
    {
      t: 'reason',
      steps: [
        ['Who clears up after the concert?', 'Each for their own things: the staff know the chairs, the band knows the drums.'],
        ['What if only the staff are called?', 'Their part is done well. The drums stay, and there is no complaint, for nobody was asked.'],
        ['When does this happen in a program?', 'When I delete a Dog through an `Animal*`. The pointer says Animal, so only that destructor runs.'],
        ['I have seen that problem before. Where?', 'With every function called through the base. The answer was: let the object decide.'],
        ['Is a destructor any different?', 'No. It is a function too, and it goes by the same rule.'],
        ['So what do I write?', '**`virtual ~Animal() = default;`** in the base. Then the Dog part goes first, and the Animal part after it.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-vir-destroy', caption: 'The line is `virtual ~Shape() = default;`.' },
    { t: 'syntax', id: 'virtual-dtor', title: 'The line' },
    {
      t: 'recipe',
      title: 'How to do it, and why it is enough',
      steps: [
        ['In the base, write `virtual ~Shape() = default;`.', 'The body stays empty: only the word virtual matters.'],
        ['In derived classes, write nothing, if their members clean up alone.', 'Their destructor is virtual by itself.'],
        ['Delete through the base as you like.', 'The derived one runs first, then the base.'],
      ],
    },
    {
      t: 'lab',
      id: 'order',
      title: 'Which ones, and in which order?',
      ask: {
        q: 'p is a unique_ptr<Base> to a Derived. What is printed at the end?',
        options: ['base', 'derived base', 'base derived'],
        miss: ['Without virtual, that is what could happen. Here it is virtual.', '', 'It is torn down from the outside in: derived first.'],
        answer: 1,
        why: 'The virtual destructor finds the derived one first. The base part always goes last.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Delete a Derived through a pointer to Base.',
      lab: 'order',
      rows: [
        { do: 'make_unique makes a Derived. The pointer p has the type "pointer to Base".' },
        { do: 'main ends, so p gives its object back.' },
        { do: 'The destructor of Base is virtual, so the object is asked. It is a Derived, and that part goes first.' },
        { do: 'Then comes the base part, as always.', out: 'derived base' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Is it needed here?',
          ask: 'A class Point has no virtual functions, and nobody derives from it. Does it need a virtual destructor?',
          work: ['Nobody deletes a Point through a pointer to something else.', 'The hidden pointer would only make every point larger.', 'As soon as there is one virtual function, write it.'],
          answer: 'No.',
        },
        {
          title: 'Through its own type',
          ask: '`Dog* d = new Dog; delete d;` The destructor of Animal is not virtual. Is something lost?',
          work: ['The pointer has the type Dog*.', 'So the destructor of Dog runs, and then that of Animal.', 'With `Animal* d`, it would be undefined behaviour.'],
          answer: 'No, not here.',
        },
        {
          title: 'One pixel',
          ask: 'The picture has a single pixel. Does it matter now?',
          algo: 'pl-cpp-vir-destroy',
          input: { a: '9' },
          answer: 'Yes. The leak is smaller, but the mistake is the same.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Every class with virtual functions', 'The C++ Core Guidelines ask for it in C.35.'],
        ['Lists of mixed objects', 'A `std::vector<std::unique_ptr<Shape>>` deletes each one through Shape.'],
        ['Compilers know it too', '`g++ -Wall` warns if the class has a virtual function already. With none, as below, it says nothing.'],
      ],
      avoid: [
        'The class is not made to be derived from, like a point. A virtual destructor would only make it larger.',
      ],
    },
    { t: 'breakit', id: 'not-virtual', title: 'Close the file', say: 'It should print file closed, then stream closed.' },
    {
      t: 'recap',
      mistakes: [
        ['Thinking `std::unique_ptr<Base>` takes care of it.', 'It calls `delete` on a Base pointer: the same trouble.', 'The base needs the line all the same.'],
        ['Writing `virtual ~Shape();` and no body.', 'The linker reports an undefined reference.', 'Add `= default`.'],
      ],
      points: [
        'Virtual functions in a class? Then a virtual destructor too.',
        'The derived part goes first, then the base.',
        'Without it, deleting through the base is undefined behaviour.',
      ],
    },
    {
      t: 'make',
      id: 'wheels',
      title: 'Everybody says goodbye',
      task: 'Read numbers. For each, the given code makes a `Wheel` with that number and deletes it **through a pointer to Part**. It must print `wheel 7 gone`, then `part gone`.',
      tests: [
        { input: '7\n', output: 'wheel 7 gone\npart gone\n' },
        { input: '1 2\n', output: 'wheel 1 gone\npart gone\nwheel 2 gone\npart gone\n' },
      ],
      hints: ['Wheel keeps its number, and prints it in its destructor.', 'delete sees a Part. How does it find the destructor of Wheel?', 'In Part: `virtual ~Part() { … }`. The base destructor runs by itself; do not call it.'],
      slips: [
        { id: 'only-part', out: ['part gone\n', 'part gone\npart gone\n'], say: 'The wheels never say goodbye. Only the destructor of Part ran, because the pointer says Part.' },
        { id: 'twice', out: ['wheel 7 gone\npart gone\npart gone\n', 'wheel 1 gone\npart gone\npart gone\nwheel 2 gone\npart gone\npart gone\n'], say: '"part gone" comes twice. The base destructor runs by itself after yours.' },
      ],
    },
    { t: 'check', ids: ['vir-de-when', 'vir-de-order', 'vir-de-class'] },
    {
      t: 'deeper',
      title: 'The rule',
      blocks: [
        {
          t: 'md',
          md: `Deleting a derived object through a base pointer without a virtual destructor is undefined behaviour. In practice you mostly see what the animation showed: the derived part is forgotten.

The rule for a base class: its destructor is **either public and virtual, or protected and not virtual**. A class that is not a base needs neither, and stays 8 bytes smaller.

Read more: C++ Core Guidelines [C.35](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-dtor-virtual). Meyers, *Effective C++*, Item 7. [eel.is/c++draft/expr.delete](https://eel.is/c++draft/expr.delete).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [dispatch, table, abstract, destructor]
