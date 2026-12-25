import type { Page } from '@/learn/types'

/* How objects live: the shared words. The Python is in in/python.ts. */

const names: Page = {
  id: 'names',
  title: 'Names point, they do not hold',
  summary: 'The one picture that explains most surprises in Python.',
  blocks: [
    {
      t: 'start',
      title: 'One thing, two names',
      scene: 'Your friend is called Priya at school and Pinky at home. If Priya gets a haircut, Pinky has short hair too. It was only ever one person.',
      before: 'Many people picture a variable as a box, and `b = a` as a copy in a second box.',
      trouble: 'Then it is a riddle why a changes when you only touched b.',
      idea: 'A name is a **label** tied to an object. `b = a` ties a second label to the same object.',
      like: [
        ['person', 'The one person', 'the **object**'],
        ['tag', 'Priya, Pinky', 'the **names** a and b'],
        ['scissors', 'A haircut: both names see it', '`b.append(9)`'],
      ],
      terms: [
        ['Object', 'What really lies in memory: a list, a number, a text.'],
        ['Mutable', 'Can be changed: lists, dicts, sets. Numbers, texts and tuples can’t.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-obj-story-person', caption: 'How many people are there, at each step?' },
    {
      t: 'reason',
      steps: [
        ['What does `b = a` copy?', 'Not the list. It would take long with a million items, and Python never does that by itself.'],
        ['What does it do, then?', 'It gives the same list a second name. Two labels, one thing.'],
        ['How would I notice?', 'Change it through one name, and look at it through the other.'],
        ['But `b = [0]` didn’t change a. Why?', 'That line changes no list. It takes the label b off, and ties it to something else.'],
        ['So which lines change the object?', 'Those that do something **to** it: `b.append(9)`, `b[0] = 5`. A plain `b = …` only moves the name.'],
        ['In one sentence?', '**Names point, objects change.**'],
      ],
    },
    { t: 'viz', algo: 'pl-py-obj-names', caption: 'append and = look alike. The arrows show the difference.' },
    { t: 'syntax', id: 'is', title: 'The same, or equal?' },
    {
      t: 'recipe',
      title: 'How to know what will change, and why',
      steps: [
        ['Draw an arrow from each name to its object.', 'Two arrows to one object explain nearly every surprise.'],
        ['Is there a method or `[ ] =`? Then the object changes.', 'All its names see it.'],
        ['Is there only `name =`? Then the arrow moves.', 'The object and the other names stay as they are.'],
        ['If in doubt, ask `a is b`.', 'True means one object.'],
      ],
    },
    {
      t: 'lab',
      id: 'argument',
      title: 'Into a function',
      ask: {
        q: 'What is printed?',
        options: ['[1, 2, 3]', '[1, 2]', '[9]'],
        miss: ['', 'append changes the one list that both names point to.', 'xs = [9] only moves the name inside.'],
        answer: 0,
        why: 'The function gets a pointer to the same list. append changes it. = then moves only its own name.',
      },
    },
    {
      t: 'worked',
      title: 'Another number, step by step',
      goal: 'Put 7 in, through the name b. What does a show?',
      algo: 'pl-py-obj-names',
      input: { x: '7' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Handing it over',
          ask: '`def add_om(names): names.append("Om")`. You call it with your list. Does your list have Om in it afterwards?',
          work: ['`names` is one more label for your list.', '`append` changes the list itself.', 'When the function ends, only the label goes away.'],
          answer: 'Yes. If the function had said `names = names + ["Om"]`, no.',
        },
        {
          title: 'Two empty lists',
          ask: '`a = []`, `b = []`, `c = a`. Which are equal, and which are the same?',
          work: ['All three are empty, so `a == b` and `a == c` are True.', '`[]` made a new list each time: `a is b` is False.', '`c = a` made none: `a is c` is True.'],
          answer: 'All are equal. Only a and c are the same.',
        },
        {
          title: 'Put in a 0',
          ask: 'b gets a 0 at the end. What does a show?',
          algo: 'pl-py-obj-names',
          input: { x: '0' },
          answer: '[1, 2, 0]. It was one list when the 0 went in.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Handing over large data', 'A function gets the arrow, not a copy. That is quick.'],
        ['Changing a list for the caller', '`sort` and `append` work on the list itself.'],
        ['Asking for None', '`x is None`, because there is only one None.'],
      ],
      avoid: [
        'Comparing numbers or texts with `is`. Use `==`.',
        'Changing a list you were given, when the caller doesn’t expect it.',
      ],
    },
    { t: 'breakit', id: 'rows', title: 'An empty board', say: 'It should print [[1, 0], [0, 0]].' },
    {
      t: 'recap',
      mistakes: [
        ['Writing `b = a` to keep the old state.', 'Both change.', '`b = a[:]` or `a.copy()`'],
        ['Writing `a = a.sort()`.', 'a is `None`.', 'sort changes the list and gives nothing back. Just `a.sort()`.'],
      ],
      points: [
        '`=` ties a name, it never copies.',
        'Changing an object is seen through all its names.',
        '`==` compares values, `is` asks for the same object.',
      ],
    },
    {
      t: 'make',
      id: 'without',
      title: 'Leave the old one alone',
      task: 'Write `without(xs, x)`: a **new** list without any x. The old list must not change. The program prints the new list, the old one, and whether they are the same object.',
      tests: [
        { input: '3 1 3 2 3\n3\n', output: '[1, 2] [3, 1, 3, 2, 3] False\n' },
        { input: '5 6\n7\n', output: '[5, 6] [5, 6] False\n' },
      ],
      hints: ['A comprehension always makes a new list.', '`[y for y in xs if y != x]`.', 'Do not call `xs.remove`: it changes the list of the caller.'],
      slips: [
        { id: 'in-place', out: ['[1, 2] [1, 2] True\n', '[5, 6] [5, 6] True\n'], say: 'The old list has changed as well, because it is the same one. Build a new list.' },
        { id: 'first-only', out: ['[1, 3, 2, 3] [3, 1, 3, 2, 3] False\n', '[5, 6] [5, 6] False\n'], say: 'Only the first 3 is gone. remove takes away one at a time.' },
      ],
    },
    { t: 'check', ids: ['ob-na-is', 'ob-na-kind', 'ob-na-plus'] },
    {
      t: 'deeper',
      title: 'Why x is 5 can surprise you',
      blocks: [
        {
          t: 'md',
          md: `Python keeps one object for each small number from −5 to 256, and shares some texts. So \`a is b\` can be True for equal small numbers and False for large ones. That is a detail of CPython, and may change.

The rule: \`==\` for values. \`is\` only for \`None\`, \`True\`, \`False\`, and for the question "is it the very same object?".

Numbers, texts and tuples cannot be changed. For them you never notice that they are shared. For lists, dicts and sets, you do.

Python hands arguments over neither "by value" nor "by reference", but **by assignment**: the parameter is one more name for the object.

Read more: Ned Batchelder, [Facts and Myths about Python Names and Values](https://nedbatchelder.com/text/names.html). [Objects, values and types](https://docs.python.org/3/reference/datamodel.html#objects-values-and-types). Ramalho, *Fluent Python*, chapter 6.`,
        },
      ],
    },
  ],
}

const copies: Page = {
  id: 'copies',
  title: 'Copies: one level, or all the way down',
  summary: 'A copy of a list of lists shares the lists inside.',
  blocks: [
    {
      t: 'start',
      title: 'A copy of the folder, or of the papers too?',
      scene: 'You copy the list on the front of a folder. The list is yours now. But it names the same papers in the same cupboard as before.',
      before: 'You write `b = a[:]` and believe that everything is copied.',
      trouble: 'Only the outer list is new. Change a mark inside b, and it has changed in a too.',
      idea: '`copy` makes a new **outer** list and shares what is inside. `deepcopy` copies everything, **all the way down**.',
      like: [
        ['list', 'A new list on the front', 'the new **outer** list'],
        ['archive', 'The same papers in the cupboard', 'the shared **inner** lists'],
        ['printer', 'Copying every single paper', '`deepcopy`'],
      ],
      terms: [
        ['Shallow copy', 'A copy of the outermost level only.'],
        ['Deep copy', 'A copy of all levels.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-obj-story-cupboard', caption: 'When do the two lists begin to disagree, and when don’t they?' },
    {
      t: 'reason',
      steps: [
        ['I want to try something out, and keep the old state. What do I need?', 'Two lists. A second name is not enough.'],
        ['What does `copy` give me?', 'A new outer list. Each place in it points to the same thing as before.'],
        ['When is that enough?', 'When the things inside can’t change: numbers and texts. Then I can only exchange them, and that happens in my own list.'],
        ['When is it not enough?', 'When there are lists inside. I can reach into them, and there both copies meet.'],
        ['What would be safe?', 'To copy what is inside, too, and what is inside that. All the way down.'],
        ['What are the two called?', 'A **shallow copy**, one level, and a **deep copy**, all levels.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-obj-copy', caption: 'Write deepcopy and compare the arrows.' },
    { t: 'syntax', id: 'copy', title: 'Ways to copy' },
    {
      t: 'recipe',
      title: 'Which copy do you need, and why?',
      steps: [
        ['Will anything be changed at all?', 'If not, you need no copy.'],
        ['Are there only numbers and texts inside? Then `a[:]` or `a.copy()`.', 'They can’t change, so sharing them does no harm.'],
        ['Are there lists or dicts inside that will change? Then `deepcopy`.', 'Otherwise both sides see the change.'],
        ['For a table, `[row[:] for row in board]`.', 'Exactly two levels, and faster.'],
      ],
    },
    {
      t: 'lab',
      id: 'slice',
      title: 'Copied with [:]',
      ask: {
        q: 'What is printed?',
        options: ['[[1, 5], [2]]', '[[1], [2]]', '[[1, 5], [2], [3]]'],
        miss: ['', 'The inner lists are shared.', 'The [3] goes only into b, whose outer list is its own.'],
        answer: 0,
        why: 'The outer lists are two, the inner ones are shared.',
      },
    },
    {
      t: 'worked',
      title: 'With deepcopy',
      goal: 'The same steps, and now the mark becomes 95. What does a show?',
      algo: 'pl-py-obj-copy',
      input: { k: 'deepcopy', x: '95' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Undo in a game',
          ask: 'The board is a list of three rows. Before each move you keep a copy. Is `board[:]` enough?',
          work: ['`board[:]` has three places, and they point to the same three rows.', 'A move writes into a row.', 'So the “old” board shows the move as well.'],
          answer: 'No. `[row[:] for row in board]` copies each row.',
        },
        {
          title: 'A row of zeros',
          ask: '`board = [[0] * 3] * 3`, then `board[0][0] = 1`. How many ones do you see?',
          work: ['`[0] * 3` makes one row.', '`* 3` puts **the same** row in three places.', 'Writing into it shows up three times.'],
          answer: 'Three. `[[0] * 3 for _ in range(3)]` makes three rows.',
        },
        {
          title: 'Zero, and one level',
          ask: 'With `copy`, the mark becomes 0. What does a say?',
          algo: 'pl-py-obj-copy',
          input: { k: 'copy', x: '0' },
          answer: 'a has the 0 too. Its name is still om.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Undo', 'Keep a copy of the board before each move.'],
        ['Trying something out', 'Change the copy. If it fails, throw it away.'],
        ['Keeping data safe', 'A class copies the list it was given.'],
      ],
      avoid: [
        'The data is very large, and only one place changes. Copy only that part.',
        'The object holds an open file. That can’t be copied.',
      ],
    },
    { t: 'breakit', id: 'default', title: 'Each one a new list', say: "It should print ['om'] on the second line." },
    {
      t: 'recap',
      mistakes: [
        ['Copying a dict of lists with `d.copy()`.', 'The lists inside are shared.', '`deepcopy(d)`'],
        ['Writing `import copy` and then `copy(a)`.', '`TypeError: \'module\' object is not callable`', '`copy.copy(a)`, or `from copy import copy`.'],
      ],
      points: [
        '`a[:]`, `a.copy()` and `list(a)` copy one level.',
        '`deepcopy` copies all levels, and notices rings.',
        'Sharing is only a problem if something changes.',
      ],
    },
    { t: 'arrange', id: 'backup', title: 'Keep the old state', goal: 'Save the board, change it, and go back. It prints [[1, 2], [3, 4]].' },
    {
      t: 'make',
      id: 'history',
      title: 'Undo',
      task: 'A board has 2 × 2 zeros. `r c v` writes v, `undo` takes back the **last** change, if there is one. Print the board at the end.',
      tests: [
        { input: '0 0 5\n1 1 7\nundo\n', output: '[[5, 0], [0, 0]]\n' },
        { input: 'undo\n0 1 3\n0 1 4\nundo\n', output: '[[0, 3], [0, 0]]\n' },
      ],
      hints: ['Before each change: put a copy of the board into `history`.', 'The board has lists inside: `copy.deepcopy(board)`.', '`undo`: `if history: board = history.pop()`.'],
      slips: [
        { id: 'shallow', out: ['[[5, 0], [0, 7]]\n', '[[0, 4], [0, 0]]\n'], say: 'undo has no effect: the saved boards share their rows with the real one. Copy the rows, too.' },
        { id: 'to-start', out: ['[[0, 0], [0, 0]]\n', '[[0, 0], [0, 0]]\n'], say: 'undo goes back to the very beginning. Take back only the last change.' },
      ],
    },
    { t: 'check', ids: ['ob-co-which', 'ob-co-times', 'ob-co-tuple'] },
    {
      t: 'deeper',
      title: 'What does it cost?',
      blocks: [
        {
          t: 'md',
          md: `\`deepcopy\` goes through everything and remembers what it has copied already, so that rings and shared parts stay right. For large data that is slow. If you know the shape, \`[row[:] for row in board]\` is far faster.

Often the best copy is none: if nothing is changed, everything may be shared. That is why tuples and frozen dataclasses are so pleasant.

If a function keeps a list it was given, copy it: \`self.items = list(items)\`. Then the caller can go on using theirs. As a bonus, it accepts tuples and generators.

Read more: [copy](https://docs.python.org/3/library/copy.html). Ramalho, *Fluent Python*, chapter 6. Slatkin, *Effective Python*, "Use None and Docstrings to Specify Dynamic Default Arguments".`,
        },
      ],
    },
  ],
}

const count: Page = {
  id: 'count',
  title: 'When does an object go?',
  summary: 'Each one counts its names. At 0 it is gone.',
  blocks: [
    {
      t: 'start',
      title: 'Who switches the light off?',
      scene: 'The light should go off when the last person leaves the room. A counter at the door goes up when someone comes in, and down when someone goes.',
      before: 'In languages such as C, you give memory back yourself.',
      trouble: 'Too early, and someone still uses it. Forgotten, and the program grows and grows.',
      idea: 'Each object **counts** the names that point to it. When the count reaches 0, nobody can reach it any more, and it is removed.',
      like: [
        ['people', 'People in the room', '**names** that point to the object'],
        ['number', 'The counter at the door', 'the **reference count**'],
        ['moon', 'The light goes off', 'the object is **removed**'],
      ],
      terms: [
        ['Reference', 'An arrow to an object: from a name, a list or an attribute.'],
        ['Weak reference', 'An arrow that isn’t counted.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-obj-story-light', caption: 'Try “in in out”. Is the light off?' },
    {
      t: 'reason',
      steps: [
        ['When may an object be thrown away?', 'When nobody can use it any more. Not earlier.'],
        ['Who can use it?', 'Whoever has a way to it: a name, a place in a list, a value in another object.'],
        ['Do I have to search the program for them?', 'That would take long. It is enough to know **how many** there are.'],
        ['When does the number change?', 'When a name begins to point there, one more. When it points elsewhere or ends, one less.'],
        ['And at 0?', 'Nobody can ever ask for it again. So it can go at once, and its memory is free.'],
        ['What is it called?', '**Reference counting**. You never call it, Python does it with every `=`.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-obj-count', caption: 'The count is kept inside each object.' },
    { t: 'syntax', id: 'life', title: 'Watch it live and go' },
    {
      t: 'recipe',
      title: 'How to find out why something stays, and why',
      steps: [
        ['Write down who points to it: names, lists, dicts, attributes.', 'Each of them counts.'],
        ['`del a` takes away one arrow.', 'The object goes only with the last one.'],
        ['Look for collections that only grow.', 'They hold on to everything ever put in.'],
        ['For a cache, use a `WeakValueDictionary`.', 'It doesn’t keep its objects alive.'],
      ],
    },
    {
      t: 'lab',
      id: 'del-name',
      title: 'del',
      ask: {
        q: 'What is printed?',
        options: ['[1, 2]', 'NameError', '[]'],
        miss: ['', 'a is gone, but b is asked for.', 'del a does not touch the list.'],
        answer: 0,
        why: 'del takes away the name a, not the list. b still points to it.',
      },
    },
    {
      t: 'worked',
      title: 'The other name goes first',
      goal: 'Now b lets go of the film before a does. When is it gone?',
      algo: 'pl-py-obj-count',
      input: { o: 'b' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Inside a function',
          ask: 'A function makes a list with a million numbers and returns their sum. What happens to the list?',
          work: ['One name points to it, and that name lives in the function.', 'The function ends, and the name is gone: 0.'],
          answer: 'It is removed right there. You don’t have to do anything.',
        },
        {
          title: 'Why is it still there?',
          ask: 'You write `del photo`, but the memory doesn’t shrink. The photo also stands in the list `album`.',
          work: ['Two arrows point to the photo: the name, and a place in the list.', '`del` takes away one of them. One is left.'],
          answer: '`del` removes a name, not an object. Take it out of the album, too.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Programs that grow and grow', 'Something still points to the old objects. Now you know what to look for.'],
        ['Caches', 'Keep a picture only as long as somebody uses it.'],
        ['Understanding why you rarely clean up yourself', 'Most objects go by themselves.'],
      ],
      avoid: [
        'Closing files this way. Write `with`, then you know when it happens.',
        'Putting important work into `__del__`. The moment isn’t certain.',
      ],
    },
    { t: 'breakit', id: 'keeps', title: 'Only the last two', say: 'It should print 2.' },
    {
      t: 'recap',
      mistakes: [
        ['Using `del a` to empty a list.', 'The list lives on under its other names.', '`a.clear()` empties it for all.'],
        ['Expecting memory back while a list still holds the objects.', 'Nothing is freed.', 'Take them out of the list too.'],
      ],
      points: [
        'Every name, list or attribute that points to it counts.',
        'At 0 the object is gone at once, in the usual Python.',
        '`del` removes a name, not an object.',
      ],
    },
    {
      t: 'make',
      id: 'weak',
      title: 'Who is still there?',
      task: 'The program keeps pictures in a dict while somebody uses them. `open x` starts using x, `close x` ends it. After each line print how many pictures are **alive**. Use a WeakValueDictionary for the cache.',
      tests: [
        { input: 'open a\nopen b\nclose a\nopen b\n', output: '1\n2\n1\n1\n' },
        { input: 'open a\nclose a\n', output: '1\n0\n' },
      ],
      hints: ['`cache = WeakValueDictionary()` holds pictures without counting.', '`in_use[name] = cache[name]` is a real pointer, which counts.', 'close: `del in_use[name]`. No other name may point to it, not even `pic`.'],
      slips: [
        { id: 'strong', out: ['1\n2\n2\n2\n', '1\n1\n'], say: 'Closed pictures stay alive, because the cache itself holds on to them. A normal dict counts.' },
        { id: 'leftover', out: ['1\n2\n1\n1\n', '1\n1\n'], say: 'The last picture stays alive. Another name, pic, still points to it.' },
      ],
    },
    { t: 'check', ids: ['ob-cn-count', 'ob-cn-del', 'ob-cn-close'] },
    {
      t: 'deeper',
      title: 'Do not rely on the moment',
      blocks: [
        {
          t: 'md',
          md: `Counting is how **CPython** does it, the usual Python. Others, such as PyPy, clean up later. So never count on a file being closed because its name is gone. Write \`with\`.

\`sys.getrefcount(x)\` shows the count, always one more than you think: its own parameter points to x as well. Objects such as None are "immortal" since Python 3.12, and their count no longer changes.

\`__del__\` runs just before an object goes. You hardly ever need it. \`weakref.finalize\` is safer.

If a program grows and grows, something still points to the objects: a cache, a global list, a closure. \`tracemalloc\` shows where they were made.

Read more: [Reference counting](https://docs.python.org/3/glossary.html#term-reference-count), [weakref](https://docs.python.org/3/library/weakref.html). Ramalho, *Fluent Python*, chapter 6. Beazley and Jones, *Python Cookbook*, recipe 8.23.`,
        },
      ],
    },
  ],
}

const ring: Page = {
  id: 'ring',
  title: 'Rings, and who collects them',
  summary: 'What counting alone can never clean up.',
  blocks: [
    {
      t: 'start',
      title: 'Two who hold on to each other',
      scene: 'Two people wait in a hall. Each says: “I’ll go when the other one goes.” Everyone else has left, and the light is still on.',
      before: 'With counting alone, you would have to cut every ring by hand.',
      trouble: 'Miss one, and its objects stay in memory until the program ends.',
      idea: 'Two objects that point to **each other** never reach 0. A second helper, the **collector**, looks for such rings and removes them.',
      like: [
        ['people', 'The two who wait', 'two objects in a **ring**'],
        ['number', 'The counter still shows 2', 'the count never reaches 0'],
        ['person', 'The caretaker who walks round now and then', 'the **garbage collector**'],
      ],
      terms: [
        ['Ring', 'Arrows that lead back to where they started. Also called a cycle.'],
        ['Garbage', 'Objects that no name can reach any more.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-obj-story-hall', caption: 'Why does counting not help here?' },
    {
      t: 'reason',
      steps: [
        ['When does counting go wrong?', 'When an object is only held by something that should itself be gone.'],
        ['How can that be?', 'Asha’s object names Ravi, and Ravi’s names Asha. Each is held by the other, so each count stays at 1.'],
        ['Does anybody need the two?', 'No. No name in the program leads to them. They only hold each other.'],
        ['So which question should be asked?', 'Not “how many point to it?”, but “can one get there from the program?”'],
        ['Why not always ask that?', 'It means walking through many objects, and that takes time. So Python does it only now and then.'],
        ['Who does it?', 'The **garbage collector**. Counting does the daily work, the collector finds the rings.'],
      ],
    },
    { t: 'viz', algo: 'pl-py-obj-ring', caption: 'Two arrows in a circle.' },
    { t: 'syntax', id: 'gc', title: 'The collector' },
    {
      t: 'recipe',
      title: 'How to deal with rings, and why',
      steps: [
        ['Usually do nothing.', 'The collector comes by itself.'],
        ['If you walk through such data yourself, keep a set of the ids you have seen.', 'Otherwise you go round for ever.'],
        ['Must something go at once? Let one side point weakly, with `weakref`.', 'Then there is no ring to begin with.'],
        ['While looking for a fault, call `gc.collect()`.', 'It shows whether rings were the reason.'],
      ],
    },
    {
      t: 'lab',
      id: 'self-list',
      title: 'A list in itself',
      ask: {
        q: 'What is printed?',
        options: ['[1, [...]]', 'It never ends', 'RecursionError'],
        miss: ['', 'Python notices the ring while printing.', 'It is found before that.'],
        answer: 0,
        why: 'The list contains a pointer to itself. Python prints [...] in place of the ring.',
      },
    },
    {
      t: 'worked',
      title: 'Two other people',
      goal: 'Om and Zoya are friends, and both names let go. Who finds them?',
      algo: 'pl-py-obj-ring',
      input: { p: 'Om', q: 'Zoya' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A list in itself',
          ask: '`a = []`, then `a.append(a)`, then `del a`. Who removes the list?',
          work: ['Two arrows: the name, and the place inside the list.', '`del a` takes one away. The count stays at 1.', 'The list only holds itself.'],
          answer: 'The collector. The smallest ring has one object in it.',
        },
        {
          title: 'A family tree',
          ask: 'Each child names its mother, and each mother has a list of her children. Is that a ring?',
          work: ['From mother to child, and back from child to mother. Yes.', 'It works, and the collector cleans up some day.', 'If it should go at once, let the way back be weak: `weakref`.'],
          answer: 'Yes, a ring for each child.',
        },
        {
          title: 'Two others',
          ask: 'Zoya and Ravi are friends. How many objects does the collector find?',
          algo: 'pl-py-obj-ring',
          input: { p: 'Zoya', q: 'Ravi' },
          answer: 'The names don’t matter: it is the same ring.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Trees with a way back up', 'A child that knows its parent makes a ring.'],
        ['Networks', 'Friends, roads and links between pages lead back.'],
        ['Copying such data', '`deepcopy` remembers what it has copied, so rings are no trouble.'],
      ],
      avoid: [
        'Calling `gc.collect()` all the time. It looks through everything and costs time.',
        'Weak arrows everywhere. An object may be gone while you still need it.',
      ],
    },
    { t: 'breakit', id: 'walk', title: 'How many friends?', say: 'It should print 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing data with a ring as JSON.', '`ValueError: Circular reference detected`', 'Write names or numbers in place of the arrow back.'],
        ['Using a weak reference without the brackets: `r.name`.', '`AttributeError`', '`r()` gives the object, or `None` if it is gone.'],
      ],
      points: [
        'Counting can’t clean up rings; the collector can.',
        'Whoever walks through a ring must remember where they were.',
        'A weak arrow doesn’t count, so it closes no ring.',
      ],
    },
    { t: 'arrange', id: 'parent', title: 'A child that knows its parent', goal: 'The child points to its parent only weakly, so there is no ring. It prints Asha None.' },
    {
      t: 'make',
      id: 'sizes',
      title: 'How many objects?',
      task: 'Write `count(x)`: how many **different** lists hang together, starting with x and following the lists inside. The same list counts **once**, and rings must not trouble you.',
      tests: [
        { input: 'ring\n', output: '2\n' },
        { input: 'shared\n', output: '3\n' },
        { input: 'flat\n', output: '1\n' },
      ],
      hints: ['Keep a set of the ids you have seen: `id(x)`.', 'Lists have no hash, so x itself cannot go into a set.', 'Take one from a list `todo`, and put in every list inside it that is not known yet.'],
      slips: [
        { id: 'twice', out: ['2\n', '4\n', '1\n'], say: 'In "shared" one list is counted twice. Two pointers can lead to the same object.' },
        { id: 'equal', out: ['2\n', '2\n', '1\n'], say: 'Two lists that only look the same were taken for one. Compare with id, not with their contents.' },
      ],
    },
    { t: 'check', ids: ['ob-ri-count', 'ob-ri-who', 'ob-ri-weak'] },
    {
      t: 'deeper',
      title: 'How the collector finds a ring',
      blocks: [
        {
          t: 'md',
          md: `It looks only at objects that can hold others: lists, dicts, your own classes. For each it takes the count and subtracts the pointers that come **from inside** the group. If something is left, somebody outside needs it. What ends at 0 can only be reached from the ring itself, and is removed.

New objects are looked at often, old ones seldom, because most objects die young.

You need not break rings by hand. It matters only when there are millions, or when something should go at once. Then let one side point **weakly**, with \`weakref\`.

Read more: [gc](https://docs.python.org/3/library/gc.html), [Garbage collector design](https://github.com/python/cpython/blob/main/InternalDocs/garbage_collector.md) by the people who wrote it. Beazley and Jones, *Python Cookbook*, recipe 8.23.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [names, copies, count, ring]
