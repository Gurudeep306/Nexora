import type { Page } from '@/learn/types'

/*
 * Copies and references: the words every language shares. The code is in
 * in/<language>.ts.
 */

export const valuesPage: Page = {
  id: 'values',
  title: 'A number goes in as a copy',
  summary: 'What a function does to its copy stays in the function.',
  blocks: [
    {
      t: 'start',
      title: 'A note is not the price tag',
      scene: 'The tag on the shelf says 80. You note the price, cross it out at home and write 40. What does the shopkeeper ask for?',
      before: 'Suppose the function you call could reach your own numbers and change them.',
      trouble: 'After every call you would have to look at all your numbers again. Any of them might be different.',
      idea: 'A number goes in as a **copy**. The function can do what it likes with it. To keep a change, **store** what comes back.',
      like: [
        ['tag', 'The tag on the shelf: 80', 'the caller’s `x`'],
        ['note', 'Your note with the same number', 'the parameter, a **copy**'],
        ['pencil', '80 crossed out, 40 written', 'a change to the copy'],
        ['receipt', 'The shop writes a new tag', 'storing the result: `x = …`'],
      ],
      terms: [
        ['Caller', 'The part of the program that makes the call.'],
        ['Copy', 'A second value that looks the same. Changing one leaves the other alone.'],
      ],
    },
    { t: 'viz', algo: 'pl-pass-story-tag', caption: 'Two pieces of paper with the same number are still two pieces of paper.' },
    {
      t: 'reason',
      steps: [
        ['What does the function need in order to work?', 'The number. Not the tag itself, only what is written on it.'],
        ['So what do I give it?', 'A note with the same number. My own tag stays where it is.'],
        ['The function changes the note. What happens to my tag?', 'Nothing. That is good: I can call anybody, and my numbers are safe.'],
        ['But this time I want the new number. How do I get it?', 'The function has to give it back to me. Then I write it on my tag myself.'],
        ['What is the rule, then?', 'In goes a **copy**, out comes a **result**, and only the caller changes the caller’s variable: `x = grow(x)`.'],
      ],
    },
    { t: 'viz', algo: 'pl-pass-copy', caption: 'A parameter is a new box. The call fills it with a copy of the value.' },
    { t: 'syntax', id: 'values', title: 'Where the new value lands' },
    {
      t: 'recipe',
      title: 'How to change a number with a function',
      steps: [
        ['Hand the number in.', 'The parameter is a new variable that starts with the same value.'],
        [{ any: 'Work with the parameter as you like.', rust: 'Write `mut` in front of the parameter if you want to change it.' }, 'It belongs to this call only.'],
        [{ any: 'Hand the new number back with `return`.', rust: 'Put the new number last, without a semicolon.' }, 'Without that it is gone when the call ends.'],
        ['Store it at the call: `x = grow(x)`.', 'This is the line that changes x, and everybody can see it.'],
      ],
    },
    {
      t: 'lab',
      id: 'values',
      title: 'Called twice, stored once',
      ask: { q: 'x starts at 5 and grow adds 10. What are the two printed numbers?', options: ['5, then 15', '15, then 25', '5, then 5', '15, then 15'], answer: 0, miss: ['', 'The first call changed only a copy, so x was still 5.', 'The second result was stored in x.', 'The first result was thrown away.'], why: 'The first result is dropped. The second one is stored in x.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Two equal calls. Only one of them changes x.',
      lab: 'values',
      rows: [
        { do: 'x is made with 5.', now: { x: '5' } },
        { do: 'First call: n starts as a copy of x, and becomes 15.', now: { x: '5', n: '15' } },
        { do: 'grow hands back 15. Nobody stores it, so it is lost. Print x.', now: { x: '5' }, out: '5' },
        { do: 'Second call: x is still 5, so n goes from 5 to 15 again.', now: { x: '5', n: '15' } },
        { do: 'This time the 15 is stored in x. Print it.', now: { x: '15' }, out: '15' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A birthday',
          ask: 'age is 17. A function `birthday` adds one to its copy and hands it back. What is age after `birthday(age)`, and after `age = birthday(age)`?',
          work: ['`birthday(age)`: the copy becomes 18, 18 comes back, nobody takes it.', 'age is still 17.', '`age = birthday(age)`: again 18 comes back, and now it is stored.'],
          answer: '17 first, then 18.',
        },
        {
          title: 'Kilometres and miles',
          ask: 'A function turns 100 km into miles by changing its parameter. Is your distance in km still there afterwards?',
          work: ['The parameter was a copy of the 100.', 'It became 62 inside the function, and 62 came back.', 'Your own variable was never touched.'],
          answer: 'Yes, still 100. Store the 62 under a second name and you have both.',
        },
        {
          title: 'Below zero',
          ask: 'The animation starts with x = −10, and grow adds 10. What is x at the end?',
          algo: 'pl-pass-copy',
          input: { x: '-10', add: '10' },
          answer: '0. The first call still changed nothing: a lost 0 looks like any other lost number.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Trying something out', 'What would it cost at half price? The function works it out, and the price stays 80.'],
        ['In the library', {
          c: '`toupper(c)` hands back a capital letter. Your c stays small until you store the result.',
          cpp: '`std::abs(x)` hands back the number without its sign. Your x stays as it was.',
          java: '`Math.abs(x)` hands back the number without its sign. Your x stays as it was.',
          python: '`round(x)` hands back a rounded number. Your x stays as it was.',
          js: '`Math.round(x)` hands back a rounded number. Your x stays as it was.',
          go: '`math.Abs(x)` hands back the number without its sign. Your x stays as it was.',
          rust: '`x.abs()` hands back the number without its sign. Your x stays as it was.',
        }],
      ],
      avoid: ['The function should change two or more of your variables. A single result is not enough for that: see the next page.'],
    },
    { t: 'only', langs: ['c', 'cpp', 'java', 'python', 'js', 'go'], blocks: [{ t: 'breakit', id: 'values', title: 'Half price', say: 'The price is 80, and today everything costs half. The last line should say 40.' }] },
    { t: 'only', langs: ['rust'], blocks: [{ t: 'breakit', id: 'fixed', title: 'Ten more', say: 'grow adds 10 to 5. It should print 15.' }] },
    {
      t: 'recap',
      mistakes: [
        [{ any: 'Changing the parameter and forgetting to hand it back.' }, { c: 'The compiler only warns, and x may hold anything afterwards.', cpp: 'The compiler only warns, and x may hold anything afterwards.', java: 'The compiler complains: `missing return statement`.', python: 'x is `None` afterwards.', js: 'x is `undefined` afterwards.', go: 'The compiler complains: `missing return`.', rust: 'The compiler complains: it expected an `i32` and found nothing.' }, { any: 'End the function with `return n`.', rust: 'End the function with `n`.' }],
        ['Calling twice to get twice the change, without storing.', 'Each call starts from the same old x.', 'Store after every call. The next one then starts from the new value.'],
      ],
      points: [
        'A parameter is a new variable with a copy of the value.',
        'The same name in both places still means two variables.',
        'Only a line of the caller changes the caller’s number.',
      ],
    },
    {
      t: 'make',
      id: 'thrice',
      title: 'Three times up',
      task: 'The number should grow by 10 three times. It never grows. Repair the calls, not `grow`.',
      tests: [
        { input: '5\n', output: '35\n' },
        { input: '0\n', output: '30\n' },
        { input: '-30\n', output: '0\n' },
      ],
      hints: ['grow works on a copy of x.', 'grow hands the new value back, and nobody stores it.', 'Write x = grow(x), three times.'],
      slips: [
        { id: 'dropped', out: ['5\n', '0\n', '-30\n'], say: 'x never changed. Each call handed a new number back. Who kept it?' },
        { id: 'once', out: ['15\n', '10\n', '-20\n'], say: 'Only one of the three results was stored.' },
        { id: 'twice', out: ['25\n', '20\n', '-10\n'], say: 'It grew by 20, so two results were stored. What happened to the third?' },
      ],
    },
    {
      t: 'bridge',
      id: 'values',
      title: 'Passing a number elsewhere',
      rows: [
        { id: 'call', name: 'The call' },
        { id: 'change', name: 'Changing the parameter' },
        { id: 'back', name: 'Keeping the result' },
      ],
    },
    { t: 'check', ids: ['pa-val-out', 'pa-val-store', 'pa-val-struct', 'pa-val-mut'] },
    {
      t: 'deeper',
      title: 'Pass by value',
      blocks: [
        { t: 'md', md: 'The proper name for this is **pass by value**. It keeps functions apart: reading a call, you know your own numbers are safe.' },
        { t: 'only', langs: ['c', 'cpp', 'go', 'rust'], blocks: [{ t: 'md', md: 'The same goes for a `struct` of numbers: every field is copied.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Java passes **everything** by value. For arrays and objects the value is a reference, which the page on lists shows.' }] },
        { t: 'only', langs: ['python', 'js'], blocks: [{ t: 'md', md: 'Strictly, the new name first leads to the same number. Numbers can never change, so `n = n + 10` always makes another one. The effect is that of a copy.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'A parameter is fixed unless it says `mut n`. That `mut` concerns the copy only, so callers never notice it.' }] },
        { t: 'md', md: '**Sources.** Kernighan & Ritchie, *The C Programming Language*, §1.8; the Java Language Specification, §8.4.1; the Go FAQ, "When are function parameters passed by value?"' },
      ],
    },
  ],
}

export const referencesPage: Page = {
  id: 'references',
  title: 'Changing the original',
  summary: 'Hand over the way to a box, not its value.',
  blocks: [
    {
      t: 'start',
      title: 'Two cars in the wrong places',
      scene: 'Two cars stand in each other’s parking places. A helper offers to swap them. What do you have to give the helper?',
      before: 'You could give the helper two photos of the cars, that is, two copies.',
      trouble: 'The helper swaps the photos very neatly. Outside, the cars stand where they stood.',
      idea: {
        c: 'Hand over the **address** of each variable: `&a`. The function can go there and change it.',
        cpp: 'Take the variable **itself**, with `&` in the parameter. Whatever the function writes lands in it.',
        go: 'Hand over the **address** of each variable: `&a`. The function can go there and change it.',
        rust: '**Lend** the variable for writing: `&mut a`. The function can change it, and then gives it back.',
        java: 'A number alone can’t be reached. Put both into an **array** and hand that over: the function writes into it.',
        python: 'A number can’t be reached from inside. Let the function hand back **both** values, and store them yourself.',
        js: 'A number can’t be reached from inside. Let the function hand back **both** values, and store them yourself.',
      },
      like: [
        ['car', 'The cars', 'the two values'],
        ['place', 'The parking places', 'the caller’s variables'],
        ['key', 'What lets the helper move them', { c: 'the addresses `&a` and `&b`', cpp: 'the `&` in the parameters', go: 'the addresses `&a` and `&b`', rust: '`&mut a` and `&mut b`', java: 'the array that holds both', python: 'the caller stores what comes back', js: 'the caller stores what comes back' }],
      ],
      terms: [
        [{ c: 'Address', go: 'Address', cpp: 'Reference', rust: 'Mutable reference', java: 'Reference', python: 'Swap', js: 'Swap' }, { c: 'The number of a place in memory. `&a` is the address of a.', go: 'The number of a place in memory. `&a` is the address of a.', cpp: 'Another name for a variable that exists already.', rust: 'A loan that allows writing: `&mut`.', java: 'The way to an array or object. That is what a call copies, not the contents.', python: 'Let two variables exchange their values.', js: 'Let two variables exchange their values.' }],
        [{ c: 'Pointer', go: 'Pointer', any: 'Original' }, { c: 'A variable that holds an address. `*p` is what lies there.', go: 'A variable that holds an address. `*p` is what lies there.', any: 'The caller’s own variable, not a copy of it.' }],
      ],
    },
    { t: 'viz', algo: 'pl-pass-story-cars', caption: 'With only two places it can’t be done. One car has to wait on the road.' },
    {
      t: 'reason',
      steps: [
        ['Why is a copy not enough here?', 'Swapping two copies changes nothing outside. The two places themselves must get new contents.'],
        ['Can I drive the second car straight into the first place?', 'No, there is a car in it. In a program nobody stops you: the old value would simply be lost.'],
        ['So what do I do first?', 'Take the first car out and let it wait somewhere else. Now one place is free.'],
        ['And then?', 'The second car goes to the first place, and the waiting car to the second. Three moves.'],
        ['How does a function get at my two places?', {
          c: 'I hand it the way to them instead of what is in them. In C such a way is an address, held in a **pointer**.',
          cpp: 'It takes the variables themselves and not what is in them. In C++ that is a **reference**, written `&`.',
          go: 'I hand it the way to them instead of what is in them. In Go such a way is an address, held in a **pointer**.',
          rust: 'I lend it the places for writing. In Rust that is a **mutable reference**, written `&mut`.',
          java: 'Not at all, if they are plain numbers. But an array goes in as a **reference**, so the function can write into its places.',
          python: 'It doesn’t. It hands me both values in the new order, and I put them in place: **`a, b = …`**.',
          js: 'It doesn’t. It hands me both values in the new order, and I put them in place: **`[a, b] = …`**.',
        }],
      ],
    },
    { t: 'viz', algo: 'pl-pass-swap', caption: 'A copy cannot swap for you. Your language does this.' },
    { t: 'syntax', id: 'references', title: 'The parts of a swap' },
    {
      t: 'recipe',
      title: 'How to let a function change your variables',
      steps: [
        ['Ask first whether one result would do.', '`x = grow(x)` is easier to read than anything on this page.'],
        [
          { c: 'Take pointers: `int *p`. Call with addresses: `&a`.', cpp: 'Write `&` behind the type of the parameter: `int& p`.', go: 'Take pointers: `p *int`. Call with addresses: `&a`.', rust: 'Take `&mut i32`, and lend with `&mut a`.', java: 'Put the numbers into an array and pass the array.', python: 'Return both values: `return q, p`.', js: 'Return both values in an array: `return [q, p]`.' },
          { any: 'Now the function has the way to the original, not a copy.', cpp: 'Now p is another name for the caller’s variable.', java: 'The function gets the way to the array, and writes into it.', python: 'One call may bring back as many values as you like.', js: 'One call may bring back as many values as you like.' },
        ],
        [
          { c: 'Write through the pointer: `*p = …`.', go: 'Write through the pointer: `*p = …`.', rust: 'Write through it: `*p = …`.', cpp: 'Write to p as to any variable.', java: 'Write to `xs[0]` and `xs[1]`.', python: 'Store them at the call: `a, b = swapped(a, b)`.', js: 'Store them at the call: `[a, b] = swapped(a, b)`.' },
          { any: 'This changes what the caller has.', python: 'Only this line changes a and b.', js: 'Only this line changes a and b.' },
        ],
        [
          { any: 'Keep the first value before you write over it.', python: 'Let both change in one line.', js: 'Let both change in one line.' },
          { any: 'Once overwritten, it can’t be found again.', python: 'In two lines the second would already see the new value.', js: 'In two lines the second would already see the new value.' },
        ],
      ],
    },
    {
      t: 'lab',
      id: 'references',
      title: 'A total that grows',
      ask: { q: 'total starts at 5. Then 3 and 4 are added. What is printed?', options: ['5', '8', '9', '12'], answer: 3, miss: ['Then the function would have changed nothing.', 'Only the 3 has been added here.', 'That is 5 + 4. The 3 was added before.', ''], why: 'Both calls work on the same total: 5 + 3 + 4 = 12.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'One total, two calls that add to it.',
      lab: 'references',
      rows: [
        { do: { any: 'total holds 5.', java: 'total is an array with one place, and 5 in it.' } },
        { do: { any: 'First call: the function gets the way to total, and 3 as n.', cpp: 'First call: inside, total is the caller’s own variable. n is 3.', java: 'First call: the function gets the way to the array, and 3 as n.', python: 'First call: a copy of the 5, and 3 as n.', js: 'First call: a copy of the 5, and 3 as n.' }, now: { n: '3' } },
        { do: { any: 'It adds the 3 right there. total is 8, and nothing had to come back.', python: '8 comes back, and the caller stores it in total.', js: '8 comes back, and the caller stores it in total.' } },
        { do: { any: 'Second call: the same total, now with 4 as n. It becomes 12.', python: 'Second call: it starts from the stored 8, with 4 as n. 12 comes back and is stored.', js: 'Second call: it starts from the stored 8, with 4 as n. 12 comes back and is stored.' }, now: { n: '4' } },
        { do: 'Print total.', out: '12' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Tea and coffee',
          ask: 'The tea is in the coffee cup and the coffee in the tea cup. How many cups do you need to put it right?',
          work: ['Pouring one into the other would spoil both.', 'Pour the tea into a third, empty cup.', 'Now the coffee goes into its own cup.', 'And the tea from the third cup into the tea cup.'],
          answer: 'Three cups and three moves. The third cup is the variable `old` of a swap.',
        },
        {
          title: 'Without the third cup',
          ask: 'a is 1 and b is 2. Someone writes `a = b` and then `b = a`. What do they hold?',
          work: ['`a = b`: a becomes 2. The 1 is gone.', '`b = a`: b gets what a holds now, and that is 2.'],
          answer: 'Both hold 2. Nobody kept the 1.',
        },
        {
          title: 'Two equal numbers',
          ask: 'The animation swaps 4 and 4. Is anything different afterwards?',
          algo: 'pl-pass-swap',
          input: { a: '4', b: '4' },
          answer: 'Nothing you could see. All the steps ran, and no special case was needed.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['In the library', {
          c: '`scanf("%d", &x)` gets the address of x, and writes the number that was typed into it.',
          cpp: '`std::swap(a, b)` takes both by reference, and changes your two variables.',
          java: '`Arrays.fill(xs, 0)` writes a 0 into every place of your own array.',
          python: '`divmod(17, 5)` hands back two values, and you store both: `q, r = divmod(17, 5)`.',
          js: '`Object.entries(…)` hands back pairs, and `const [name, price] = pair` stores both parts.',
          go: '`json.Unmarshal(data, &v)` gets the address of v, and fills it in.',
          rust: '`std::mem::swap(&mut a, &mut b)` swaps your two variables.',
        }],
        ['Sorting', 'Every step of a simple sort swaps two items that stand the wrong way round.'],
      ],
      avoid: ['One value comes out: return it. A reader then sees at the call what changes.'],
    },
    { t: 'breakit', id: 'references', title: 'Two numbers, one swap', say: 'The last line should say outside: 2 1.' },
    {
      t: 'recap',
      mistakes: [
        ['Writing over the first value before it was kept.', 'Both variables hold the same number.', { any: 'Keep it first: `old`, then the two writes.', python: 'Change both in one line: `a, b = b, a`.', js: 'Change both in one line: `[a, b] = [b, a]`.' }],
        [
          { c: 'Writing `p = q` instead of `*p = *q`.', go: 'Writing `p = q` instead of `*p = *q`.', rust: 'Writing `p = q` instead of `*p = *q`.', cpp: 'Being surprised that a and b changed.', java: 'Using a and b after the swap, instead of the array.', python: 'Calling `swapped(a, b)` without storing.', js: 'Calling `swapped(a, b)` without storing.' },
          { c: 'Only the pointers move, inside the function. a and b stay.', go: 'Only the pointers move, inside the function. a and b stay.', rust: 'The compiler refuses: p itself may not change.', cpp: 'Nothing in the call `swap(a, b)` shows it.', java: 'a and b hold the old numbers. Only the array was changed.', python: 'a and b stay as they were.', js: 'a and b stay as they were.' },
          { any: 'The star goes to where the pointer leads.', cpp: 'Use `&` only where the name says it: `swap`, `fill`, `add_to`.', java: 'Read the numbers from the array.', python: 'Write `a, b =` in front of the call.', js: 'Write `[a, b] =` in front of the call.' },
        ],
      ],
      points: [
        'Swapping copies changes nothing outside.',
        { c: 'A pointer holds the address of a variable. `*p` is the variable itself.', cpp: 'A reference is another name for the caller’s variable.', go: 'A pointer holds the address of a variable. `*p` is the variable itself.', rust: '`&mut` lends a variable for writing, for as long as the call takes.', java: 'Numbers go in as copies. What is inside an array can be changed.', python: 'The function hands back, the caller stores.', js: 'The function hands back, the caller stores.' },
        'Keep a value before you write over it.',
      ],
    },
    { t: 'arrange', id: 'swap', title: 'Build the swap', goal: 'Put the lines in order so the program prints 2 1.' },
    {
      t: 'make',
      id: 'swap',
      title: 'Repair the swap',
      task: 'The program should print the two numbers the other way round. One of them gets lost.',
      tests: [
        { input: '1 2\n', output: '2 1\n' },
        { input: '7 -3\n', output: '-3 7\n' },
        { input: '4 4\n', output: '4 4\n' },
      ],
      hints: ['After the first line both hold the same number.', 'Something has to remember the first number before it is overwritten.', 'Keep the first in a third variable, or move both at once.'],
      slips: [
        { id: 'second-twice', out: ['2 2\n', '-3 -3\n', '4 4\n'], say: 'The second number is there twice. The first was overwritten before anyone kept it.' },
        { id: 'first-twice', out: ['1 1\n', '7 7\n', '4 4\n'], say: 'The first number is there twice. Now the second one was overwritten too early.' },
        { id: 'unchanged', out: ['1 2\n', '7 -3\n', '4 4\n'], say: "They come out as they went in. Did the change ever reach the caller's own two numbers?" },
      ],
    },
    {
      t: 'bridge',
      id: 'references',
      title: 'A swap elsewhere',
      rows: [
        { id: 'takes', name: 'What the function takes' },
        { id: 'call', name: 'What the call says' },
        { id: 'touch', name: 'Writing the first number' },
      ],
    },
    { t: 'check', ids: ['pa-ref-swap', 'pa-ref-which', 'pa-ref-fill', 'pa-ref-cpp'] },
    {
      t: 'deeper',
      title: 'When to reach for it',
      blocks: [
        { t: 'md', md: 'Handing a result back is easier to read than changing something from afar. Change the caller\'s variable when that is the whole job of the function, and let its name say so.' },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'That is why `scanf("%d", &n)` needs the `&`: scanf fills your box, so it must know where the box is.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'A reference is another name for a variable. It always has one and never changes to another. A pointer may lead nowhere (`nullptr`) and can be moved. Prefer the reference, and `std::swap` for swapping.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Go can also swap without a function: `a, b = b, a`. Pointers show up mostly for large structs and for methods that change them.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'While a `&mut` is in use, nobody else may read or write that value. The compiler checks it. Two hands on one box is how hard bugs begin. `std::mem::swap` is the ready-made swap.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'A one-item array works, but reads badly. Usually the function returns a small `record`, and the caller takes it apart.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'Inside one function you need no helper: `a, b = b, a`. The right side is worked out completely before anything is stored.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'Inside one function you need no helper: `[a, b] = [b, a]`. The line before it must end with a semicolon.' }] },
        { t: 'md', md: '**Sources.** Kernighan & Ritchie, *The C Programming Language*, §5.2; Stroustrup, *A Tour of C++*, ch. 1.7; Klabnik & Nichols, *The Rust Programming Language*, ch. 4.2.' },
      ],
    },
  ],
}

export const sharingPage: Page = {
  id: 'sharing',
  title: 'What a list does',
  summary: 'Copied, shared or given away: here languages part.',
  blocks: [
    {
      t: 'start',
      title: 'Whose shopping list is it?',
      scene: 'You and your flatmate use one shopping list on two phones. Your flatmate strikes out the milk. What does your phone show?',
      before: 'You could write a fresh list for everybody who asks, so that nobody disturbs anybody.',
      trouble: 'With three items that is quick. With a million it is slow, and soon every copy says something else.',
      idea: {
        any: 'A list is **shared**: the call hands over the way to it. Change an item, and the caller sees it.',
        cpp: 'A vector is **copied**, item by item. With `&` in the parameter it is **shared** instead.',
        rust: 'A plain call **gives the list away**. With `&mut` you only **lend** it, and it can be changed.',
      },
      like: [
        ['list', 'The one list, online', { any: 'the items in memory' }],
        ['phone', 'Your phone and the other phone', { any: 'two names for one list', cpp: 'two names for one list, with `&`', rust: 'the owner, and the one it is lent to' }],
        ['copy', 'A list copied onto paper', { any: 'a copy you ask for', cpp: 'what a plain parameter gets', rust: 'what `.clone()` makes' }],
      ],
      terms: [
        ['Reference', 'The way to a value: where it is, not what it is.'],
        [{ any: 'Item', rust: 'Owner' }, { any: 'One of the values in a list.', rust: 'The one variable a value belongs to. When it goes, the value goes.' }],
      ],
    },
    { t: 'viz', algo: 'pl-pass-story-list', caption: 'First one shared list, then a copy on paper. Watch who sees what.' },
    {
      t: 'reason',
      steps: [
        ['What would it take to hand over a whole list?', 'Copying every item. For three items nobody notices. For a million, every call would take time and room.'],
        ['What could I hand over instead?', 'Only where the list is. That is short, however long the list may be.'],
        ['What follows, if the other one strikes something out?', 'It is struck out for me too. There is only one list.'],
        ['And if the other one takes a new sheet and writes on that?', 'Then we have parted. My list knows nothing of the new sheet.'],
        ['So what must I ask before I pass a list?', { any: '“Will it be changed, and do I want that?” The list is passed by **sharing**: both names lead to one list.', cpp: '“Copy or original?” C++ lets me choose: a plain parameter **copies**, a parameter with `&` is a **reference**.', rust: '“Lend or give away?” Rust lets me choose: `&` and `&mut` **lend**, a plain call **moves** the list.' }],
      ],
    },
    { t: 'viz', algo: 'pl-pass-share', caption: 'The same call, and three answers: C++ copies the list, Rust gives it away, the others share it.' },
    { t: 'syntax', id: 'sharing', title: 'Change the list, or change the name' },
    {
      t: 'recipe',
      title: 'What to ask before you pass a list',
      steps: [
        ['Will the function only read it?', { any: 'Then share it. It costs almost nothing.', cpp: 'Then take `const std::vector<int>&`. Nothing is copied.', rust: 'Then lend it with `&`. Nothing is copied.' }],
        ['Should it change your list?', { any: 'Then let it write into the items, and let its name say so.', cpp: 'Then take it with `&`, and let the name say so.', rust: 'Then lend it with `&mut`, and let the name say so.' }],
        ['Should it change the list, and yours must stay?', { c: 'Then copy it first, with `memcpy`.', cpp: 'Then take it without `&`: it gets a copy.', java: 'Then copy it first: `xs.clone()`.', python: 'Then copy it first: `list(xs)`.', js: 'Then copy it first: `[...xs]`.', go: 'Then copy it first: `slices.Clone(xs)`.', rust: 'Then copy it first: `xs.clone()`.' }],
        ['Is a whole new list the answer?', 'Then hand it back, and store it at the call.'],
      ],
    },
    {
      t: 'lab',
      id: 'sharing',
      title: 'A 9, then a new list',
      ask: { q: 'change writes 9 into the first place, then sets xs to a new list. What does the caller print?', options: ['9 2 3', '1 2 3', '0'], answer: 0, miss: ['In your language the last assignment reaches the caller too.', 'The 9 was written into the shared list, so the caller sees it.', 'Only the name inside the function moved to the new list.'], why: 'The 9 went into the shared list. After that only the name xs moved on.' },
    },
    {
      t: 'worked',
      title: 'Another list, step by step',
      goal: 'nums is 5, 6. Follow the arrows: who leads to which list?',
      algo: 'pl-pass-share',
      input: { nums: '5, 6' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The class list',
          ask: 'Two teachers have the same class list open, with 30 names. One adds a pupil. How many names does the other see?',
          work: ['Both pages lead to the same list.', 'The new name is written into that list.', 'There is no second list that could still say 30.'],
          answer: '31. On a printed copy it would still be 30.',
        },
        {
          title: 'Which line reaches the caller?',
          ask: 'One function doubles the prices in your list. Another builds a new list with doubled prices. After which one do your prices differ?',
          work: ['The first one writes into the items themselves.', 'The second one leaves the old list alone and hands back a new one.', 'You have both lists then, if you store the new one.'],
          answer: { any: 'After the first one.', cpp: 'After the first one, if it takes the list with `&`.', rust: 'After the first one, which has to be lent the list with `&mut`.' },
        },
        {
          title: 'A list with one number',
          ask: 'The animation gets only the number 7. Does a short list behave in another way?',
          algo: 'pl-pass-share',
          input: { nums: '7' },
          answer: 'No. A list with one number is still a list, not a number.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['In the library', {
          c: '`qsort` gets the way to your array, and sorts it where it is.',
          cpp: '`std::sort(v.begin(), v.end())` sorts your own vector where it is.',
          java: '`Arrays.sort(xs)` sorts your own array where it is.',
          python: '`random.shuffle(cards)` mixes your own list where it is.',
          js: '`xs.sort()` sorts your own array where it is.',
          go: '`slices.Sort(xs)` sorts your own slice where it is.',
          rust: '`xs.sort()` borrows your vector with `&mut`, and sorts it where it is.',
        }],
        ['Large data', 'A photo is millions of numbers. A filter gets the way to them and not a second photo.'],
      ],
      avoid: ['The function needs its own version to play with. Give it a copy, or your list comes back changed.'],
    },
    { t: 'only', langs: ['c', 'python'], blocks: [{ t: 'breakit', id: 'double', title: 'What if prices doubled?', say: 'Twice the sum is 60. The first price should still be 10.' }] },
    { t: 'only', langs: ['cpp', 'go'], blocks: [{ t: 'breakit', id: 'guest', title: 'One more guest', say: 'Three guests are on the list and one more comes. The last line should show 4.' }] },
    { t: 'only', langs: ['java', 'js'], blocks: [{ t: 'breakit', id: 'queue', title: 'First in line', say: 'The smallest number is 10. The first in line should still be 30.' }] },
    { t: 'only', langs: ['rust'], blocks: [{ t: 'breakit', id: 'count', title: 'Count, then look', say: 'It should print how many there are, then the first: 3 and 1.' }] },
    {
      t: 'recap',
      mistakes: [
        [
          { c: 'Writing `int *own = nums;` to get a copy.', cpp: 'Taking a large list without `&`, only to read it.', java: 'Writing `int[] own = nums;` to get a copy.', python: 'Writing `own = nums` to get a copy.', js: 'Writing `const own = nums` to get a copy.', go: 'Writing `own := nums` to get a copy.', rust: 'Writing `.clone()` wherever the compiler complains.' },
          { any: 'That is a second name for the same list. Change one, and both change.', cpp: 'The answer is right, but every call copies everything.', rust: 'It works, but every call copies everything.' },
          { c: 'Copy the items with `memcpy`.', cpp: 'Take it as `const std::vector<int>&`.', java: 'Write `nums.clone()`.', python: 'Write `list(nums)`.', js: 'Write `[...nums]`.', go: 'Write `slices.Clone(nums)`.', rust: 'Lend it with `&` or `&mut`.' },
        ],
        [
          { any: 'Giving the parameter a new list, and expecting the caller to see it.', cpp: 'Keeping a reference to an item, and then adding to the vector.', rust: 'Lending a list twice with `&mut` at the same time.' },
          { any: 'Only the name inside the function moves on.', cpp: 'The items may have moved to a larger place. The reference then leads nowhere.', rust: 'The compiler refuses: only one at a time may write.' },
          { any: 'Hand the new list back, and store it.', cpp: 'Remember the position, not a reference.', rust: 'Finish with the first loan, then lend again.' },
        ],
      ],
      points: [
        { any: 'A call copies the way to the list, not the list.', cpp: 'A plain parameter copies the whole list. `&` shares it.', rust: 'A plain call gives the list away. `&` lends it.' },
        { any: 'Writing an item is seen by everyone who has the list.', cpp: 'What is written through `&` is seen by the caller.', rust: 'What is written through `&mut` is seen by the caller.' },
        { any: 'Giving a name a new list is seen by nobody else.', cpp: 'Assigning a list to an `&` replaces the caller’s list.', rust: 'Assigning to `*xs` replaces the caller’s list.' },
      ],
    },
    {
      t: 'make',
      id: 'raise',
      title: 'Raise every number',
      task: 'Finish the function so it adds k to every number of the caller\'s list.',
      tests: [
        { input: '10\n1 2 3\n', output: '11 12 13\n' },
        { input: '-1\n5 5\n', output: '4 4\n' },
        { input: '7\n0 1 2 3\n', output: '7 8 9 10\n' },
      ],
      hints: ['Print the list after the call: which items changed?', 'The items must change in the list itself, not in a copy of them.', 'The function must reach the caller\'s own list and write number + k back into every place.'],
      slips: [
        { id: 'first', langs: ['c', 'rust'], out: ['11 2 3\n', '4 5\n', '7 1 2 3\n'], say: 'Only the first number was raised.' },
        { id: 'copies', langs: ['cpp', 'java', 'python', 'js', 'go'], out: ['1 2 3\n', '5 5\n', '0 1 2 3\n'], say: "The caller's list is as before. Something was raised, but only a copy of it." },
        { id: 'sets', out: ['10 10 10\n', '-1 -1\n', '7 7 7 7\n'], say: 'Every place now holds k itself. The old number should be in the sum.' },
        { id: 'at-the-end', langs: ['cpp', 'python', 'js', 'rust'], out: ['1 2 3 10\n', '5 5 -1\n', '0 1 2 3 7\n'], say: 'The list has one more number, and the others are as before. k should go into each of them.' },
        { id: 'not-last', out: ['11 12 3\n', '4 5\n', '7 8 9 3\n'], say: 'The last number was missed. How far does your loop go?' },
      ],
    },
    {
      t: 'bridge',
      id: 'sharing',
      title: 'A list goes in elsewhere',
      rows: [
        { id: 'what', name: 'What a plain call does' },
        { id: 'item', name: 'Writing one item' },
        { id: 'copy', name: 'Asking for a copy' },
      ],
    },
    { t: 'check', ids: ['pa-sh-after', 'pa-sh-rebind', 'pa-sh-cpp', 'pa-sh-append'] },
    {
      t: 'deeper',
      title: 'Is that pass by reference?',
      blocks: [
        { t: 'only', langs: ['java', 'python', 'js'], blocks: [{ t: 'md', md: 'Not quite. The arrow is copied, so it is still a copy that goes in. Many call it **pass by sharing**. The test: can a function make your variable lead somewhere else? Here it cannot.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'A slice is three small values: where the items are, how many, and how much room. Those three are copied. That is why `append` in a function may or may not be seen, and why you write `xs = append(xs, 4)` and hand xs back.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'The name of an array becomes a pointer to its first item. The length is not passed along, so a function needs it as a second argument.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'The copy goes all the way down: a vector of strings copies each string. A built-in array is the exception. It turns into a pointer, as in C.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Giving away is called a **move**. Numbers and other small values are copied instead. When you need both, `nums.clone()` makes a second list, and the cost is there for all to see.' }, { t: 'door', topic: 'pl-rust-ownership', langs: ['rust'], say: 'Who owns what, and for how long:' }] },
        { t: 'md', md: '**Sources.** Ramalho, *Fluent Python*, ch. 6; Bloch, *Effective Java*, item 50; Donovan & Kernighan, *The Go Programming Language*, §4.2; Klabnik & Nichols, *The Rust Programming Language*, ch. 4.' },
      ],
    },
  ],
}

export const readonlyPage: Page = {
  id: 'readonly',
  title: 'Look, but do not change',
  summary: 'Sharing without copying, and without surprises.',
  blocks: [
    {
      t: 'start',
      title: 'Lending your notes',
      scene: 'A friend wants to read your exam notes, forty pages in your own order. How do you lend them without finding a mess afterwards?',
      before: 'You could copy all forty pages every time somebody asks.',
      trouble: 'Copying takes the whole evening, although most people only want to look something up.',
      idea: {
        c: 'Share the list, and promise not to write in it: `const`. The compiler makes you keep the promise.',
        cpp: 'Share the list, and promise not to write in it: `const … &`. The compiler makes you keep the promise.',
        rust: 'Lend the list for reading: `&`. The compiler makes sure that nobody writes in it.',
        any: 'Share the list and only read it. If you have to change something, work on **a copy of your own**.',
      },
      like: [
        ['book', 'Your notes', 'the caller’s list'],
        ['eye', 'Reading them at your table', { any: 'a function that only reads', c: 'a `const` parameter', cpp: 'a `const … &` parameter', rust: 'a parameter with `&`' }],
        ['copy', 'Someone wants to reorder them: copy first', 'a copy to sort'],
      ],
      but: { any: 'Nothing in this language stops a function from writing into your list. It is a promise.', c: 'You can see a friend scribble. `const` only guards what is written through this one pointer.', cpp: 'You can see a friend scribble. In C++ the compiler looks after it for you.', rust: 'You can see a friend scribble. In Rust the compiler looks after it for you.' },
      terms: [['Side effect', 'Something a call changes besides handing back its result.']],
    },
    { t: 'viz', algo: 'pl-pass-story-notes', caption: 'Reading needs no copy. Sorting does.' },
    {
      t: 'reason',
      steps: [
        ['What does the other one want to do with my list?', 'Mostly only look: add it up, find the largest, count something.'],
        ['Does that need a copy?', 'No. Looking changes nothing. A copy of a million numbers would be wasted work.'],
        ['When would it hurt me?', 'When the work needs another order, or strikes things out. Sorting my list to find the smallest number spoils my order.'],
        ['Who should make the copy, then?', 'The one who wants to change something. Only they know that a copy is needed.'],
        ['How can I be sure that a function only reads?', { any: 'By its name and its comment, or by handing over a list that **can’t change**.', c: 'It says so in its parameter: **`const`**. Then the compiler refuses every write.', cpp: 'It says so in its parameter: a **`const` reference**. Then the compiler refuses every write.', rust: 'It says so in its parameter: a **shared borrow**, `&`. Then the compiler refuses every write.' }],
      ],
    },
    { t: 'viz', algo: 'pl-pass-lend', caption: 'A list of a million numbers costs one arrow to share. The question is who may write.' },
    { t: 'syntax', id: 'readonly', title: 'How a function says it only reads' },
    {
      t: 'recipe',
      title: 'How to use a list without spoiling it',
      steps: [
        ['Look through your function: does any line write into the list?', 'Sorting, adding and removing count as writing too.'],
        [
          { any: 'No line does? Share it, and give the function a name that says so: `total`, `largest`.', c: 'No line does? Write `const` in front of the type.', cpp: 'No line does? Take it as `const std::vector<int>&`.', rust: 'No line does? Take it as `&[i32]`.' },
          { any: 'The name is all that a caller can go by.', c: 'The caller sees the promise, and the compiler keeps it.', cpp: 'The caller sees the promise, and the compiler keeps it.', rust: 'The caller sees the promise, and the compiler keeps it.' },
        ],
        [
          { c: 'One does? Copy the items into an array of your own first.', cpp: 'One does? Take the list without `&`: that is a copy.', java: 'One does? Begin with `int[] own = xs.clone();`.', python: 'One does? Begin with `own = list(xs)`.', js: 'One does? Begin with `const own = [...xs];`.', go: 'One does? Begin with `own := slices.Clone(xs)`.', rust: 'One does? Begin with `let mut own = xs.to_vec();`.' },
          'From here on you change only what is yours.',
        ],
        ['Test it: print the caller’s list after the call.', 'The answer alone does not show that the order is gone.'],
      ],
    },
    {
      t: 'lab',
      id: 'readonly',
      title: 'Sort without a trace',
      ask: { q: 'smallest sorts a copy of its own. What does the last line print?', options: ['3 1 2', '1 2 3', '1'], answer: 0, miss: ['', 'That is the copy. The caller never sees it.', 'That is what the function hands back, not the list.'], why: 'Only the copy was sorted. The caller\'s list keeps its order.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Find the smallest number by sorting, without the caller noticing.',
      lab: 'readonly',
      rows: [
        { do: 'The caller has its numbers in its own order.', now: { nums: '3 1 2' } },
        { do: 'smallest makes a copy: own. Now there are two lists.', now: { nums: '3 1 2', own: '3 1 2' } },
        { do: 'It sorts own. The caller’s list is not touched.', now: { nums: '3 1 2', own: '1 2 3' } },
        { do: 'The first of own is the smallest. It is handed back and printed, and own is gone.', out: 'smallest 1' },
        { do: 'The caller prints its list. The order is still its own.', now: { nums: '3 1 2' }, out: '3 1 2' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'The queue at the doctor’s',
          ask: 'The queue holds the ages 40, 7, 65. A function finds the youngest by sorting. What happens to the queue without a copy?',
          work: ['Sorting turns 40, 7, 65 into 7, 40, 65.', 'The function hands back 7, which is right.', 'But the person who came first now stands second.'],
          answer: 'The answer is right and the queue is wrong. Sort a copy, or don’t sort at all.',
        },
        {
          title: 'Without sorting',
          ask: 'Can you find the smallest of 40, 7, 65 with neither a copy nor a change?',
          work: ['Remember the first one: 40.', '7 is smaller, so remember 7.', '65 is not smaller. The list is over.'],
          answer: 'Yes: 7, by looking at each number once. No copy, and nothing changed.',
        },
        {
          title: 'Only a zero',
          ask: 'The animation reads a list with a single 0. What comes back, and was anything copied?',
          algo: 'pl-pass-lend',
          input: { nums: '0' },
          answer: '0 comes back. Only the way to the list went in, as for a million numbers.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['In the library', {
          c: '`strlen(const char *s)` promises that it only counts the letters.',
          cpp: '`a.compare(b)` takes b as a `const std::string&`: no copy, and no change.',
          java: '`List.of(1, 2)` makes a list that nobody can change.',
          python: '`sorted(xs)` hands back a new list. `xs.sort()` changes yours.',
          js: '`xs.toSorted()` hands back a new array. `xs.sort()` changes yours.',
          go: '`slices.Max(xs)` only looks for the largest. `slices.Sort(xs)` changes the order of yours.',
          rust: '`xs.contains(&3)` borrows xs only for reading.',
        }],
        ['Two parts of a program use one list', 'The screen shows the orders while the bill adds them up. Neither may reorder them.'],
      ],
      avoid: ['Changing the list is the purpose, as in `sort` or `add_guest`. Then say so in the name, and don’t copy.'],
    },
    { t: 'only', langs: ['c', 'cpp', 'java', 'python', 'js', 'rust'], blocks: [{ t: 'breakit', id: 'readonly', title: 'The first number', say: 'It should print the first number of the list: 3.' }] },
    { t: 'only', langs: ['go'], blocks: [{ t: 'breakit', id: 'fresh', title: 'Back to zero', say: 'The first number should be 0 afterwards, outside as well.' }] },
    {
      t: 'recap',
      mistakes: [
        ['Copying the list in every function, to be on the safe side.', 'A program that only reads becomes slow with large lists.', 'Copy only where you change something.'],
        [
          { c: 'Leaving `const` away because it works without.', cpp: 'Leaving `const` away because it works without.', java: 'Thinking that `final int[] xs` protects the numbers.', python: 'Thinking that a tuple also protects a list inside it.', js: 'Thinking that `const xs = [1, 2]` protects the numbers.', go: 'Thinking that `xs[:2]` is a copy.', rust: 'Asking for `&mut` where the function only reads.' },
          { c: 'Nobody sees that the function only reads, and a `const` array can’t be passed without a warning.', cpp: 'A `const` list can’t be passed to your function.', java: 'Only the name is fixed. `xs[0] = 9` still works.', python: 'The tuple stays, but the list in it can still grow.', js: 'Only the name is fixed. `xs[0] = 9` still works.', go: 'It is a view of the same items. Writing into it changes xs.', rust: 'The caller must make the list `mut` for nothing.' },
          { c: 'Write `const` wherever nothing is written.', cpp: 'Write `const` wherever nothing is written.', java: 'Use `List.of`, or pass a copy.', python: 'Put a tuple inside as well.', js: 'Use `Object.freeze`, or pass a copy.', go: 'Use `slices.Clone(xs[:2])`.', rust: 'Take `&` until you really have to write.' },
        ],
      ],
      points: [
        'Reading needs no copy. Changing does.',
        'Whoever changes makes the copy.',
        { any: 'Here it is a promise, so put it into the name.', c: '`const` says it, and the compiler checks it.', cpp: '`const … &` says it, and the compiler checks it.', rust: '`&` says it, and the compiler checks it.' },
      ],
    },
    {
      t: 'make',
      id: 'middle',
      title: 'The middle number',
      task: 'Print the middle number by size, then the list in its **own** order. The program spoils that order.',
      tests: [
        { input: '30 10 20\n', output: '20\n30 10 20\n' },
        { input: '5\n', output: '5\n5\n' },
        { input: '9 -4 7 0 7\n', output: '7\n9 -4 7 0 7\n' },
      ],
      hints: ['middle sorts. Whose list does it sort?', 'The caller\'s list must stay as it is, so the function needs one of its own.', 'Copy the list first, sort the copy, and take the middle of that.'],
      slips: [
        { id: 'sorted', out: ['20\n10 20 30\n', '5\n5\n', '7\n-4 0 7 7 9\n'], say: "The middle is right, but the caller's list was sorted along the way." },
        { id: 'unsorted', out: ['10\n30 10 20\n', '5\n5\n', '7\n9 -4 7 0 7\n'], say: 'The order is safe, but that is the number in the middle place, not the middle one by size.' },
      ],
    },
    {
      t: 'bridge',
      id: 'readonly',
      title: 'Read only elsewhere',
      rows: [
        { id: 'promise', name: 'A parameter that only reads' },
        { id: 'fixed', name: 'A list nobody can change' },
      ],
    },
    { t: 'check', ids: ['pa-ro-const', 'pa-ro-move', 'pa-ro-final', 'pa-ro-rule'] },
    {
      t: 'deeper',
      title: 'Which one to choose',
      blocks: [
        { t: 'md', md: '- **Only read it:** share it.\n- **Change it for the caller:** share it, and say so in the name.\n- **Change it for yourself:** copy it first.' },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'The usual rule: numbers by value, big things you only read as `const T&`, things you change as `T&`. A reader of the header then knows what a call can do.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'Read `const int *xs` from right to left: xs is a pointer to an int that is const. The items are protected; the pointer itself may move.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: '`final int[] xs` protects only the name. `xs[0] = 9` still works. For protection, pass `List.of(…)` or a copy.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: '`const nums = [1, 2]` protects only the name; `nums[0] = 9` still works. `Object.freeze` protects the items, one level deep. In old-style scripts a refused write is silent; modules and `"use strict"` raise an error.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'A tuple is a list that never changes. For everything else the custom helps: a function that changes its argument hands back None, as `nums.sort()` does; `sorted(nums)` makes a new list.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Go has no read-only parameter. An array with a fixed size, `[3]int`, is copied whole; a slice is shared. Say in the comment when a function changes its slice.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Any number of `&` readers may look at once, or one `&mut` writer alone. Never both. Prefer `&[i32]` to `&Vec<i32>`: it also takes arrays and parts of a list.' }] },
        { t: 'md', md: '**Sources.** The C++ Core Guidelines, F.16; Bloch, *Effective Java*, item 17; Klabnik & Nichols, *The Rust Programming Language*, ch. 4.3.' },
      ],
    },
  ],
}

export const stringsPage: Page = {
  id: 'strings',
  title: 'And a text?',
  summary: 'Adding to a text usually makes a new one.',
  blocks: [
    {
      t: 'only',
      langs: ['java', 'python', 'js', 'go', 'rust'],
      blocks: [
        {
          t: 'start',
          title: 'A name badge can’t be edited',
          scene: 'The badge for tomorrow says “Ash”. It should say “Asha”. It is printed on plastic. What do you do?',
          before: 'You could treat a text like a list, and expect the function to put the letter into the caller’s text.',
          trouble: 'Nothing arrives. The function shows the new text, and outside the old one is still there.',
          idea: { any: 'A text **never changes**. Every change makes a **new** one. Hand it back, and store it.', rust: 'A text that is only looked at, `&str`, **can’t be changed**. Make a **new** one, hand it back, and store it.' },
          like: [
            ['id', 'The printed badge', 'a text'],
            ['printer', 'Printing it again with one more letter', '`s + "!"` makes a new text'],
            ['bin', 'The old badge is still there until you replace it', 'the caller’s text stays, until you store the new one'],
          ],
          terms: [['Immutable', 'It can’t be changed after it was made. You can only make another one.']],
        },
      ],
    },
    {
      t: 'only',
      langs: ['c'],
      blocks: [
        {
          t: 'start',
          title: 'A board with slots for letters',
          scene: 'A shop has a board with eight slots for letters. It says “SALE”. Someone adds an exclamation mark. Who sees it?',
          before: 'You could expect a text to go in as a copy, like a number.',
          trouble: 'Then you are surprised when your own text is longer after the call, or when it has no room left.',
          idea: 'A text in C is an **array of letters**, so it is **shared**. What the function writes is in your text too.',
          like: [
            ['letters', 'The letters on the board', '`char word[8]`'],
            ['hand', 'Someone puts one more letter on', '`strcat(s, "!")`'],
            ['box', 'The empty slots', 'the room that is left in the array'],
          ],
          terms: [
            ['End mark', '`\\0`, the sign behind the last letter. It needs a slot too.'],
            ['`strcat`', 'Writes one text behind another, into the room of the first.'],
          ],
        },
      ],
    },
    {
      t: 'only',
      langs: ['cpp'],
      blocks: [
        {
          t: 'start',
          title: 'Signing a photocopy',
          scene: 'You give a colleague a photocopy of your letter. The colleague signs it. Is your letter signed now?',
          before: 'You could expect the function to write into your own text.',
          trouble: 'Nothing arrives. The function shows the longer text, and outside the old one is still there.',
          idea: 'A `std::string` goes in as a **copy**, like a number. Hand the new text back, or take it with `&`.',
          like: [
            ['mail', 'Your letter', 'the caller’s string'],
            ['copy', 'The photocopy', 'the parameter `std::string s`'],
            ['pencil', 'Signing the original instead', 'a parameter with `&`'],
          ],
          terms: [['`std::string`', 'A text that knows its own length and can grow.']],
        },
      ],
    },
    { t: 'only', langs: ['java', 'python', 'js', 'go', 'rust'], blocks: [{ t: 'viz', algo: 'pl-pass-story-badge', caption: 'One letter more means a new badge. The old one stays as it is.' }] },
    { t: 'only', langs: ['c'], blocks: [{ t: 'viz', algo: 'pl-pass-story-board', caption: 'There is one board only. And it has an end.' }] },
    { t: 'only', langs: ['cpp'], blocks: [{ t: 'viz', algo: 'pl-pass-story-letter', caption: 'What is written on the photocopy stays on the photocopy.' }] },
    {
      t: 'reason',
      steps: [
        ['A text is a row of letters. Is it handed over like a list?', { any: 'Yes, the call hands over the way to it. So the question is only whether anybody can write into it.', c: 'Yes. The function gets the way to the first letter, and works on the caller’s letters.', cpp: 'Yes, like a list in C++: every letter is copied.' }],
        ['The function adds a letter. Where does it go?', { any: 'Not into the old text, because that is finished for good. A new, longer one is made.', c: 'Into the slot behind the last letter of the caller’s array. There is no other text.', cpp: 'Behind the last letter of the copy. The original is not touched.' }],
        ['What does the caller see?', { any: 'Its own text, unchanged. Its name still leads to the old one.', c: 'The longer text. It is its own, after all.', cpp: 'Its own text, unchanged.' }],
        ['What could go wrong now?', { any: 'I might think the work is done because the function printed the right thing. The new text must come out.', c: 'The array might be full. C does not check that, and writes over whatever comes next.', cpp: 'I might think the work is done because the function printed the right thing. The new text must come out.' }],
        ['So what do I write?', { any: '`word = shout(word)`: hand back and store, as for a number. A text that never changes is called **immutable**.', c: '`shout(word)`, with an array that has room to spare. The text is changed **in place**.', cpp: '`word = shout(word)`: hand back and store. Or take a **reference** with `&`, if the function is there to change it.', rust: '`word = shout(&word)`: lend, get a new text, store it. A `&str` is **immutable**: only for looking.' }],
      ],
    },
    { t: 'viz', algo: 'pl-pass-string', caption: 'shout adds an exclamation mark. Does the caller notice?' },
    { t: 'syntax', id: 'strings', title: 'Getting the new text out' },
    {
      t: 'recipe',
      title: 'How to change a text with a function',
      steps: [
        [
          { any: 'Take the text as a parameter.', c: 'Make the array larger than the text: `char word[8]`.', rust: 'Lend the text: `s: &str`.' },
          { any: 'The caller’s name keeps leading to the old one.', c: 'New letters and the end mark need slots.', cpp: 'The function gets a copy to work with.', rust: 'The caller keeps its own.' },
        ],
        [
          { any: 'Build the new text: `s + "!"`.', c: 'Hand over the array, and write into it: `strcat(s, "!")`.', cpp: 'Make the copy longer: `s += "!"`.', rust: 'Build the new text: `format!("{s}!")`.' },
          { any: 'The old one can’t be changed.', c: 's leads to the caller’s letters.', cpp: 'That changes only the copy.', rust: 'A `&str` can’t be made longer.' },
        ],
        [
          { any: 'Hand it back.', c: 'Hand nothing back.' },
          { any: 'Otherwise it is gone when the call ends.', c: 'The caller’s text is changed already.' },
        ],
        [
          { any: 'Store it: `word = shout(word)`.', rust: 'Store it: `word = shout(&word)`.', c: 'Count the letters before you add more.' },
          { any: 'Now the caller’s name leads to the new text.', c: 'Nobody else does it for you.', cpp: 'Now the caller’s string is the new one.' },
        ],
      ],
    },
    {
      t: 'lab',
      id: 'strings',
      title: 'Inside and outside',
      ask: { q: 'shout prints its text, then the caller prints its own. What comes out?', options: ['hi! then hi', 'hi! then hi!', 'hi then hi!'], answer: 0, miss: ['There is only one text here, and it was changed.', 'The function changed a text of its own, not the caller\'s.', 'shout prints first, with the ! already there.'], why: 'shout made a new text for itself. The caller still has the old one.' },
    },
    {
      t: 'worked',
      title: 'The same program, step by step',
      goal: 'Two prints: one inside the function, one outside.',
      lab: 'strings',
      rows: [
        { do: { any: 'The caller has the text hi.', c: 'The caller has an array with 8 slots. hi and the end mark take three.' }, now: { word: 'hi' } },
        { do: { any: 'The call: s leads to the same text.', c: 'The call: s leads to the same letters.', cpp: 'The call: s is a copy of the text.', rust: 'The call lends the text: the outer s may look at it.' }, now: { word: 'hi', s: 'hi' } },
        { do: { any: 'A new text hi! is made, and s now leads to it. Print s.', c: 'strcat writes the ! into the caller’s array. Print s.', cpp: 's grows. word doesn’t. Print s.', rust: 'format! makes a new text, and a new s holds it. Print that.' }, now: { s: 'hi!' }, out: 'hi!' },
        { do: { any: 'The call is over, and nobody kept the new text. The caller prints its own.', c: 'The call is over. The caller’s array was changed, so it prints the ! too.' }, out: { any: 'hi', c: 'hi!' } },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A file name with an ending',
          ask: 'A function `with_ending` gets “photo” and should turn it into “photo.jpg”. What must the caller write?',
          work: [
            { any: 'The function builds a new text: “photo” and “.jpg”.', c: '“photo” has 5 letters, “.jpg” has 4, and the end mark needs one slot.' },
            { any: 'It has to hand that text back.', c: 'So the array must have at least 10 slots.' },
            { any: 'The caller has to store it, or it is lost.', c: 'Then `strcat` writes the ending into it.' },
          ],
          answer: { any: '`name = with_ending(name)`, or whatever the function is called in your style.', c: '`char name[10] = "photo";` and then the call. Nothing has to be stored.', rust: '`name = with_ending(&name)`.' },
        },
        {
          title: 'Two names, one text',
          ask: { any: 'a is “tea”, and b is set to a. Then a gets “tea” + “s”. What is b?', c: 'a is an array with “tea”, and the pointer b leads to it. Then `strcat(a, "s")`. What does b show?' },
          work: [
            { any: 'At first both are “tea”.', c: 'At first both show “tea”: there is only one array.' },
            { any: 'Adding the s makes a new text, and only a gets it.', c: 'strcat writes the s into that array.', cpp: 'b is a copy. Making a longer does not touch it.', rust: 'With a clone in b, making a longer does not touch it.' },
          ],
          answer: { any: 'b is still “tea”.', c: 'b shows “teas” too.' },
        },
        {
          title: 'A single letter',
          ask: 'The animation gets the word “a”. Is it different for a very short text?',
          algo: 'pl-pass-string',
          input: { word: 'a' },
          answer: 'No. One letter is a text like any other.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['In the library', {
          c: '`strcpy` and `strcat` write into the letters you hand them.',
          cpp: '`std::getline(std::cin, line)` takes your string with `&` and fills it.',
          java: '`word.trim()` hands back a new text without the spaces around it.',
          python: '`word.replace("a", "o")` hands back a new text. word stays.',
          js: '`word.trim()` hands back a new text without the spaces around it.',
          go: '`strings.TrimSpace(word)` hands back a text without the spaces around it.',
          rust: '`word.to_uppercase()` hands back a new `String`.',
        }],
        [
          { any: 'Passing a text to many functions', c: 'Reading a line from the keyboard' },
          { any: 'None of them can spoil it, so nobody has to copy it first.', c: '`fgets` gets your array and its size, and fills it.', cpp: 'With `const std::string&` nothing is copied, and nobody can spoil it.' },
        ],
      ],
      avoid: [{ any: 'Adding to a text thousands of times. Each time a new one is made.', c: 'The text may get longer than you can say beforehand. Then the array is too small some day.', cpp: 'A long text that is only read. Take it as `const std::string&`, not as a copy.' }],
    },
    { t: 'only', langs: ['c'], blocks: [{ t: 'breakit', id: 'bye', title: 'From hi to bye', say: 'It should print bye twice.' }] },
    { t: 'only', langs: ['cpp'], blocks: [{ t: 'breakit', id: 'sign', title: 'Sign the letter', say: 'It should print Bye, Asha.' }] },
    { t: 'only', langs: ['java', 'python', 'js', 'go'], blocks: [{ t: 'breakit', id: 'upper', title: 'In capitals', say: 'It should print HI.' }] },
    { t: 'only', langs: ['rust'], blocks: [{ t: 'breakit', id: 'loud', title: 'Loud, then plain', say: 'It should print hi! and then hi.' }] },
    {
      t: 'recap',
      mistakes: [
        [
          { any: 'Building a long text with `+` in a loop.', c: 'Adding letters to an array that is full.', cpp: 'Writing `s = s + "!"` in a long loop.' },
          { any: 'With many thousand pieces it can get slow.', c: 'They are written over other data. Anything may happen.', cpp: 'Each round copies the whole text.' },
          { java: 'Use a `StringBuilder`.', python: 'Collect the pieces in a list, and use `"".join(pieces)`.', js: 'Collect the pieces in an array, and use `pieces.join("")`.', go: 'Use a `strings.Builder`.', rust: 'Use `push_str` on one `String`.', c: 'Check the room first: `strlen(s) + 2` must fit.', cpp: 'Write `s += "!"`.' },
        ],
        [
          { java: 'Trying to set one letter of a text.', python: 'Writing `s[0] = "H"`.', js: 'Writing `s[0] = "H"`.', go: 'Writing `s[0] = \'H\'`.', rust: 'Asking for `s[0]`.', c: 'Handing over `"hi"` itself instead of an array.', cpp: 'Taking `std::string&` in a function that only reads.' },
          { java: 'There is no such method: `charAt` only reads.', python: '`TypeError`: a text can’t be changed.', js: 'Nothing changes. In a module it is an error.', go: 'The compiler refuses.', rust: 'The compiler refuses: letters can’t be reached by number.', c: 'Such a fixed text must not be written. The program usually crashes.', cpp: '`shout("hi")` does not compile any more.' },
          { any: 'Build a new text out of parts of the old one.', c: 'Put it into an array first: `char word[8] = "hi";`.', cpp: 'Take `const std::string&`.', rust: 'Go through `s.chars()`.' },
        ],
      ],
      points: [
        { any: 'A text never changes. A change makes a new one.', c: 'A text is an array of letters, and arrays are shared.', cpp: 'A string is copied, like any other value.', rust: 'A `&str` is only for looking. A change makes a new text.' },
        { any: 'Hand it back, and store it.', c: 'What the function writes, the caller has.' },
        { any: 'What a function prints says nothing about your own text.', c: 'Make room for the new letters and the end mark.' },
      ],
    },
    { t: 'arrange', id: 'twice', title: 'Shout twice', goal: 'Put the lines in order so the program prints hi!!' },
    {
      t: 'make',
      id: 'cheer',
      title: 'Louder and louder',
      task: 'Read a word and a number. Print the word with that many exclamation marks, by calling `shout`.',
      tests: [
        { input: 'go 3\n', output: 'go!!!\n' },
        { input: 'hello 1\n', output: 'hello!\n' },
        { input: 'hush 0\n', output: 'hush\n' },
      ],
      hints: ['What does word look like after one call?', 'The caller\'s word has to be longer after each call.', 'Take the new text back into word. In C, let shout write into the letters it was given.'],
      slips: [
        { id: 'prints', langs: ['c'], out: ['go!\ngo!\ngo!\ngo\n', 'hello!\nhello\n', 'hush\n'], say: 'shout prints a loud word, but the letters of word stay as they were.' },
        { id: 'same', langs: ['cpp', 'java', 'python', 'js', 'go', 'rust'], out: ['go\n', 'hello\n', 'hush\n'], say: 'word never changed. Each call handed a new text back. Who kept it?' },
        { id: 'one', out: ['go!\n', 'hello!\n', 'hush!\n'], say: 'One mark, whatever the number says.' },
        { id: 'one-more', out: ['go!!!!\n', 'hello!!\n', 'hush!\n'], say: 'One mark too many, even for 0. Where does your loop end?' },
      ],
    },
    {
      t: 'bridge',
      id: 'strings',
      title: 'Text elsewhere',
      rows: [
        { id: 'inplace', name: 'Changing it in place' },
        { id: 'join', name: 'Adding to it' },
      ],
    },
    { t: 'check', ids: ['pa-str-out', 'pa-str-c', 'pa-str-return', 'pa-str-match'] },
    {
      t: 'deeper',
      title: 'Why text stands still',
      blocks: [
        { t: 'only', langs: ['java', 'python', 'js', 'go'], blocks: [{ t: 'md', md: 'A text that cannot change is **immutable**. Any number of names can share it safely, and no function can spoil yours. The price: every + makes a new text. To build a long one, collect the pieces and join them once.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'strcat does not check for room. `char word[3] = "hi"` is full already, and adding to it writes over whatever comes next. Pass the size along, or use `snprintf`, which stops in time.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'A `std::string` can change, and copies whole when passed plainly. Read only: `std::string_view`. Change the caller\'s: `std::string&`.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: '`&str` looks at a text that someone else owns. `String` owns one and can grow. Take `&str` when you only read, and `&mut String` to add to the caller\'s text.' }] },
        { t: 'md', md: '**Sources.** Bloch, *Effective Java*, items 17 and 63; Kernighan & Ritchie, *The C Programming Language*, §5.5; the Go blog, "Strings, bytes, runes and characters in Go".' },
      ],
    },
  ],
}
