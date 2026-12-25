import type { Page } from '@/learn/types'

/* RAII and smart pointers: the shared words. The C++ is in in/cpp.ts. */

const scope: Page = {
  id: 'scope',
  title: 'The brace cleans up',
  summary: 'Give every resource an owner.',
  blocks: [
    {
      t: 'start',
      title: 'Why giving back must not depend on memory',
      scene: 'You borrow a drill. On some evenings you finish, on some the phone rings, on some the power fails. The drill must go back every time.',
      before: 'Without help, you write the giving back at the end, and again before each `return`.',
      trouble: 'An exception takes a way out that has no line of yours. The file stays open, the lock stays shut.',
      idea: 'Let an **object** hold what you borrowed. Every way out of the block destroys the object, and it gives back.',
      like: [
        ['wrench', 'The drill', 'the **resource**'],
        ['hand', 'Whoever holds it brings it back', 'the object that owns it'],
        ['door', 'However you leave the evening', 'the closing brace'],
      ],
      but: 'A person can forget. A destructor can’t: the compiler puts the call on every way out.',
      terms: [
        ['Resource', 'Something you take and must give back: memory, a file, a lock.'],
        ['RAII', 'The name of this idea: take it in the constructor, give it back in the destructor.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-rai-story-drill', caption: 'Let the evening end in each of the three ways.' },
    {
      t: 'reason',
      steps: [
        ['Why isn’t "give it back" at the end of my list enough?', 'Because I don’t always reach the end. The phone rings, and I am gone.'],
        ['Could I write it before every way out?', 'For those I can see, yes. But an exception leaves from the middle of a line I thought was safe.'],
        ['What happens every time, whatever the reason?', 'I leave. So the giving back should hang on the leaving, not on my list.'],
        ['What ends whenever a block is left?', 'Its local objects. Their destructors run on every way out.'],
        ['So who should hold the drill?', 'A local object. It takes it when it is made, and gives it back in its destructor.'],
        ['Has that a name?', 'Yes: **RAII**. Files, locks and memory in C++ all work like this.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-rai-scope', caption: 'Try 3, then −1. Only one of the two pointers is safe every time.' },
    { t: 'syntax', id: 'guard', title: 'Take in the constructor, give back in the destructor' },
    {
      t: 'recipe',
      title: 'How to hold a resource, and why each step is there',
      steps: [
        ['Look for a ready class first.', 'Memory, files and locks have one in the library.'],
        ['Otherwise write a small class for just this one thing.', 'One class, one duty: it is easy to get right.'],
        ['Take it in the constructor.', 'If that fails, there is no object, and nothing to give back.'],
        ['Give it back in the destructor.', 'It runs at the brace, on `return` and on an exception.'],
        ['Forbid copying.', 'Two owners would give it back twice.'],
      ],
    },
    {
      t: 'lab',
      id: 'throw',
      title: 'An exception flies through',
      ask: {
        q: 'open_door makes a Door, then throws. What is printed?',
        options: ['caught, then closed', 'closed, then caught', 'only caught'],
        miss: ['The Door is local to open_door, and that is left before catch runs.', '', 'An exception destroys the local objects on its way out.'],
        answer: 1,
        why: 'On the way to catch, every local object is destroyed.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Leave a function through an exception, and watch the door.',
      lab: 'throw',
      rows: [
        { do: 'main calls open_door. In it, a Door d is made.' },
        { do: 'The next line throws. The rest of the function is skipped.' },
        { do: 'On its way out, the exception passes the end of the block. d is destroyed there.', out: 'closed' },
        { do: 'Only then does catch in main get it.', out: 'caught' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Count the closes',
          ask: 'A function has three `return`s and opens one file as `std::ifstream in("a.txt");`. How many times do you write close?',
          work: ['`in` is a local object.', 'Each return destroys it, and its destructor closes the file.', 'A fourth return, added next year, does so as well.'],
          answer: 'Not once.',
        },
        {
          title: 'Two of them',
          ask: 'A block takes a lock as the object `l`, then opens a file as the object `f`. An exception comes. What happens first?',
          work: ['Both objects exist, so both are destroyed.', 'The last one made goes first.'],
          answer: 'The file is closed, then the lock is opened.',
        },
        {
          title: 'The third way out',
          ask: 'n is below 0, so an exception is thrown. Which of the two blocks is given back?',
          algo: 'pl-cpp-rai-scope',
          input: { n: '-1' },
          answer: 'The one of u. The exception skips the `delete[]` for p.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Files', '`std::ofstream` closes itself.'],
        ['Locks between threads', '`std::lock_guard` unlocks at the brace. A later chapter uses it.'],
        ['Memory', 'Vector, string and the smart pointers on the next pages.'],
      ],
      avoid: [
        'There is nothing to give back. An ordinary variable needs no wrapper.',
      ],
    },
    { t: 'breakit', id: 'count-open', title: 'How many are open?', say: 'It should print read 5, then 0 open.' },
    {
      t: 'recap',
      mistakes: [
        ['Working with `new` and `delete` in the same function.', 'Everything works until something throws between them.', 'Use a vector or a smart pointer.'],
        ['Making the guard in a block that is too large.', 'The lock is held far longer than needed.', 'Give it a small block of its own.'],
      ],
      points: [
        'Whoever takes something is an object, and its destructor gives it back.',
        'It works on every way out.',
        'You never write the giving back twice.',
      ],
    },
    { t: 'arrange', id: 'lamp', title: 'Light on, work, light off', goal: 'The lamp is on while the work is done. It prints on, work, off, done.' },
    {
      t: 'make',
      id: 'tags',
      title: 'Tags that close themselves',
      task: 'Write the class `Tag`. A `Tag t("b");` prints `<b>` when it is made and `</b>` when it is destroyed. main puts one tag inside the other.',
      tests: [
        { input: 'b i\n', output: '<b><i>text</i></b>\n' },
        { input: 'p\n', output: '<p>text</p>\n' },
        { input: 'ul li a\n', output: '<ul><li><a>text</a></li></ul>\n' },
      ],
      hints: ['Keep the name in the object, so the destructor still knows it.', 'The constructor prints `"<" << name << ">"`.', 'The destructor is `~Tag()` and prints the same with `"</"`.'],
      slips: [
        { id: 'never-closed', out: ['<b><i>text\n', '<p>text\n', '<ul><li><a>text\n'], say: 'Every tag opens and none closes. What runs by itself when a Tag reaches its brace?' },
        { id: 'at-once', out: ['<b></b><i></i>text\n', '<p></p>text\n', '<ul></ul><li></li><a></a>text\n'], say: 'Each tag closes at once. The closing part has to wait until the object ends.' },
      ],
    },
    { t: 'check', ids: ['rai-sc-ways', 'rai-sc-order', 'rai-sc-what'] },
    {
      t: 'deeper',
      title: 'The name, and more owners',
      blocks: [
        {
          t: 'md',
          md: `RAII is short for *resource acquisition is initialization*. A clearer name would be: **the destructor gives it back**.

You have used it all along. \`std::vector\` and \`std::string\` own memory, \`std::ofstream\` owns an open file, \`std::lock_guard\` owns a locked mutex. Memory is only one kind of resource.

A destructor should not throw. If it does while another exception is on its way, the program is ended.

Read more: C++ Core Guidelines [R.1](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-raii). Meyers, *Effective C++*, Item 13. Stroustrup, *A Tour of C++*, the chapter on essential operations.`,
        },
      ],
    },
  ],
}

const unique: Page = {
  id: 'unique',
  title: 'unique_ptr: one owner',
  summary: 'You never have to write delete.',
  blocks: [
    {
      t: 'start',
      title: 'Why one owner is the simplest answer',
      scene: 'A library book is on one card. Whoever has it on their card must return it. If you pass it on, it is moved to the other card.',
      before: 'With plain pointers, nobody can see from the code who has to call `delete`.',
      trouble: 'Nobody does it, and memory runs out. Two do it, and the program crashes.',
      idea: 'Let **one** pointer own the object. When the owner goes, the object goes. Handing it on must be said aloud.',
      like: [
        ['book', 'The library book', 'the object on the heap'],
        ['card', 'On whose card it stands', 'the `unique_ptr`'],
        ['swap', 'Move it to another card', '`std::move`'],
      ],
      but: 'The library sends a reminder if you forget. Here nobody has to: the return comes by itself.',
      terms: [
        ['Smart pointer', 'An object that acts like a pointer and also takes care of the deleting.'],
        ['Own', 'To be the one that gives the memory back.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-rai-story-book', caption: 'Pass it on three times, and look at the last day.' },
    {
      t: 'reason',
      steps: [
        ['What does the library need to know?', 'Not who reads the book, but who has to bring it back. One name.'],
        ['And with `new`?', 'The same: who calls `delete`? A plain pointer doesn’t say. Anyone may have copied it.'],
        ['What if nobody does it, or two do?', 'Memory is lost, or the program crashes. Both come from an unclear duty.'],
        ['How do I make the duty clear?', 'One owner, always. When the owner goes, the object goes with it.'],
        ['So may I copy an owner?', 'No, that would make two. I can only hand it on, and then I have nothing.'],
        ['What is this pointer called?', '**`std::unique_ptr`**. You make it with `std::make_unique`, and hand it on with `std::move`.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-rai-unique' },
    { t: 'syntax', id: 'unique', title: 'Make one, use it, hand it on' },
    {
      t: 'recipe',
      title: 'How to use it, and why each step is there',
      steps: [
        ['Make it with `std::make_unique<Toy>("car")`.', 'Object and owner arrive together. There is no `new` to forget.'],
        ['Use it like a pointer: `p->name`, `*p`.', 'It costs no more than a plain one.'],
        ['Let others look with `*p` or `p.get()`.', 'Looking is not owning.'],
        ['Hand it on with `std::move(p)`.', 'Afterwards p is empty, and there is still one owner.'],
      ],
    },
    {
      t: 'lab',
      id: 'replace',
      title: 'A new toy',
      ask: {
        q: 'p holds a car, then it is given a ball. What is printed?',
        options: ['end, bye ball, bye car', 'bye car, end, bye ball', 'end, bye ball'],
        miss: ['p can hold only one. The car had to go when the ball came.', '', 'The car is not forgotten: p deletes what it held.'],
        answer: 1,
        why: 'Before p takes the ball, it deletes the car. The ball goes at the end of main.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Give the owner a new toy.',
      lab: 'replace',
      rows: [
        { do: 'p owns a car.', now: { p: 'car' } },
        { do: 'A ball is made. p is to own it, so p first lets go of the car.', now: { p: 'ball' }, out: 'bye car' },
        { do: 'The next line prints.', out: 'end' },
        { do: 'main ends, p goes, and the ball with it.', out: 'bye ball' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Who deletes?',
          ask: '`auto a = std::make_unique<int>(5); auto b = std::move(a);` Both go at the brace. How often is the 5 deleted?',
          work: ['After the move, a is empty.', 'b goes and deletes the 5.', 'a goes and has nothing to delete.'],
          answer: 'Once.',
        },
        {
          title: 'Only a look',
          ask: 'A function should print the car that `p` owns. Should it take a `std::unique_ptr<Car>`?',
          work: ['Taking a unique_ptr means: I take over the car.', 'It only wants to look.', 'After the call, p still owns it.'],
          answer: 'No, a `const Car&`, called with `*p`.',
        },
        {
          title: 'Another value',
          ask: 'It is 0 this time. Is that the same as an empty pointer?',
          algo: 'pl-cpp-rai-unique',
          input: { x: '0' },
          answer: 'No. b owns an int with the value 0. Empty means: there is no int.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The first choice', 'C++ Core Guidelines, R.21: unique_ptr before shared_ptr, unless you need to share.'],
        ['Trees', 'Each node owns its children. Delete the root, and the whole tree goes.'],
        ['Mixed kinds', 'A list of shapes, each made on the heap with its own size.'],
      ],
      avoid: [
        'The object can simply be a local variable or a member. Then you need no pointer.',
        'Several parts really must keep it alive together. That is the next page.',
      ],
    },
    { t: 'breakit', id: 'pass-on', title: 'Give the toy away', say: 'It should print got a car.' },
    {
      t: 'recap',
      mistakes: [
        ['Making two owners from one plain pointer.', 'Both delete it, and the program crashes.', 'Use `make_unique` and never touch the plain pointer.'],
        ['Using p after `std::move(p)`.', 'p is empty, and `*p` is undefined behaviour.', 'Use the new owner.'],
      ],
      points: [
        'One owner, and it deletes at the end of its life.',
        'It can’t be copied, only moved.',
        'A function that only looks takes `T&`, not the smart pointer.',
      ],
    },
    {
      t: 'make',
      id: 'tree',
      title: 'A tree that owns its branches',
      task: 'Each `Node` owns its left and right node. Write `insert`: smaller numbers go left, larger go right, and a number that is there already is left out. main prints the tree from left to right.',
      tests: [
        { input: '5 3 8 3\n', output: '3 5 8\n' },
        { input: '9 7 7 5 6\n', output: '5 6 7 9\n' },
        { input: '1\n', output: '1\n' },
      ],
      hints: ['An empty place is a pointer that holds nothing: `if (!place)`.', 'There, make the node: `place = std::make_unique<Node>(x);`', 'Else call insert again, with `place->left` or `place->right`.'],
      slips: [
        { id: 'repeats', out: ['3 3 5 8\n', '5 6 7 7 9\n', '1\n'], say: 'A number that came twice is in the tree twice. What should happen when x is equal to the value here?' },
        { id: 'mirrored', out: ['8 5 3\n', '9 7 6 5\n', '1\n'], say: 'The numbers come out from large to small. Which side do the smaller ones go to?' },
      ],
    },
    { t: 'check', ids: ['rai-un-size', 'rai-un-move', 'rai-un-param'] },
    {
      t: 'deeper',
      title: 'Plain pointers are still fine',
      blocks: [
        {
          t: 'md',
          md: `A function that only **looks** at the object should not take a smart pointer at all. Give it a reference, or a plain pointer if there may be none: \`show(*p)\` or \`show(p.get())\`. A plain pointer then means: I do not own this.

Often you need no pointer whatsoever. A local object, or a member, is simpler than a \`unique_ptr\` to one. Use it when the object must outlive its block, when its type is known only at run time, or when it is large and should move cheaply.

Read more: Meyers, *Effective Modern C++*, Items 18 and 21. C++ Core Guidelines [R.20](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-owner) and [F.7](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rf-smart).`,
        },
      ],
    },
  ],
}

const shared: Page = {
  id: 'shared',
  title: 'shared_ptr: a count',
  summary: 'The last owner deletes it.',
  blocks: [
    {
      t: 'start',
      title: 'Why the last one switches off the light',
      scene: 'People come and go in a meeting room. Nobody knows who will be the last to leave. But the last one has to switch off the light.',
      before: 'With one owner, you must know beforehand who needs the object longest.',
      trouble: 'Sometimes nobody can know: three windows show one picture, and any of them may be closed first.',
      idea: '**Count** the owners. Each new one adds one, each one that goes takes one away. At 0 the object is deleted.',
      like: [
        ['people', 'People in the room', 'the `shared_ptr` copies'],
        ['number', 'How many are inside', 'the **count**'],
        ['switch', 'The last one, at the door', 'count 0: the object is deleted'],
      ],
      but: 'People see each other. Two owners that hold each other never notice that everybody else has gone.',
      terms: [
        ['Reference count', 'The number of owners. It is kept beside the object.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-rai-story-room', caption: 'Send in four people. Who was the last?' },
    {
      t: 'reason',
      steps: [
        ['Why not name one person for the light?', 'Because they might leave early. Then the others sit in the dark, or it burns all night.'],
        ['What do we really want?', 'That the last one does it, whoever that is.'],
        ['How do you know that you are the last?', 'Someone has to count. Each one who comes adds one, each one who leaves takes one away.'],
        ['Where must the number be?', 'In one place that all of them can see: on the door, not in one person’s head.'],
        ['And for an object in memory?', 'The count lies beside the object. Copying the pointer adds one, destroying it takes one away.'],
        ['What is such a pointer called?', '**`std::shared_ptr`**. At 0, the object is deleted.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-rai-shared' },
    { t: 'syntax', id: 'shared', title: 'Copying is allowed here' },
    {
      t: 'recipe',
      title: 'How to share, and why each step is there',
      steps: [
        ['Make it with `std::make_shared<int>(7)`.', 'The object and its count come together.'],
        ['Share it by **copying** the pointer: `auto b = a;`.', 'The copy raises the count. The object is not copied.'],
        ['Do nothing at the end.', 'Each owner that goes lowers the count by itself.'],
        ['If you only look, take a reference.', 'Counting up and down takes time and is not needed for that.'],
      ],
    },
    {
      t: 'lab',
      id: 'counting',
      title: 'Watch the count',
      ask: {
        q: 'b is a copy of a, made inside a block. What is printed?',
        options: ['2 2', '1 1', '2 1'],
        miss: ['b ends at the brace, and takes its one away.', 'The copy counts too, while it lives.', ''],
        answer: 2,
        why: 'Two owners inside the block. After it, only a is left.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Watch the count while a second owner comes and goes.',
      lab: 'counting',
      rows: [
        { do: 'a owns a number, and is alone.', now: { a: '7' } },
        { do: 'In a block, b is made as a copy of a. Both own the same 7.' },
        { do: 'The count is read: two owners. It prints 2.' },
        { do: 'The block ends, and b goes. The count falls to one, so the 7 stays.' },
        { do: 'The count is read again: 1.', out: '2 1' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Follow the count',
          ask: '`auto a = std::make_shared<int>(1); auto b = a; a.reset();` What is the count, and does the int still live?',
          work: ['a is made: 1.', 'b is a copy: 2.', 'a lets go: 1. b still owns it.'],
          answer: '1, and it lives.',
        },
        {
          title: 'Unique or shared?',
          ask: 'A tree in which each node has one parent. A photo shown in three windows. Which pointer for each?',
          work: ['A node goes when its parent goes: one owner.', 'Any window may be closed last: nobody knows which.'],
          answer: 'unique_ptr for the tree, shared_ptr for the photo.',
        },
        {
          title: 'A lot of copies',
          ask: 'There are four copies besides a. How high does the count go, and how many songs are there?',
          algo: 'pl-cpp-rai-shared',
          input: { n: '4' },
          answer: 'Up to 5, and there is one song.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A picture shown in several windows', 'It stays as long as one window needs it.'],
        ['Work in several threads', 'Whoever finishes last clears the data away.'],
        ['In other languages', 'Python’s usual version counts references too, for every object.'],
      ],
      avoid: [
        'You can name one owner. Then `unique_ptr` is simpler and quicker.',
        'You are unsure who owns it. Counting hides that question, it doesn’t answer it.',
      ],
    },
    { t: 'breakit', id: 'same-score', title: 'One score for two players', say: 'Both play on one team, so it should print 5 5.' },
    {
      t: 'recap',
      mistakes: [
        ['Making two `shared_ptr` from one plain pointer.', 'There are two counts, and the object is deleted twice.', 'Copy the first `shared_ptr`.'],
        ['Thinking the number inside is safe from several threads.', 'Only the count is protected.', 'Guard the object with a mutex.'],
      ],
      points: [
        'Copying the pointer shares the object.',
        'The last owner deletes it.',
        'Start with `unique_ptr`, and share only when you must.',
      ],
    },
    {
      t: 'make',
      id: 'names',
      title: 'Many names, one number',
      task: '`new a 5` makes a number. `same b a` lets b use the number of a. `add b 3` adds to it. `show a` prints the value, and how many names use it.',
      tests: [
        { input: 'new a 5 same b a add b 3 show a\n', output: '8 2\n' },
        { input: 'new x 1 new y 9 add x 1 show x show y\n', output: '2 1\n9 1\n' },
        { input: 'new a 0 same b a same c b add c 4 show a new b 7 show a\n', output: '4 3\n4 2\n' },
      ],
      hints: ['Keep a `std::map<std::string, std::shared_ptr<int>>`.', '`same b a` is only `numbers[b] = numbers[a];`', 'The count is `numbers[a].use_count()`.'],
      slips: [
        { id: 'copied', out: ['5 1\n', '2 1\n9 1\n', '0 1\n0 1\n'], say: 'The change to b does not reach a. `same` made a new number, instead of sharing the old one.' },
        { id: 'one-more', out: ['8 3\n', '2 2\n9 2\n', '4 4\n4 3\n'], say: 'The count is one too high. Did you make another copy of the pointer just to look at it?' },
      ],
    },
    { t: 'check', ids: ['rai-sh-count', 'rai-sh-which', 'rai-sh-two'] },
    {
      t: 'deeper',
      title: 'What sharing costs',
      blocks: [
        {
          t: 'md',
          md: `A \`shared_ptr\` is two pointers: one to the object and one to the count. Threads may copy it at the same time, so the count is changed with atomic steps, and those are slower than a plain ++.

\`make_shared\` gets the object and the count in one block of memory. \`std::shared_ptr<T>(new T)\` needs two.

Start with \`unique_ptr\`. A \`shared_ptr\` says "nobody knows who is last", and often somebody does. Changing from unique to shared later is one line.

Read more: Meyers, *Effective Modern C++*, Items 19 and 21. C++ Core Guidelines [R.21](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-unique).`,
        },
      ],
    },
  ],
}

const weak: Page = {
  id: 'weak',
  title: 'weak_ptr: only looking',
  summary: 'Two that hold each other never go.',
  blocks: [
    {
      t: 'start',
      title: 'Why looking must not mean holding',
      scene: 'You have a friend’s phone number. That doesn’t keep them in town. Before you go to visit, you call: are you still there?',
      before: 'Let two objects own each other, and each keeps the other alive.',
      trouble: 'The rest of the program has let go of both, but their counts stay at 1 for ever. The memory is lost.',
      idea: 'Let one direction only **watch**. It doesn’t count, and it must ask before it uses the object.',
      like: [
        ['phone', 'The number of a friend', 'the `weak_ptr`'],
        ['question', 'Are you still there?', '`lock()`'],
        ['house', 'They have moved away', 'an empty answer'],
      ],
      but: 'A friend may move out while you are on the phone. While you hold what lock gave you, the object stays.',
      terms: [
        ['Cycle', 'A ring: a holds b, and b holds a.'],
        ['Weak pointer', 'A pointer that watches a shared object without owning it.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-rai-story-visit', caption: 'Call on day 1, then on day 5.' },
    {
      t: 'reason',
      steps: [
        ['Two friends say: "I’ll leave when you leave." What happens?', 'Nobody ever leaves. Each waits for the other.'],
        ['Can that happen with a count?', 'Yes. If A owns B and B owns A, both counts stay at 1, even when no one else knows them.'],
        ['Must both of them own?', 'No. A folder owns its files. A file only needs to **find** its folder.'],
        ['What is it like to know without holding?', 'Like a phone number. I can call, but it doesn’t keep anyone in town.'],
        ['What must I do then before I use it?', 'Ask whether it is still there. If so, hold on to it for as long as I need it.'],
        ['How do I write that?', '**`std::weak_ptr`** for the number, and **`lock()`** for the call. It gives an owner, or an empty pointer.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-rai-ring', caption: '`Owner` is short for `std::shared_ptr<Node>`. Write weak in the field, and run it again.' },
    { t: 'syntax', id: 'weak', title: 'Ask before you use it' },
    {
      t: 'recipe',
      title: 'How to watch, and why each step is there',
      steps: [
        ['Find the ring, and ask who really owns whom.', 'A folder owns its files. A file doesn’t own its folder.'],
        ['Make the way back a `std::weak_ptr`.', 'It doesn’t count, so the ring can fall apart.'],
        ['To use it: `if (auto p = w.lock())`.', 'You get an owner, or an empty pointer if it is gone.'],
        ['Use p only inside that `if`.', 'While p lives, nobody can delete the object.'],
      ],
    },
    {
      t: 'lab',
      id: 'gone',
      title: 'Is it still there?',
      ask: {
        q: 'w watches a shared_ptr, and that is reset. What does the second line say?',
        options: ['gone', '42', 'It crashes'],
        miss: ['', 'w does not keep the number alive.', 'lock hands back an empty pointer, and that is tested first.'],
        answer: 0,
        why: 'The last owner has let go. lock notices that, and gives back an empty pointer.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Look at a number while it lives, and again when it is gone.',
      lab: 'gone',
      rows: [
        { do: 'p owns a 42. w watches it, and doesn’t count.', now: { p: '42' } },
        { do: 'look asks with lock. It gets an owner for a moment, and reads the number.', out: '42' },
        { do: '`p.reset()` lets go. That was the last owner, so the 42 is deleted.', now: { p: 'empty' } },
        { do: 'look asks again. This time lock gives back an empty pointer.', out: 'gone' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which way owns?',
          ask: 'In a tree, each node knows its children and its parent. Which direction is shared, and which is weak?',
          work: ['The parent should keep its children alive.', 'A child must not keep its parent alive.', 'So no ring of owners is left.'],
          answer: 'To the children shared, to the parent weak.',
        },
        {
          title: 'Why not ask first?',
          ask: '`if (!w.expired()) use(*w.lock());` Another thread runs too. What can go wrong between the two?',
          work: ['expired says: it is there.', 'The other thread lets go of the last owner.', '`if (auto p = w.lock())` asks and holds in one step.'],
          answer: 'The object can go away between them.',
        },
        {
          title: 'The way back is weak',
          ask: 'B’s pointer to A is weak now. What is the count of A before main ends?',
          algo: 'pl-cpp-rai-ring',
          input: { w: 'weak' },
          answer: '1: a weak pointer doesn’t count.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['From child to parent', 'Folders, menus, the parts of a window.'],
        ['A store of loaded pictures', 'It remembers them without keeping them alive.'],
        ['Lists of people to tell', 'Whoever has gone by then is skipped.'],
      ],
      avoid: [
        'The parent surely lives longer than the child. A plain pointer or a reference is enough.',
        'There is no `shared_ptr` at all. A `weak_ptr` can only watch shared objects.',
      ],
    },
    { t: 'breakit', id: 'friends', title: 'Two friends say bye', say: 'It should print end, and then bye twice.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking `expired()` first and then using the object.', 'Another thread may delete it in between.', 'Use `lock()`: it asks and holds in one step.'],
        ['Making both directions weak.', 'Nobody owns the object, and it is gone at once.', 'One direction has to own.'],
      ],
      points: [
        '`weak_ptr` watches and doesn’t count.',
        '`lock()` gives an owner or nothing.',
        'In a ring, one direction must be weak.',
      ],
    },
    { t: 'arrange', id: 'look', title: 'Look, and only then use', goal: 'show is called while the number lives, and again when it is gone. It prints 7, then gone.' },
    {
      t: 'make',
      id: 'folders',
      title: 'The way back up',
      task: 'Each folder is inside the one before. A folder owns what is `inside` it, and must also know its parent. Write `path`, and choose the type of `parent` so that no folder is left at the end.',
      tests: [
        { input: 'home asha music\n', output: 'home/asha/music\n0 left\n' },
        { input: 'usr bin\n', output: 'usr/bin\n0 left\n' },
        { input: 'tmp\n', output: 'tmp\n0 left\n' },
      ],
      hints: ['If the parent owns the child, the child must not own the parent.', '`std::weak_ptr<Folder> parent;`', 'In path: `if (auto p = parent.lock()) return p->path() + "/" + name;`'],
      slips: [
        { id: 'ring', out: ['home/asha/music\n3 left\n', 'usr/bin\n2 left\n', 'tmp\n0 left\n'], say: 'The paths are right, but the folders never go. Parent and child own each other.' },
        { id: 'downwards', out: ['music/asha/home\n0 left\n', 'bin/usr\n0 left\n', 'tmp\n0 left\n'], say: 'The path is the wrong way round. The path of the parent comes first, then this name.' },
      ],
    },
    { t: 'check', ids: ['rai-we-count', 'rai-we-star', 'rai-we-tree'] },
    {
      t: 'deeper',
      title: 'Which one, in one table',
      blocks: [
        {
          t: 'md',
          md: `| You want | Take |
|---|---|
| the object itself, in this block | a local object |
| one owner | \`std::unique_ptr\` |
| several owners, and nobody knows who is last | \`std::shared_ptr\` |
| to look at a shared object that may be gone | \`std::weak_ptr\` |
| to look at an object that is surely there | \`T&\` or \`T*\` |

The count stays in memory until the last \`weak_ptr\` is gone too, because lock has to read it.

Read more: Meyers, *Effective Modern C++*, Item 20. C++ Core Guidelines [R.24](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-weak_ptr).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [scope, unique, shared, weak]
