import type { Page } from '@/learn/types'

/* Construct, copy, move, destroy: the shared words. The C++ is in in/cpp.ts. */

const life: Page = {
  id: 'life',
  title: 'Birth and end',
  summary: 'The destructor runs by itself.',
  blocks: [
    {
      t: 'start',
      title: 'Why objects tidy up after themselves',
      scene: 'In a hotel corridor the light goes on when you step in, and off when you leave. Nobody has to think of the switch.',
      before: 'Without this, each function that opens something must also close it, on every way out.',
      trouble: 'An early `return` jumps over the closing line, and the file stays open.',
      idea: 'Tie the work to an **object**. When it is made, one function runs. When its block ends, another one does.',
      like: [
        ['door', 'You step into the corridor', 'the object is made: **constructor**'],
        ['bulb', 'The light is on', 'the object lives'],
        ['switch', 'You leave, and it goes off', 'the block ends: **destructor**'],
      ],
      but: 'The corridor light goes off a little later. A destructor runs at the closing brace, at a moment you can point at.',
      terms: [
        ['Destructor', 'A function with a wave before its name, `~Door()`. It runs when the object ends.'],
        ['Lifetime', 'The time from the end of the constructor to the start of the destructor.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-lif-story-corridor', caption: 'Leave early, and the light goes off just the same.' },
    {
      t: 'reason',
      steps: [
        ['When should the light be on?', 'As long as somebody is in the corridor. Not one moment is worth deciding by hand.'],
        ['Who forgets the switch?', 'The one who leaves in a hurry, by the side door. In a program that is the early `return`.'],
        ['Could I put a reminder at every door?', 'Yes, but a new door needs a new reminder. Someone will build a door and not put one up.'],
        ['What happens at every door, without exception?', 'Someone leaves. So the leaving itself should switch off the light.'],
        ['What leaves when a block of code ends?', 'Its local objects. They end at the closing brace, on every way out.'],
        ['What do I hang on that moment?', 'A function that runs when the object ends: the **destructor**, `~Light()`.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-lif-life', caption: 'This is why C++ needs no garbage collector and no "finally".' },
    { t: 'syntax', id: 'destructor', title: 'The one with the wave' },
    {
      t: 'recipe',
      title: 'How to use it, and why it is safe',
      steps: [
        ['Open or start in the constructor.', 'From the first moment the object has what it needs.'],
        ['Close or stop in the destructor.', 'It has no parameters, and you never call it yourself.'],
        ['Make the object as a local variable, **with a name**.', 'It lives to the end of its block.'],
        ['Want it to end sooner? Put it in a block of its own.', 'A pair of braces is enough.'],
      ],
    },
    {
      t: 'lab',
      id: 'order',
      title: 'In which order?',
      ask: {
        q: 'What does the last line of the output say?',
        options: ['bye a', 'bye b', 'work'],
        miss: ['', 'They go in reverse: b came last, so it goes first.', 'work comes before the end of the block, and both go after it.'],
        answer: 0,
        why: 'b was made after a, so b goes first and a last.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Make a and then b, and see who goes first.',
      lab: 'order',
      rows: [
        { do: 'a is made, and its constructor speaks.', out: 'hi a' },
        { do: 'Then b.', out: 'hi b' },
        { do: 'main does its work.', out: 'work' },
        { do: 'The closing brace. The last one made goes first, and that is b.', out: 'bye b' },
        { do: 'Now a.', out: 'bye a' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Doors in a row',
          ask: 'A program opens a gate, then a door, then a drawer, as three objects in one block. In which order are they closed?',
          work: ['The drawer was made last, so it ends first.', 'Then the door.', 'The gate was made first and ends last.'],
          answer: 'Drawer, door, gate. The last one opened is the first one closed.',
        },
        {
          title: 'Leaving halfway',
          ask: 'A function makes object a, then returns because of an error, and would have made b later. Which destructors run?',
          work: ['a exists when the return comes.', 'b was never made.', 'On the way out, everything that exists is destroyed.'],
          answer: 'Only the one of a. What was never made is not destroyed.',
        },
        {
          title: 'Only two',
          ask: 'There are only two names now, and the last one lives in an inner block. Who goes first?',
          algo: 'pl-cpp-lif-life',
          input: { s: 'lamp fan' },
          answer: 'The one in the inner block: its brace comes first.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Files', '`std::ofstream` closes its file in the destructor.'],
        ['Memory', 'A vector gives its block back when it ends.'],
        ['Measuring time', 'Start in the constructor, print in the destructor: one line times a whole block.'],
      ],
      avoid: [
        'The class holds nothing that must be given back. Then write no destructor at all.',
        'The closing can fail and somebody must know. Give the class a `close()` that reports it.',
      ],
    },
    { t: 'breakit', id: 'no-name', title: 'Lock the door', say: 'It should print lock, work, unlock.' },
    {
      t: 'recap',
      mistakes: [
        ['Calling the destructor yourself: `d.~Door();`.', 'It runs a second time at the brace: undefined behaviour.', 'Use a smaller block.'],
        ['Letting a destructor throw.', 'The program is ended at once.', 'Catch it inside.'],
      ],
      points: [
        'Made in order, destroyed in reverse.',
        'The destructor runs at the end of the block, by itself.',
        'It also runs on an early `return` and on an exception.',
      ],
    },
    { t: 'arrange', id: 'blocks', title: 'On and off', goal: 'Print: door open, light on, read, light off, walk, door closed.' },
    {
      t: 'make',
      id: 'tags',
      title: 'Tags that close themselves',
      task: 'Read words. Write `Tag`: its constructor prints `<word>`, its destructor `</word>`, each on its own line. `nest` puts each tag inside the one before.',
      tests: [
        { input: 'html body p\n', output: '<html>\n<body>\n<p>\n</p>\n</body>\n</html>\n' },
        { input: 'b\n', output: '<b>\n</b>\n' },
        { input: 'ul li\n', output: '<ul>\n<li>\n</li>\n</ul>\n' },
      ],
      hints: ['Tag keeps the word as a member, because the destructor needs it.', 'In `nest`, make the tag first and then call `nest` for the next word.', 'The tag needs a name, or it is gone at once: `Tag t(words[i]);`'],
      slips: [
        { id: 'closed-early', out: ['<html>\n</html>\n<body>\n</body>\n<p>\n</p>\n', '<b>\n</b>\n', '<ul>\n</ul>\n<li>\n</li>\n'], say: 'Each tag closes before the next one opens. Does your tag have a name? Without one, it lives for one line only.' },
        { id: 'no-slash', out: ['<html>\n<body>\n<p>\n<p>\n<body>\n<html>\n', '<b>\n<b>\n', '<ul>\n<li>\n<li>\n<ul>\n'], say: 'The tags close at the right time. Only the slash is missing in the destructor.' },
      ],
    },
    { t: 'check', ids: ['lif-li-when', 'lif-li-members', 'lif-li-heap'] },
    {
      t: 'deeper',
      title: 'The exact order',
      blocks: [
        {
          t: 'md',
          md: `Making an object: first its members, in the order of the class, then the body of the constructor. Destroying it is the mirror image: first the body of the destructor, then the members in reverse.

This also happens when a function returns early or an exception flies out. The chapter "Memory that frees itself" builds on that.

Read more: Stroustrup, *A Tour of C++*, chapter 6. C++ Core Guidelines [C.30](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-dtor). [eel.is/c++draft/class.dtor](https://eel.is/c++draft/class.dtor).`,
        },
      ],
    },
  ],
}

const copy: Page = {
  id: 'copy',
  title: 'Copying',
  summary: 'In C++, = makes a second object.',
  blocks: [
    {
      t: 'start',
      title: 'Why = makes a second object',
      scene: 'You photocopy a page of notes for a friend, who writes all over it. Your own page stays as it was. Now there are two pages.',
      before: 'If both names meant the same list, every change through one would show up in the other.',
      trouble: 'Then you hand your list to a function and can’t be sure what comes back.',
      idea: 'In C++ a variable **is** its object. `b = a` copies all of it, and from then on each goes its own way.',
      like: [
        ['page', 'Your page', 'the object a'],
        ['copy', 'The photocopy', 'the object b'],
        ['pencil', 'Your friend writes on it', 'a change to b'],
      ],
      but: 'Every photocopy costs the same few seconds. The more items a vector has, the longer its copy takes.',
      terms: [
        ['Copy constructor', 'Makes a new object as a copy of another: `T b = a;`.'],
        ['Copy assignment', 'Puts a copy into an object that exists already: `b = a;`.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-lif-story-notes', caption: 'Your friend writes on the copy. Look at your own page.' },
    {
      t: 'reason',
      steps: [
        ['What do I want when I give my notes away?', 'My friend should have them, and I should still have mine, unchanged.'],
        ['Can we share one page?', 'Then every line my friend adds is on my page too. I could never be sure what I find.'],
        ['So what do I hand over?', 'A second page with the same words. From then on, each page goes its own way.'],
        ['What does it cost?', 'As much as there is on the page. Three lines are quick, three hundred pages are not.'],
        ['When don’t I need it?', 'When my friend only wants to look. Then I hold up my own page for a moment.'],
        ['How does C++ say the two?', '`b = a` is the photocopy, a **copy** of the whole object. `const auto& b = a` only holds up the page.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-lif-copy', caption: 'A list in Python or Java behaves differently: there, both names share one list.' },
    { t: 'syntax', id: 'copy', title: 'Two ways to copy' },
    {
      t: 'recipe',
      title: 'How to copy on purpose, and why to look twice',
      steps: [
        ['For a second object of its own, write `auto b = a;`.', 'Everything inside is copied too, also the items of a vector.'],
        ['To only look at it, write `const auto& b = a;`.', 'That is another name for a, and nothing is copied.'],
        ['In a loop over large items, use `const auto&`.', 'Otherwise each item is copied, once per round.'],
        ['To forbid copies, write `= delete`.', 'For things there can be only one of, such as an open connection.'],
      ],
    },
    {
      t: 'lab',
      id: 'two-strings',
      title: 'Change the copy',
      ask: {
        q: 'What is printed?',
        options: ['tea! tea!', 'tea tea!', 'tea! tea'],
        miss: ['That would be so if b were a reference to a.', '', 'The change was made to b, not to a.'],
        answer: 1,
        why: 'b is its own string. The change to b leaves a as it was.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Change the copy and look at the original.',
      lab: 'two-strings',
      rows: [
        { do: 'a is a string with three letters.', now: { a: 'tea' } },
        { do: 'b is made from a. Now there are two strings, each with its own letters.', now: { a: 'tea', b: 'tea' } },
        { do: 'A ! is added to b.', now: { a: 'tea', b: 'tea!' } },
        { do: 'Print both. a has not changed.', out: 'tea tea!' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two boards',
          ask: "`auto next = board;` and then `next[0] = 'X';`. What is on `board[0]`?",
          work: ['next is a second board with the same marks.', 'The X goes on the second one.', 'board has marks of its own.'],
          answer: 'What was there before. Only the copy was changed.',
        },
        {
          title: 'How many copies?',
          ask: 'A list has 5 long texts. `for (auto s : list)` prints them. How many are copied? And with `const auto&`?',
          work: ['Without &, s is a new text on every round.', 'There are five rounds, so five copies.', 'With `const auto&`, s is another name for the text in the list.'],
          answer: 'Five, and none.',
        },
        {
          title: 'One item',
          ask: 'The vector has a single item, 7. Is there anything shared after the copy?',
          algo: 'pl-cpp-lif-copy',
          input: { a: '7' },
          answer: 'No. Even for one item, b has its own block with its own 7.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Undo', 'Keep a copy before a change, and you can always go back.'],
        ['Trying something out', 'Let a search work on a copy of the board, and keep the real one.'],
        ['Handing something to a thread', 'With a copy of its own, nobody else can change it meanwhile.'],
      ],
      avoid: [
        'You only read. A `const&` costs nothing.',
        'You don’t need the old one any more. Move it: that is the next page.',
      ],
    },
    { t: 'breakit', id: 'deleted', title: 'One connection', say: 'It should print open.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `for (auto x : v)` to change the items.', 'v stays as it was: only copies changed.', 'Write `for (auto& x : v)`.'],
        ['Copying a pointer and expecting two objects.', 'Both pointers mean the same object.', 'Copy what it points to.'],
      ],
      points: [
        '`=` makes a second object, with all its items.',
        '`T b = a;` constructs, `b = a;` assigns.',
        '`&` gives a second name, not a second object.',
      ],
    },
    {
      t: 'make',
      id: 'undo',
      title: 'Save and back',
      task: 'Read words. `save` keeps a copy of the list so far. `back` returns to the **last copy** and uses it up; with none left, it does nothing. All other words join the list. Print it at the end.',
      tests: [
        { input: 'a b save c back d\n', output: 'a b d\n' },
        { input: 'x save y save z back back\n', output: 'x\n' },
        { input: 'a back b\n', output: 'a b\n' },
      ],
      hints: ['The list is a vector of strings. The copies are a vector of such lists.', '`saved.push_back(list);` copies the whole list.', 'For `back`: if `saved` is not empty, `list = saved.back();` and then `saved.pop_back();`'],
      slips: [
        { id: 'one-copy', out: ['a b d \n', 'x y \n', 'a b \n'], say: 'The second `back` changed nothing. After you have gone back, that copy is used up; the next one is older.' },
        { id: 'clears', out: ['d \n', '\n', 'b \n'], say: '`back` empties the list. It should bring back what was there at the last `save`.' },
      ],
    },
    { t: 'check', ids: ['lif-co-which', 'lif-co-count', 'lif-co-loop'] },
  ],
}

const move: Page = {
  id: 'move',
  title: 'Moving',
  summary: 'Take from an object that is done.',
  blocks: [
    {
      t: 'start',
      title: 'Why taking can be better than copying',
      scene: 'A family moves out, and you take over the house. Nobody builds the same house again next door. You get the keys, and they no longer have them.',
      before: 'Without moving, a vector you no longer need is copied item by item, and then the old one is thrown away.',
      trouble: 'For a million strings, that is a million copies for nothing.',
      idea: 'If the old object is **done**, take what it owns. Only a pointer changes hands.',
      like: [
        ['house', 'The house with everything in it', 'the block with the items'],
        ['key', 'The keys', 'the pointer to the block'],
        ['hand', '"You can have it"', '`std::move(a)`'],
      ],
      but: 'The family is gone. A moved-from object is still there, may be filled again, and is destroyed as usual.',
      terms: [
        ['Move', 'To take over what another object owns, and not to copy it.'],
        ['Moved-from', 'An object that has been taken from. It is valid, but don’t count on its value.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-lif-story-house', caption: 'Fill the house with more furniture. The keys weigh the same.' },
    {
      t: 'reason',
      steps: [
        ['What happens if I copy first and then throw the old one away?', 'All the work of building a second one, for something nobody wants twice.'],
        ['When is that a waste?', 'When the old owner is leaving anyway. Then the house itself can stay where it is.'],
        ['What has to change hands?', 'Only the keys. What is in the house needn’t be carried an inch.'],
        ['Does it matter how much is in it?', 'No. One chair or a thousand: it is one bunch of keys.'],
        ['What about the old owner?', 'They still exist, but without a house. I shouldn’t ring there and expect furniture.'],
        ['Who has to agree?', 'The old owner. Saying "you can have it" is **`std::move(a)`**, and the taking is a **move**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-lif-move', caption: 'The copy grew with the number of items. The move does not.' },
    { t: 'syntax', id: 'move', title: 'Permission to take' },
    {
      t: 'recipe',
      title: 'How to move, and why each step is there',
      steps: [
        ['Make sure you no longer need the old one.', 'Afterwards you can’t know what is in it.'],
        ['Write `T b = std::move(a);`.', 'It gives permission. The constructor of b does the taking.'],
        ['Don’t read a again before you give it a new value.', '`a = …` or `a.clear()` makes it known again.'],
        ['Leave out `std::move` for values that have no name.', 'A result such as `make()` may be taken from anyway.'],
      ],
    },
    {
      t: 'lab',
      id: 'which-one',
      title: 'Copy or move?',
      ask: {
        q: 'Three objects are made after the first. How are they made?',
        options: ['copy, move, move', 'copy, copy, copy', 'move, move, move'],
        miss: ['', 'std::move was written twice, and it allows taking.', 'The first one is made from a plain name, and a stays whole.'],
        answer: 0,
        why: 'a gave no permission, so it is copied. b and c may be taken from, and they are.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Which of three objects are copied, and which are moved?',
      lab: 'which-one',
      rows: [
        { do: 'a is made. Nothing is printed.' },
        { do: 'b is made from a. a has a name, and nobody gave permission.', out: 'copy' },
        { do: 'c is made from `std::move(b)`. That is permission.', out: 'move' },
        { do: 'push_back gets `std::move(c)`, so the vector takes it over.', out: 'move' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A full suitcase',
          ask: '`std::vector<int> b = std::move(a);` where a has a million numbers. How many numbers are copied?',
          work: ['b takes the pointer to the block.', 'It takes the size and the capacity too: a few machine words.', 'a is set to empty, so that only one of them gives the block back.'],
          answer: 'None. b gets the block, and a is left without it.',
        },
        {
          title: 'Is it safe to read?',
          ask: 'After `auto b = std::move(name);` comes `name = "Om";` and then `cout << name`. Is that fine?',
          work: ['After the move, you don’t know what is in name.', 'Then it gets a new value.', 'From here on you know it again.'],
          answer: 'Yes. It prints Om.',
        },
        {
          title: 'Five instead of four',
          ask: 'The animation moves a longer vector. What takes longer now, the copy or the move?',
          algo: 'pl-cpp-lif-move',
          input: { a: '1 2 3 4 5' },
          answer: 'Only the copy: one step for each item. The move is the same as before.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A growing vector', 'It moves its items to the larger block if their move is marked `noexcept`.'],
        ['Things that can’t be copied', 'A `std::unique_ptr` or an open file can only be handed on.'],
        ['Swapping', '`std::swap` is three moves, however large the two are.'],
      ],
      avoid: [
        'The type is small, like int or a point. Moving it is the same as copying it.',
        'The object is `const`. It can’t be taken from, so a copy is made without a word.',
      ],
    },
    { t: 'breakit', id: 'moved-from', title: 'Count them again', say: 'It should print 3 and 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Thinking `std::move(a);` alone does something.', 'Nothing happens: it only gives permission.', 'Use the result: `b = std::move(a);`.'],
        ['Writing `return std::move(x);` for a local x.', 'It may be slower than `return x;`.', 'Return it plainly.'],
      ],
      points: [
        'A copy makes two, a move hands one over.',
        'The cost of moving a vector does not grow with its items.',
        'After a move: give it a new value, or let it end.',
      ],
    },
    { t: 'arrange', id: 'swap', title: 'Swap without copying', goal: 'Exchange two strings with three moves. It prints right left.' },
    {
      t: 'make',
      id: 'bag',
      title: 'Not one copy',
      task: 'Read words. Put each one into `bag` **without copying it**, and print it from there. The given code counts copies.',
      tests: [
        { input: 'pen cup key\n', output: 'pen\ncup\nkey\ncopies: 0\n' },
        { input: 'book\n', output: 'book\ncopies: 0\n' },
      ],
      hints: ['`bag.push_back(item)` copies, because item could still be needed.', 'Say that it is not needed any more: `std::move(item)`.', 'After the move, the word is in `bag.back()`, not in `item`.'],
      slips: [
        { id: 'copied', out: ['pen\ncup\nkey\ncopies: 3\n', 'book\ncopies: 1\n'], say: 'The words are right, but each one was copied. Tell push_back that it may take the item.' },
        { id: 'empty-lines', out: ['\n\n\ncopies: 0\n', '\ncopies: 0\n'], say: 'The lines are empty. You printed the item after its contents had moved out. Where is the word now?' },
      ],
    },
    { t: 'check', ids: ['lif-mo-does', 'lif-mo-state', 'lif-mo-const'] },
    {
      t: 'deeper',
      title: 'What && means',
      blocks: [
        {
          t: 'md',
          md: `\`std::move\` is only a cast. It turns a into something of type \`T&&\`, "you may take from this". The work is done by the **move constructor**, \`T(T&& other)\`, which takes the pointer and leaves the other one empty.

Mark your move operations \`noexcept\`. A vector that grows moves its items only if moving cannot fail; otherwise it copies them.

After a move, a standard object is **valid, but you do not know its value**. A moved-from vector is empty when it was moved into a new one; in general, assign something new before you read it.

Read more: Meyers, *Effective Modern C++*, Items 23 and 14. C++ Core Guidelines [C.66](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-move-noexcept).`,
        },
      ],
    },
  ],
}

const pass: Page = {
  id: 'pass',
  title: 'In and out of functions',
  summary: 'When a copy is made, and when not.',
  blocks: [
    {
      t: 'start',
      title: 'Why there are three ways to hand something over',
      scene: 'A friend wants your cookbook. You can make a copy of it, let them read yours, or give it away. It depends on what they will do with it.',
      before: 'If everything is copied, a function that only counts the items still copies a million of them.',
      trouble: 'And a function that is meant to change your list changes only its own copy.',
      idea: 'Say in the **parameter** what the function will do: look, change or keep.',
      like: [
        ['eye', 'Read mine, but write nothing', '`const T&`'],
        ['pencil', 'Write your notes into mine', '`T&`'],
        ['copy', 'Have one of your own', '`T`'],
      ],
      but: 'A borrowed book is away from your shelf. While a function looks at your object, it stays where it is.',
      terms: [
        ['Parameter by value', 'The function gets an object of its own.'],
        ['Parameter by reference', 'The function gets another name for your object.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-lif-story-book', caption: 'Three wishes, three ways to hand over one book.' },
    {
      t: 'reason',
      steps: [
        ['What does my friend want to do with the book?', 'Look something up, write into it, or have one to keep. I have to know that first.'],
        ['They only look something up. What do I do?', 'I let them read mine. Copying 300 pages for one recipe makes no sense.'],
        ['They should correct a recipe for me. And now?', 'Then it has to be my book. In a copy, the correction would be of no use to me.'],
        ['They want to tear out pages and paste in others?', 'Then they need a book of their own, and mine stays whole.'],
        ['How will a reader of my program know which it is?', 'From the first line of the function. The parameter says it, before the body is read.'],
        ['What are the three signs?', '**`const T&`** to look, **`T&`** to change mine, **`T`** for one of their own.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-lif-pass', caption: 'Returning a local vector is cheap. Do not be afraid to do it.' },
    { t: 'syntax', id: 'params', title: 'Which one do I write?' },
    {
      t: 'recipe',
      title: 'How to choose, and why in this order',
      steps: [
        ['Small, like int or double? Write `T`.', 'Copying it is as quick as anything else.'],
        ['Only looking? Write `const T&`.', 'No copy, and the caller knows that nothing will change.'],
        ['Changing the caller’s object? Write `T&`.', 'The missing `const` is the warning.'],
        ['Giving a result? Just `return` it.', 'The object is usually built right where the caller needs it.'],
      ],
    },
    {
      t: 'lab',
      id: 'count-copies',
      title: 'Count the copies',
      ask: {
        q: 'Three calls. How many copies does each of them make?',
        options: ['1 1 1', '1 0 0', '1 0 1'],
        miss: ['With `const &`, nothing is copied.', '', 'The local is handed over, not copied.'],
        answer: 1,
        why: 'Only the parameter without & is a new object. The returned one is built right where it is needed.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Call three functions and count the copies.',
      lab: 'count-copies',
      rows: [
        { do: 'by_value(s) has a parameter without &. A new Song is made from s.', now: { copies: '1' } },
        { do: 'by_reference(s) has const &. It looks at s itself.', now: { copies: '0' } },
        { do: 'make() returns a local Song. It is built where it is needed, or moved: no copy.', now: { copies: '0' } },
        { do: 'Three numbers have been printed, one for each call.', out: '1 0 0' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which parameter?',
          ask: 'A function finds the longest name in a vector of names. How do you write the parameter?',
          work: ['It only looks, so no copy is needed: use &.', 'It changes nothing, so write const.', 'The answer goes back with return.'],
          answer: '`const std::vector<std::string>& names`.',
        },
        {
          title: 'Whose list grows?',
          ask: '`void add(std::vector<int> v) { v.push_back(9); }` is called with a list of 3 items. How many has the caller afterwards?',
          work: ['There is no &, so v is a copy.', 'The copy gets a fourth item.', 'The function ends, and the copy is gone.'],
          answer: 'Three. To change that, the parameter needs an `&`.',
        },
        {
          title: 'A very short vector',
          ask: 'The vector has one item. Does it still matter how it is handed over?',
          algo: 'pl-cpp-lif-pass',
          input: { a: '6' },
          answer: 'For one item, hardly. For meaning, yes: only `T&` changes the caller’s vector.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The C++ Core Guidelines', 'F.16 says the same: cheap types by value, others by reference to const.'],
        ['Functions of the library', '`std::string` compares, searches and joins through `const&`.'],
        ['Filling a list', 'A function with `std::vector<int>&` adds to the vector of the caller.'],
      ],
      avoid: [
        'The function keeps the value for good, in a member. Take `T` and move it in: one step fewer.',
      ],
    },
    { t: 'breakit', id: 'lost', title: 'One more in the cart', say: 'It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Returning a reference to a local variable.', 'Undefined behaviour: it is gone when the function ends.', 'Return the value.'],
        ['Taking `T&` for something that is only read.', 'A constant or a fresh result can’t be passed.', 'Write `const T&`.'],
      ],
      points: [
        'Look: `const T&`. Change: `T&`. Small or to keep: `T`.',
        'Return plain values. It is cheap.',
        'No `&`, no `*`: the function works on a copy.',
      ],
    },
    {
      t: 'make',
      id: 'no-negatives',
      title: 'Clean and count',
      task: 'The program has read numbers. Write `fix`: it sets every **negative** number in the vector to 0 and returns how many it changed.',
      tests: [
        { input: '4 -2 0 -9\n', output: '4 0 0 0\nchanged: 2\n' },
        { input: '1 0\n', output: '1 0\nchanged: 0\n' },
        { input: '-1\n', output: '0\nchanged: 1\n' },
      ],
      hints: ['fix has to work on the vector of main, not on a copy.', 'Two & are needed: one at the parameter, one in the loop.', '`int fix(std::vector<int>& v)` and `for (int& x : v)`'],
      slips: [
        { id: 'on-a-copy', out: ['4 -2 0 -9 \nchanged: 2\n', '1 0 \nchanged: 0\n', '-1 \nchanged: 1\n'], say: 'The count is right, but the numbers in main are the old ones. Something worked on a copy.' },
        { id: 'zeros-too', out: ['4 0 0 0 \nchanged: 3\n', '1 0 \nchanged: 1\n', '0 \nchanged: 1\n'], say: 'Too many are counted. A 0 is not negative, and nothing changes there.' },
      ],
    },
    { t: 'check', ids: ['lif-pa-choose', 'lif-pa-return', 'lif-pa-local'] },
    {
      t: 'deeper',
      title: 'Why return needs no std::move',
      blocks: [
        {
          t: 'md',
          md: `\`return r;\` for a local r usually builds r right in the place of the caller, so there is not even a move. This is called **copy elision**; for unnamed results, C++17 guarantees it. If it is not possible, r is moved by itself.

\`return std::move(r);\` gets in the way of that and can only make it slower.

Read more: Meyers, *Effective Modern C++*, Item 25. C++ Core Guidelines [F.16](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rf-in) for parameters and [F.48](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rf-return-move-local) for return. [eel.is/c++draft/class.copy.elision](https://eel.is/c++draft/class.copy.elision).`,
        },
      ],
    },
  ],
}

const rules: Page = {
  id: 'rules',
  title: 'All five, or none',
  summary: 'The rule of five, and the rule of zero.',
  blocks: [
    {
      t: 'start',
      title: 'Why a copy can break two objects',
      scene: 'You give a friend a copy of your locker key. At the end, each of you clears the locker out. The second one finds nothing.',
      before: 'For each class, the compiler writes the copy itself: it copies one member after the other.',
      trouble: 'For a pointer, that copies the address and not the block. Now two objects think they own it, and both delete it.',
      idea: 'If a class owns something by hand, it must say how to **copy, move and destroy** it. Better still: own nothing by hand.',
      like: [
        ['key', 'The key', 'the **pointer**'],
        ['lock', 'What is in the locker', 'the block from `new`'],
        ['people', 'Two people with a key', 'two owners of one block'],
      ],
      but: 'The second friend finds an empty locker. A second `delete` may bring the whole program down.',
      terms: [
        ['Owner', 'The object whose job it is to give the memory back.'],
        ['Deep copy', 'A copy that also copies what a pointer points to.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-lif-story-locker', caption: 'Give one more person a key, and see what they find.' },
    {
      t: 'reason',
      steps: [
        ['What did I really give my friend?', 'A key. I said "a copy", but there is still only one locker.'],
        ['When does that go wrong?', 'At the end, when each of us clears "our" locker out. The second one clears what is no longer ours.'],
        ['What did I mean to give?', 'A locker of their own, with the same things in it. That is more than copying a key.'],
        ['Does the compiler know which one I mean?', 'No. It copies what it sees, and for a pointer that is the address, the key.'],
        ['So who has to tell it?', 'I do: how to copy, how to hand over, how to clear out. If one of these is special, all of them are.'],
        ['Can I avoid all that?', 'Yes. Use members that know it already, such as vector and string. That is the **rule of zero**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-lif-owner', caption: 'The compiler copies member by member. For a pointer, that is not enough.' },
    { t: 'syntax', id: 'five', title: 'The five that belong together' },
    {
      t: 'recipe',
      title: 'How to stay out of trouble, and why',
      steps: [
        ['Take members that look after themselves: vector, string, unique_ptr.', 'Their copy, move and end are right already.'],
        ['Then write **none** of the five.', 'The compiler puts yours together from those of the members.'],
        ['If you must own something by hand, write all five.', 'One alone means the others are wrong.'],
        ['If there can be only one owner, forbid the copy with `= delete`.', 'An error while compiling is better than one at night.'],
      ],
    },
    {
      t: 'lab',
      id: 'zero',
      title: 'None at all',
      ask: {
        q: 'Playlist has a vector and none of the five. The copy gets one more song. What is printed?',
        options: ['3 3', '2 3', 'It stops with an error'],
        miss: ['The song went into the copy. The first one has a vector of its own.', '', 'That is for a plain pointer. A vector copies itself properly.'],
        answer: 1,
        why: 'The compiler copies the vector, and the vector knows how to copy itself. Nothing had to be written.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Copy a playlist without writing a line for it.',
      lab: 'zero',
      rows: [
        { do: 'a has a name and a vector with two songs.', now: { a: 'morning: one, two' } },
        { do: 'b is a copy. The compiler copies the string and the vector, each by its own rules.', now: { a: 'morning: one, two', b: 'morning: one, two' } },
        { do: 'A third song goes into b. a has a vector of its own.', now: { b: 'morning: one, two, three' } },
        { do: 'Print both sizes.', out: '2 3' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Which of the five?',
          ask: 'A class has a `std::string` and a `std::vector<int>`. Which of the five functions do you write?',
          work: ['The string copies, moves and destroys itself.', 'The vector does the same.', 'The compiler puts these together, member by member.'],
          answer: 'None.',
        },
        {
          title: 'What the compiler copies',
          ask: 'A class holds `int* p` from `new`, and writes no copy. After `Box b = a;` comes `*b.p = 5`. What does a see?',
          work: ['The compiler copies the member p, and that is an address.', 'Now a.p and b.p lead to the same int.', 'At the end, both would delete it.'],
          answer: 'The 5, for there is only one int.',
        },
        {
          title: 'A single item',
          ask: 'The block holds only one number. Are two owners less of a problem now?',
          algo: 'pl-cpp-lif-owner',
          input: { a: '7' },
          answer: 'No. It is not the number of items that counts, but that two of them give back one block.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['The C++ Core Guidelines', 'C.20: if you can avoid writing these operations, do.'],
        ['Inside the library', 'vector, string and the smart pointers have written the five, so you needn’t.'],
        ['Things from outside', 'A handle from a C library is put into one small class with all five.'],
      ],
      avoid: [
        'The class is a base of others. Then it needs a virtual destructor, which is another matter.',
      ],
    },
    { t: 'breakit', id: 'double-free', title: 'Copy the buffer', say: 'It should print 1 and end quietly.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting the old block in an assignment written by hand.', 'All looks right, but each assignment leaks one block.', 'Copy the new one first, then delete the old one.'],
        ['Forgetting `a = a` in an assignment written by hand.', 'The block is deleted before it is copied.', 'Copy first, then swap.'],
      ],
      points: [
        'Rule of zero: use members that clean up after themselves.',
        'Rule of five: if you write one, think of all five.',
        'The compiler copies a pointer, not what it points to.',
      ],
    },
    {
      t: 'make',
      id: 'deep',
      title: 'A copy of its own',
      task: '`Box` keeps its int behind a pointer. Write its **copy constructor and destructor**, so that the copy has its own int. The input is a value for a, then a new one for b. The assignment counts as written: `= delete` forbids it.',
      tests: [
        { input: '5 9\n', output: 'b starts with 5\n5 9\n' },
        { input: '-1 0\n', output: 'b starts with -1\n-1 0\n' },
        { input: '7 7\n', output: 'b starts with 7\n7 7\n' },
      ],
      hints: ['The copy needs a new int of its own, with the value of the other one.', '`Box(const Box& other) : p(new int(*other.p)) {}`', 'The destructor gives it back: `~Box() { delete p; }`'],
      slips: [
        { id: 'same-int', out: ['b starts with 5\n9 9\n', 'b starts with -1\n0 0\n', 'b starts with 7\n7 7\n'], say: 'Changing b changed a as well. Both still point to the same int.' },
        { id: 'value-lost', out: ['b starts with 0\n5 9\n', 'b starts with 0\n-1 0\n', 'b starts with 0\n7 7\n'], say: 'b has its own int, but it does not start with the value of a.' },
      ],
    },
    { t: 'check', ids: ['lif-ru-which', 'lif-ru-zero', 'lif-ru-default'] },
    {
      t: 'deeper',
      title: 'When do I need the five?',
      blocks: [
        {
          t: 'md',
          md: `Almost never. Only a class that manages one thing by hand, such as a file or a block from \`new\`, needs a destructor, and then the other four as well: copy constructor, copy assignment, move constructor, move assignment.

Everything else is built from such classes: \`std::vector\`, \`std::string\`, \`std::unique_ptr\`. The compiler then writes all five correctly. That is the **rule of zero**.

Read more: C++ Core Guidelines [C.20](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-zero) and [C.21](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-five). Meyers, *Effective Modern C++*, Item 17.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [life, copy, move, pass, rules]
