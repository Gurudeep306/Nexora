import type { Page } from '@/learn/types'

/* RAII and smart pointers: the shared words. The C++ is in in/cpp.ts. */

const scope: Page = {
  id: 'scope',
  title: 'The brace cleans up',
  summary: 'Give every resource an owner.',
  blocks: [
    { t: 'viz', algo: 'pl-cpp-rai-scope', caption: 'Try 3, then −1. Only one of the two pointers is safe every time.' },
    { t: 'syntax', id: 'guard', title: 'Take in the constructor, give back in the destructor' },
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
    { t: 'breakit', id: 'count-open', title: 'How many are open?', say: 'It should print read 5, then 0 open.' },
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
    { t: 'viz', algo: 'pl-cpp-rai-unique' },
    { t: 'syntax', id: 'unique', title: 'Make one, use it, hand it on' },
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
    { t: 'breakit', id: 'pass-on', title: 'Give the toy away', say: 'It should print got a car.' },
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
    { t: 'viz', algo: 'pl-cpp-rai-shared' },
    { t: 'syntax', id: 'shared', title: 'Copying is allowed here' },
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
    { t: 'breakit', id: 'same-score', title: 'One score for two players', say: 'Both play on one team, so it should print 5 5.' },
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
    { t: 'viz', algo: 'pl-cpp-rai-ring', caption: '`Owner` is short for `std::shared_ptr<Node>`. Write weak in the field, and run it again.' },
    { t: 'syntax', id: 'weak', title: 'Ask before you use it' },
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
    { t: 'breakit', id: 'friends', title: 'Two friends say bye', say: 'It should print end, and then bye twice.' },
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
