import type { Page } from '@/learn/types'

/* The STL in one picture: the shared words. The C++ is in in/cpp.ts. */

const parts: Page = {
  id: 'parts',
  title: 'Three parts that fit',
  summary: 'Containers, algorithms, iterators.',
  blocks: [
    {
      t: 'opening',
      title: 'What this track is for',
      points: [
        ['rocket', 'Why it was made', 'Bjarne Stroustrup began it in 1979 as “C with Classes”: programs as fast as in C, with classes as in the language Simula.'],
        ['chip', 'What it is good at', 'Work close to the machine that must be quick and still has many parts: games, browsers, databases, other languages.'],
        ['library', 'A library you can trust', 'Containers and algorithms are ready. You learn what each one costs, and choose.'],
        ['bin', 'Clearing up by itself', 'No garbage collector runs. Each object is destroyed at a moment you can point at, and gives back what it holds.'],
        ['shield', 'What it asks of you', 'Few checks happen while a program runs. A wrong position may give a wrong answer and no message, so good habits matter.'],
      ],
      stops: [
        ['The STL in one picture', 'You can use one search on any container.'],
        ['vector, deque, list and array', 'You can say what each one costs, and pick.'],
        ['map, set and the unordered ones', 'You can find things by name, and count them.'],
        ['stack, queue and priority_queue', 'You can serve the newest, the oldest or the most urgent first.'],
        ['Algorithms', 'You can sort, search and clean up without writing the loop.'],
        ['pair, tuple, optional and ranges', 'You can return two answers, or none, and say so.'],
        ['Classes and objects', 'You can build a type that keeps its own rules.'],
        ['Construct, copy, move, destroy', 'You know when an object begins, is copied, and ends.'],
        ['Operator overloading', 'Your own types can be added, compared and printed.'],
        ['Inheritance', 'You can build one type on another, and know when not to.'],
        ['Virtual calls and the vtable', 'One call can do the right thing for many types.'],
        ['RAII and smart pointers', 'Memory and files are given back, whatever happens.'],
        ['Templates', 'You can write a function once, for every type.'],
        ['Threads', 'You can do two things at once without breaking either.'],
      ],
    },
    {
      t: 'start',
      title: 'Why the library has three parts',
      scene: 'Your keys are in the drawer, on the shelf or in the bag. You search each one the same way: this place, the next place, until nothing is left.',
      before: 'Without shared parts, every kind of container needs its own search, its own count and its own sort.',
      trouble: 'Ten containers and sixty jobs make 600 pieces to write, and each one can hold a bug.',
      idea: 'Write the search **once**. Let it ask for places only, and it works wherever there are places.',
      like: [
        ['box', 'Drawer, shelf or bag', 'the **container**'],
        ['pin', 'The place you look at now', 'the **iterator**'],
        ['search', 'Looking, place by place', 'the **algorithm**'],
      ],
      but: 'You see at a glance when a drawer is empty. An algorithm must be told where to stop.',
      terms: [
        ['Container', 'An object that holds other items, such as `std::vector`.'],
        ['Algorithm', 'Here: a ready function of the library that works on many items, such as `std::find`.'],
        ['`end()`', 'The place just after the last item. Nothing is stored there.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-stl-story-keys', caption: 'A drawer and a shelf, and the search is the same. Try 0: the keys are nowhere.' },
    {
      t: 'reason',
      steps: [
        ['What do I do in the drawer?', 'Look at one place, then the next, until I see the keys or the places run out.'],
        ['And on the shelf?', 'The same. The shelf looks different, but my search does not change at all.'],
        ['So what does the search really need to know?', 'Where to begin, how to get to the next place, and where the places stop. Not whether it is a drawer.'],
        ['How do I say "not there"?', 'I have walked past the last place. So the stop itself can be the answer: I ended there, and found nothing.'],
        ['Who should know how to step, then?', 'The drawer or the shelf, because only it knows how its places hang together. It hands me a place, and the place can step on.'],
        ['What are the three parts called?', 'What holds the things is a **container**, a place in it is an **iterator**, and the search is an **algorithm**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-stl-find', caption: 'The vector holds the items. find does the looking. begin and end are all it is told.' },
    { t: 'syntax', id: 'find', title: 'One line, three parts' },
    {
      t: 'recipe',
      title: 'How to use an algorithm, and why each step is there',
      steps: [
        ['Fill a container.', 'It decides how the items are kept.'],
        ['Include `<algorithm>`.', 'The ready functions live there, outside of every container.'],
        ['Call it with `begin()` and `end()`.', 'It must know where to start and where to stop, nothing else.'],
        ['Compare the answer with `end()`.', 'That is how it says "not there".'],
      ],
    },
    {
      t: 'lab',
      id: 'swap-container',
      title: 'Swap the container',
      ask: {
        q: 'The same call to find runs on a vector, a list and a set. What does it print?',
        options: ['vector', 'vector, list and set', 'It does not compile for the list'],
        miss: ['A list and a set have places too, so find can walk them.', '', "find never asks for list's own member. It only uses ++ and *."],
        answer: 1,
        why: 'find only steps from place to place, and every container can do that.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Ask three different containers for a 9, with one and the same algorithm.',
      lab: 'swap-container',
      rows: [
        { do: 'Put 7, 3 and 9 into a vector, a list and a set.' },
        { do: 'The vector: find looks at 7, then 3, then 9. It stops there, so the answer is not the end.', out: 'vector' },
        { do: 'The list keeps each item in a box of its own. The three looks are the same.', out: 'list' },
        { do: 'The set keeps its items sorted: 3, 7, 9. The 9 is again the third look.', out: 'set' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Counting red cars',
          ask: 'A car park has two floors, with 3 and 4 cars. How would one search count the red ones on both?',
          work: ['The job is the same on each floor: go from car to car, and add one for a red one.', 'Give it the first floor: from its first place to its end. Say it finds 1.', 'Give the same job the second floor. Say it finds 2.', 'Add the two answers: 1 + 2 is 3.'],
          answer: 'One algorithm, `std::count`, called twice. Only the places change.',
        },
        {
          title: 'Looking in one part only',
          ask: 'A shelf holds 4, 8, 6, 8. You look for an 8, but only behind the first one. What do you change?',
          work: ['The first search stops at place 1, on the first 8.', 'Begin again at the place just behind it, place 2.', '6 is no match, and the item after it is an 8. Stop at place 3.'],
          answer: 'The place where it begins, not the search. The answer is the last place.',
        },
        {
          title: 'Nothing to find',
          ask: 'The animation looked for a 9 and found it. What does find hand back when you look for a 5?',
          algo: 'pl-cpp-stl-find',
          input: { a: '7 3 9', x: '5' },
          answer: '`end()`, the place after the last item. It was reached because no item matched.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Everyday work on lists', 'Search, count, sort, reverse and copy are all ready to use.'],
        ['Inside a compiler', 'LLVM, the project behind Clang, uses these parts heavily. Its own vector can be walked the same way.'],
        ['Your own container', 'Give it `begin()` and `end()`, and the ready algorithms work on it.'],
      ],
      avoid: ['A set or a map has a `find` of its own. It knows the order of its items and is much faster.'],
    },
    { t: 'breakit', id: 'member-find', title: 'Is 9 in there?', say: 'It should print found.' },
    {
      t: 'recap',
      mistakes: [
        ['Reading `*it` without asking first.', 'It works until the item is missing. Then anything can happen.', 'Compare `it` with `end()` before you use it.'],
        ['Taking `begin()` from one container and `end()` from another.', 'The walk never meets its end, and the program may crash.', 'Take both from the same container.'],
      ],
      points: [
        'A container holds. An algorithm works. An iterator connects the two.',
        '`end()` is after the last item. As an answer it means "not there".',
        'One call to `std::find` fits a vector, a list and a set.',
      ],
    },
    {
      t: 'make',
      id: 'where',
      title: 'Where is it?',
      task: 'The program has read a number `x` and then a vector `v`. Print the position of the first `x`, counting from 0, or `none`.',
      tests: [
        { input: '9\n7 3 9 4 9\n', output: '2\n' },
        { input: '7\n7 3\n', output: '0\n' },
        { input: '5\n7 3 9\n', output: 'none\n' },
      ],
      slips: [
        { id: 'no-check', out: ['2\n', '0\n', '3\n'], say: 'Look at the number that is not in v. find handed back end there, and you printed its position. Compare with `v.end()` first.' },
        { id: 'one-more', out: ['3\n', '1\n', 'none\n'], say: 'Each position is one too high. The first item is at position 0, and `it - v.begin()` already gives that.' },
      ],
      hints: ['`std::find` hands back a place. Keep it: `auto it = …`.', 'If `it == v.end()`, the number is not there.', 'The position is how far the place is from the start: `it - v.begin()`.'],
    },
    { t: 'check', ids: ['stl-parts-match', 'stl-parts-end', 'stl-parts-why'] },
    {
      t: 'deeper',
      title: 'Why it is built this way',
      blocks: [
        {
          t: 'md',
          md: `Say a library has 10 containers and 60 algorithms. Written for each other directly, that is 600 functions. With iterators in between it is 10 + 60 = 70 pieces, and **your** container works with all 60 algorithms on the day you give it iterators.

Alexander Stepanov designed it so, and it joined standard C++ in the 1990s. "STL" is the old name of that library. Today it means the containers, iterators and algorithms of the C++ standard library.

Read more: Josuttis, *The C++ Standard Library*, chapter 6. Stroustrup, *A Tour of C++*, the chapters on containers and algorithms. The standard's own list of algorithms: [eel.is/c++draft/algorithms](https://eel.is/c++draft/algorithms).`,
        },
      ],
    },
  ],
}

const iterators: Page = {
  id: 'iterators',
  title: 'An iterator is a place',
  summary: 'Step with ++, read with *, stop at end.',
  blocks: [
    {
      t: 'start',
      title: 'Why a place, and not a number',
      scene: 'A ticket seller walks along a row of seats and adds up what everyone pays. Start at the first seat, step on, stop where the row ends.',
      before: 'In a vector, every item has a number: `v[2]`. In a list or a set, no item has one.',
      trouble: 'So a loop that counts from 0 works on one container and not on the next.',
      idea: 'Hold a **place** instead of a number. Every container can say where it starts, what comes next and where it stops.',
      like: [
        ['pin', 'The seat you stand at', 'the iterator `it`'],
        ['eye', 'See who sits there', '`*it`'],
        ['steps', 'Go to the next seat', '`++it`'],
        ['flag', 'The row ends here', '`c.end()`'],
      ],
      but: 'A row ends at its last seat. `end()` is one place further on.',
      terms: [
        ['Half-open', 'The start belongs to the range, the end does not.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-stl-story-seats', caption: 'The seller never says "seat number 2". One place to stand is enough.' },
    {
      t: 'reason',
      steps: [
        ['What does the seller have to know at any moment?', 'Only which seat they stand at. Not its number, and not how many seats the row has.'],
        ['How do they get the money?', 'They look at the person in this seat. Standing at a place and looking at who is there are two different things.'],
        ['And how do they get to the next one?', 'One step along the row. Only the row knows what comes next: a chair beside it, or one behind an aisle.'],
        ['When do they stop?', 'When they have stepped past the last seat. So before looking at a seat, ask: am I past the end?'],
        ['What if the row is empty?', 'Then the start is past the end already. The question comes first, so nobody is looked at, and the sum is 0.'],
        ['What is a "place to stand" in C++?', 'An **iterator**. `*it` looks, `++it` steps, and `it != c.end()` is the question before each look.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-stl-walk', caption: 'Three moves are enough for every container: compare, read, step.' },
    { t: 'syntax', id: 'loop', title: 'The loop behind range-for' },
    {
      t: 'recipe',
      title: 'How to walk, and why each step is there',
      steps: [
        ['Start with `it = c.begin()`.', 'That is the first place. In an empty container it equals `end()`.'],
        ['Go on while `it != c.end()`.', 'Every iterator can answer `!=`. Many cannot answer `<`.'],
        ['Read or change the item with `*it`.', '`it` is only the place. The star goes to the item.'],
        ['Step with `++it`.', 'Without it the loop stands at one item for ever.'],
      ],
    },
    {
      t: 'lab',
      id: 'half-open',
      title: 'Part of a container',
      ask: {
        q: 'It sorts from begin() + 1 to begin() + 4. What does it print?',
        options: ['1 2 3 5 9', '9 1 3 5 2', '9 1 2 3 5', '9 5 3 2 1'],
        miss: ['The first and the last item are outside the range.', '', 'The 2 stands at the end place, and that is not sorted.', 'sort goes from small to large unless you tell it otherwise.'],
        answer: 1,
        why: 'Places 1, 2 and 3 get sorted. Place 4 is where it stops, so the 2 is not touched.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Sort only the middle of a vector, by giving two places.',
      lab: 'half-open',
      rows: [
        { do: 'Five items. The places are counted from 0.', now: { v: '9 5 3 1 2' } },
        { do: '`v.begin() + 1` is the place of the 5. Sorting starts there.' },
        { do: '`v.begin() + 4` is the place of the 2. Sorting stops before it.' },
        { do: 'So 5, 3 and 1 are put in order. The 9 and the 2 stay.', now: { v: '9 1 3 5 2' } },
        { do: 'Print all five.', out: '9 1 3 5 2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Every second house',
          ask: 'A postman serves houses 1, 3, 5 of a street with 6 houses. Which moves does one round need?',
          work: ['Stand at house 1. Serve it.', 'Step on once, to house 2. Is that the end of the street? No.', 'Step on again, to house 3, and serve it. Then do the same for house 5.', 'From 5, one step leads to 6, and the next is past the end. Stop.'],
          answer: 'Two steps in each round, and a question before each of them.',
        },
        {
          title: 'The last page',
          ask: 'A book has pages 1 to 9, and a bookmark lies just behind page 9. How do you read the last page?',
          work: ['The bookmark marks the end. There is no page at that place.', 'Go one step back from it. Now you stand at page 9.', 'Look at the page. In an empty book you could not have stepped back.'],
          answer: 'Step back first, then look: `*std::prev(v.end())`.',
        },
        {
          title: 'Only one item',
          ask: 'The container holds just an 8. How often is the question asked, and how often is an item read?',
          algo: 'pl-cpp-stl-walk',
          input: { a: '8' },
          answer: 'Asked twice, read once. The last question always gets a no.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Files in a folder', '`std::filesystem::directory_iterator` steps from file to file with the same `++` and `*`.'],
        ['Only a part', 'Sort the first ten, or go on searching just behind the last hit.'],
        ['Containers without numbers', 'A list, a set and a map can be walked in no other way.'],
      ],
      avoid: [
        'You want every item, first to last. `for (int x : v)` is this same loop, written shorter.',
        'You need the position in a vector as a number. `v[i]` says that directly.',
      ],
    },
    { t: 'breakit', id: 'sort-list', title: 'A list in order', say: 'It should print 1 2 3.' },
    {
      t: 'recap',
      mistakes: [
        ['Reading `*v.end()` to get the last item.', 'Anything may come out: no item is there.', 'Step back first: `*std::prev(v.end())`.'],
        ['Printing `it` and not `*it`.', 'It does not compile: a place cannot be printed.', 'Put the star in front.'],
      ],
      points: [
        'An iterator is a place in a container.',
        'Compare with `!=`, read with `*`, step with `++`.',
        'The start is included, the end is not.',
        'When `begin()` equals `end()`, the container is empty.',
      ],
    },
    { t: 'arrange', id: 'by-hand', title: 'Walk it by hand', goal: 'Print the items of a list, each on its own line.' },
    {
      t: 'make',
      id: 'backwards',
      title: 'From the back',
      task: 'The program has read a vector of words. Print them from **last to first**, one on each line.',
      tests: [
        { input: 'red green blue\n', output: 'blue\ngreen\nred\n' },
        { input: 'one\n', output: 'one\n' },
        { input: '\n', output: '' },
      ],
      slips: [
        { id: 'front', out: ['red\ngreen\nblue\n', 'one\n', ''], say: 'These are the words from first to last. `rbegin()` and `rend()` walk the other way.' },
        { id: 'skip-first', out: ['blue\ngreen\n', '', ''], say: 'The first word is missing. A loop with `it != words.begin()` stops before it reads that one.' },
      ],
      hints: ['Every container has a second pair of places, for walking backwards.', 'They are `rbegin()` and `rend()`. `++it` then steps towards the front.', '`for (auto it = words.rbegin(); it != words.rend(); ++it)`, and print `*it`.'],
    },
    { t: 'check', ids: ['stl-it-star', 'stl-it-count', 'stl-it-kinds'] },
    {
      t: 'deeper',
      title: 'Kinds of iterator',
      blocks: [
        {
          t: 'complexity',
          title: 'What each kind can do',
          rows: [
            { op: 'Forward', time: '++it', note: 'unordered_map, unordered_set, forward_list' },
            { op: 'Bidirectional', time: '++it, --it', note: 'list, map, set' },
            { op: 'Random access', time: 'it + 5, it1 - it2, it1 < it2', note: 'vector, deque, array, string' },
          ],
        },
        {
          t: 'md',
          md: `An algorithm asks for the weakest kind it can work with. find needs only ++. sort jumps around, so it needs random access.

A plain pointer into an array is a random access iterator too: \`std::sort(a, a + n)\` works on a C array.`,
        },
      ],
    },
  ],
}

const algorithms: Page = {
  id: 'algorithms',
  title: 'Bring your own question',
  summary: 'You ask, the algorithm loops.',
  blocks: [
    {
      t: 'start',
      title: 'Why you hand over a question',
      scene: 'You give a helper a pile of exam papers and one question: is it 40 or more? The helper goes through the pile and brings back a number.',
      before: 'Without a helper, you write the whole loop each time: a counter, a walk and a test.',
      trouble: 'Only the test is new. The rest is copied, and a slip in any copy gives a wrong count.',
      idea: 'The loop stays the same, only the **question** changes. Write the question, and hand it over.',
      like: [
        ['person', 'The helper with the pile', 'the **algorithm**'],
        ['question', 'Is it 40 or more?', 'the **lambda**'],
        ['note', 'The pass mark, on a slip of paper', 'the **capture**'],
      ],
      but: 'You can tell a helper that the mark has changed. A copy inside a lambda stays as it was.',
      terms: [
        ['Lambda', 'A small function without a name, written right where it is used.'],
        ['Capture', 'What a lambda takes with it from outside, listed in its square brackets.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-stl-story-slip', caption: 'One helper, one pile, two slips of paper. Only the question changes.' },
    {
      t: 'reason',
      steps: [
        ['What is the job?', 'Go through the pile, look at each paper, and count the ones that pass.'],
        ['Tomorrow I ask how many are below 30. What changes?', 'Only the test. Going through the pile and counting stay exactly the same.'],
        ['Then which part should be written once?', 'The walk and the count. I give them to a helper, so I can’t get them wrong again.'],
        ['What must I still give the helper?', 'The question, for one paper: it gets the marks and answers yes or no. The helper asks it once for every paper.'],
        ['Where does the 40 come from?', 'From me, not from the paper. The question has to carry it along, like a number written on the slip.'],
        ['How do I hand over a question?', 'As a small function without a name, a **lambda**. The helper is the **algorithm**, and the number on the slip is the **capture**.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-stl-count', caption: 'The lambda sees one mark at a time. It knows nothing about the loop.' },
    { t: 'syntax', id: 'count-if', title: 'An algorithm and a lambda' },
    {
      t: 'recipe',
      title: 'How to ask, and why each step is there',
      steps: [
        ['Choose the algorithm by its answer.', '`count_if` gives a number, `find_if` a place, `all_of` a yes or no.'],
        ['Give it the range.', 'It walks for you, so you can’t miss an item.'],
        ['Write the question for **one** item.', 'The algorithm hands them over one by one, as `x`.'],
        ['Name in the brackets what it needs from outside.', 'A lambda sees no other local variable of your function.'],
        ['Return yes or no.', 'That is all the algorithm wants to know.'],
      ],
    },
    {
      t: 'lab',
      id: 'capture',
      title: 'A limit from outside',
      ask: {
        q: 'limit is captured by value, then changed to 0. How many are above it?',
        options: ['2', '4', '0'],
        miss: ['', 'That would need a limit of 0, but the copy inside still says 50.', 'The limit inside is 50, and two items are above it.'],
        answer: 0,
        why: 'The lambda took its own copy of limit, 50, on the day it was made.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Count the numbers above 50, although `limit` changes on the way.',
      lab: 'capture',
      rows: [
        { do: 'Four numbers, and the limit is 50.', now: { v: '20 90 35 70', limit: '50' } },
        { do: 'The lambda is made. It copies the 50 and keeps it.', now: { limit: '50' } },
        { do: '`limit` outside becomes 0. The copy inside is still 50.', now: { limit: '0' } },
        { do: 'Is 20 above 50? No.', now: { x: '20' } },
        { do: 'Is 90 above 50? Yes, that is one.', now: { x: '90' } },
        { do: 'Is 35 above 50? No.', now: { x: '35' } },
        { do: 'Is 70 above 50? Yes, that is two.', now: { x: '70' } },
        { do: 'count_if hands back its count.', out: '2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Has everyone paid?',
          ask: 'Five friends owe 0, 0, 20, 0 and 5 rupees. Which question do you hand over, and what comes back?',
          work: ['The question for one friend: is what you owe 0?', 'The answer you want is a yes or a no about all of them.', 'First friend: yes. Second: yes. Third owes 20: no.', 'One no settles it, so the last two are never asked.'],
          answer: 'No. `std::all_of` with the question "is it 0?" stops at the third friend.',
        },
        {
          title: 'The first late train',
          ask: 'Trains are 0, 2, 7, 1 and 9 minutes late. Which is the first that is more than 5 late?',
          work: ['The question for one train: is it more than 5?', '0 no, 2 no, 7 yes.', 'The walk stops here. The 9 is later in the list and is not looked at.'],
          answer: 'The third train, 7 minutes late. `std::find_if` gives its place.',
        },
        {
          title: 'Exactly on the mark',
          ask: 'The pass mark is 40, and two papers have 39 and 40. How many pass?',
          algo: 'pl-cpp-stl-count',
          input: { a: '39 40', p: '40' },
          answer: 'One. 40 is "at least 40", 39 is not. The sign in the question decides.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['One question about a whole list', '`std::all_of`: has everyone paid? `std::any_of`: is any seat free?'],
        ['An order of your own', '`std::sort` takes a lambda that says who comes first.'],
        ['In the rules of C++ teams', 'The C++ Core Guidelines say: prefer the standard library to handcrafted code.'],
      ],
      avoid: ['One pass does several different things. A plain `for` is easier to read.'],
    },
    { t: 'breakit', id: 'no-capture', title: 'Above the limit', say: 'It should count the numbers above 50.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting `return` in the lambda.', 'It does not compile, and the message points into the library.', 'Write `return x > limit;`.'],
        ['Writing `>` where the task says "at least".', 'Items exactly on the limit are not counted.', 'At least 40 is `>= 40`.'],
      ],
      points: [
        'The algorithm has the loop, the lambda has the question.',
        'The lambda gets one item at a time and answers yes or no.',
        '`[limit]` copies the value on the day the lambda is made.',
      ],
    },
    { t: 'arrange', id: 'three-lines', title: 'Sort, then ask', goal: 'Print the smallest number and how many are even: 2, then 3.' },
    {
      t: 'make',
      id: 'long-words',
      title: 'Long words',
      task: 'The program has read a vector of words. Print how many have **more than 4** letters. Use `std::count_if`.',
      tests: [
        { input: 'I like small programs\n', output: '2\n' },
        { input: 'four five\n', output: '0\n' },
        { input: 'apple mango\n', output: '2\n' },
      ],
      slips: [
        { id: 'at-least', out: ['3\n', '2\n', '2\n'], say: 'Words with exactly 4 letters are counted too. More than 4 means `> 4`.' },
        { id: 'all-words', out: ['4\n', '2\n', '2\n'], say: 'That is the number of words. The lambda has to say yes only for the long ones.' },
      ],
      hints: ['The range is `words.begin(), words.end()`.', 'The question takes one word: `[](const std::string& w) { … }`.', 'Inside: `return w.size() > 4;`. Print what count_if returns.'],
    },
    { t: 'check', ids: ['stl-alg-pick', 'stl-alg-capture', 'stl-alg-loop'] },
    {
      t: 'deeper',
      title: 'The short form in C++20',
      blocks: [
        {
          t: 'lab',
          id: 'ranges',
          title: 'No begin, no end',
          ask: { q: 'What does it print?', options: ['3', '4', 'begin and end are missing, so nothing'], answer: 0, miss: ['', '35 is below 40, so it is not counted.', 'The versions in std::ranges take the container itself.'], why: 'The algorithms in std::ranges take the whole container and find begin and end themselves.' },
        },
        { t: 'md', md: 'Both forms are common in real code. The chapter on pair, tuple, optional and ranges has more.' },
      ],
    },
  ],
}

const valid: Page = {
  id: 'valid',
  title: 'When a place goes stale',
  summary: 'Change the container, lose the place.',
  blocks: [
    {
      t: 'start',
      title: 'Why a place can go stale',
      scene: 'You wrote down where a friend lives. The family has moved to a bigger house. Your note looks fine, but nobody is there.',
      before: 'A vector keeps its items side by side in one block. When the block is full, all of them move to a larger one.',
      trouble: 'An iterator you kept still points into the old block, and nothing tells you.',
      idea: 'After a change, ask for the place **again**. Never trust an old one.',
      like: [
        ['note', 'The address you wrote down', 'the iterator you kept'],
        ['truck', 'The family moves', '`push_back` on a full vector'],
        ['place', 'Ask for the new address', '`it = v.begin()`'],
      ],
      but: 'A letter to the old house comes back. Reading an old place gives no such sign.',
      terms: [
        ['Valid', 'An iterator is valid as long as its item is still at that place.'],
        ['Undefined behaviour', 'C++ promises nothing: it may seem to work, print rubbish or crash.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-stl-story-house', caption: 'Try a house with 4 rooms: there is space, nobody moves, and the note stays good.' },
    {
      t: 'reason',
      steps: [
        ['What did I write down?', 'Not the friend, but the place where the friend lived that day.'],
        ['When is that note wrong?', 'When the family moves. The friend is fine, only my note is old.'],
        ['What makes them move?', 'One more person, and no free room. If a room is free, everybody stays where they are.'],
        ['Can I see on the note that it is old?', 'No. It reads the same as before. So I can’t check it, I can only know what has happened since.'],
        ['What is the safe habit, then?', 'After anything that may have moved them, ask for the address again. It costs one question.'],
        ['How is this said in C++?', 'The note is an iterator, and an old one has become **invalid**. A growing vector does that. A list never moves its items.'],
      ],
    },
    { t: 'viz', algo: 'pl-cpp-stl-stale', caption: 'Nothing warns you. The old iterator looks as good as before.' },
    { t: 'syntax', id: 'erase', title: 'erase hands you a fresh place' },
    {
      t: 'recipe',
      title: 'How to remove while walking, and why it is safe',
      steps: [
        ['Write the loop without `++it` at the top.', 'Not every round takes a step.'],
        ['To remove, write `it = v.erase(it)`.', '`erase` hands back the next item’s place. The old one is no longer good.'],
        ['To keep, write `++it`.', 'Nothing has moved, so the place is still good.'],
        ['After any other change, ask for the place again.', 'A `push_back` may have moved every item.'],
      ],
    },
    {
      t: 'lab',
      id: 'list-stays',
      title: 'A list does not move',
      ask: {
        q: 'it points at 20 in a list. Then items are added at both ends. What is *it?',
        options: ['10', '20', 'Nobody can say'],
        miss: ['That is the first item, but it was never on it.', '', 'That is true for a vector that grew. A list never moves its items.'],
        answer: 1,
        why: 'Each list item has its own box, and a box never moves. In a vector this would be a bug.',
      },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Keep one place in a list, and add 2000 items around it.',
      lab: 'list-stays',
      rows: [
        { do: 'Three items: 10, 20, 30. In a list, each one has a box of its own.' },
        { do: '`it` is set to the second box, the one with 20.' },
        { do: 'Round 0 puts one new box in front and one behind. The three old boxes stay where they are.', now: { i: '0' } },
        { do: 'After the last round there are 2003 boxes, and still none has moved.', now: { i: '999' } },
        { do: 'Read the box at `it`.', out: '20' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A bookmark by page number',
          ask: 'You note "page 50". Then someone glues 2 new pages in at the front. What do you find on page 50?',
          work: ['Your text was the 50th page.', 'Two pages now stand before it, so it is the 52nd.', 'Page 50 holds something: the old page 48. No error, just the wrong text.'],
          answer: 'What was on page 48. The number is good, but the text has moved.',
        },
        {
          title: 'Taking the empty bottles',
          ask: 'A crate holds full, empty, empty, full. You take an empty one out, and the rest close up. Why look there again?',
          work: ['Place 0 is full: step on.', 'Place 1 is empty: take it out. The others close up.', 'Now place 1 holds the second empty one. Look there again, and take it too.', 'Place 1 holds the full one: step on. The end.'],
          answer: 'Because the next bottle has moved into that place. After a removal you don’t step.',
        },
        {
          title: 'Room for ten',
          ask: 'A vector has 3 items and room for 10. You keep an iterator to the first, then push one item. Is it still good?',
          work: ['The new item needs a free place, and there are 7.', 'So no new block is made, and nobody moves.', 'The iterator still points at the first item.'],
          answer: 'Yes. Nothing had to move. Without `reserve`, you can’t count on that.',
        },
      ],
    },
    {
      t: 'use',
      title: 'Where this matters',
      good: [
        ['Cleaning up while walking', 'Take out finished jobs, or players who have left the game.'],
        ['In a web browser', 'Chromium counts about 70% of its serious security bugs as memory mistakes. Half of those use freed memory.'],
        ['Keeping a place for long', 'In a list, a place stays good until its own item is removed.'],
      ],
      avoid: ['You only remove all items of one kind. `std::erase_if(v, test)` does the walk for you.'],
    },
    { t: 'breakit', id: 'moved', title: 'A new first item', say: 'It should print 99.' },
    {
      t: 'recap',
      mistakes: [
        ['Stepping after an erase as well.', 'The item behind each removed one is never looked at.', 'In one round, either erase or step.'],
        ['Calling `push_back` while a range-for walks the same vector.', 'It may work with few items and crash with more.', 'Collect the new items in a second vector. Add them after the loop.'],
      ],
      points: [
        'A vector may move all its items when it grows.',
        'A list never moves an item.',
        '`erase` hands back the next good place.',
        'When in doubt, ask for the place again.',
      ],
    },
    { t: 'arrange', id: 'erase-odd', title: 'Remove while walking', goal: 'Remove every odd number from 1, 3, 4, 7, 8.' },
    {
      t: 'make',
      id: 'no-doubles',
      title: 'Drop the repeats',
      task: 'The program has read a list of numbers. Remove every number that **equals the one before it**, then the program prints the rest.',
      tests: [
        { input: '4 4 7 7 7 4\n', output: '4 7 4 \n' },
        { input: '1 2 3\n', output: '1 2 3 \n' },
        { input: '5 5 5 5\n', output: '5 \n' },
      ],
      slips: [
        { id: 'once', out: ['4 7 7 4 \n', '1 2 3 \n', '5 5 \n'], say: 'Runs of three are not cleaned up. After an erase, the new item here must be compared too, so do not step.' },
        { id: 'anywhere', out: ['4 7 \n', '1 2 3 \n', '5 \n'], say: 'A number may come back later. Only compare it with the one just before it, not with all of them.' },
      ],
      hints: ['Keep two places: the item you are at, and the one before it. `std::prev(it)` gives the one before.', 'Start at the second item. An empty list has none, so check that first.', 'If the two are equal, `it = xs.erase(it)`. Otherwise `++it`.'],
    },
    { t: 'check', ids: ['stl-val-which', 'stl-val-erase', 'stl-val-reserve'] },
    {
      t: 'deeper',
      title: 'Who stays valid?',
      blocks: [
        {
          t: 'complexity',
          title: 'After adding or removing an item',
          rows: [
            { op: 'vector, string', time: 'all, if the block moved', note: 'otherwise the ones at and after the change' },
            { op: 'deque', time: 'all, for a change in the middle', note: 'adding at an end keeps references, but not iterators' },
            { op: 'list, map, set', time: 'only the removed item', note: 'everything else stays valid' },
            { op: 'unordered_map, unordered_set', time: 'all, after a rehash', note: 'references to the items stay valid' },
          ],
        },
        {
          t: 'md',
          md: `These bugs are quiet. Two tools make them loud: \`-D_GLIBCXX_DEBUG\` with GCC checks every iterator, and \`-fsanitize=address\` stops at the first read of freed memory.

Read more: Meyers, *Effective STL*, Item 9, on the ways to erase. The exact rule for each container is in the standard: [eel.is/c++draft/containers](https://eel.is/c++draft/containers).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [parts, iterators, algorithms, valid]
