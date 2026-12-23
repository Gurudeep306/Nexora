import type { Page } from '@/learn/types'

/*
 * Functions as values: the words every language shares. The code is in in/<language>.ts.
 */

export const values: Page = {
  id: 'values',
  title: 'A function is a value',
  summary: 'You can hand a function over, just as you hand over a number.',
  blocks: [
    { t: 'viz', algo: 'pl-fn-value', caption: 'twice gets a function and a number. It calls the function two times.' },
    { t: 'syntax', id: 'values', title: 'With brackets, and without' },
    {
      t: 'lab',
      id: 'values',
      title: 'Two functions in a list',
      ask: { q: 'The loop takes each function and calls it with 5. What is printed?', options: ['10, then 10', '25, then 10', '10, then 25', 'the two names'], answer: 2, miss: ['Only the first one doubles. The second squares.', 'The list says doubled first.', '', 'f is called, so you see what it gives back.'], why: 'The first one doubles, the second one squares. They are called in the order of the list.' },
    },
    { t: 'breakit', id: 'values', title: 'Seven and three', say: 'It should print 10.' },
    {
      t: 'make',
      id: 'times',
      title: 'Any number of times',
      task: 'Read n and x. Finish the function that applies `f` to x **n times**, one after the other.',
      tests: [
        { input: '2 4\n', output: '10\n' },
        { input: '0 7\n', output: '7\n' },
        { input: '5 1\n', output: '16\n' },
      ],
      hints: ['What f hands back goes into f again.', 'Which word makes something happen n times instead of once?', 'Turn the if into a loop that runs n times. x = f(x) stays as it is.'],
      slips: [
        { id: 'once', out: ['7\n', '7\n', '4\n'], say: 'f ran one time, whatever n says. What makes a line run again?' },
        { id: 'one-more', out: ['13\n', '10\n', '19\n'], say: 'One call too many, even when n is 0. Look at where your loop ends.' },
        { id: 'lost', out: ['4\n', '7\n', '1\n'], say: 'x comes out as it went in. f hands a new number back each time, and nobody keeps it.' },
      ],
    },
    {
      t: 'bridge',
      id: 'values',
      title: 'Handing one over elsewhere',
      rows: [
        { id: 'type', name: 'Its type' },
        { id: 'hand', name: 'Hand it over' },
        { id: 'run', name: 'Call it inside' },
      ],
    },
    { t: 'check', ids: ['cl-val-out', 'cl-val-brackets', 'cl-val-type', 'cl-val-hof'] },
    {
      t: 'deeper',
      title: 'What is handed over, really?',
      blocks: [
        { t: 'only', langs: ['c', 'cpp', 'go', 'rust'], blocks: [{ t: 'md', md: 'Your code is in memory too. For a plain function, the value is the **address** where its instructions begin. A call through it jumps there.' }] },
        { t: 'only', langs: ['python', 'js'], blocks: [{ t: 'md', md: 'A function is an **object** like any other. You can put it in a list, use it as a key, or ask for its name.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'Java hands over an **object** with one method. That is why you write `f.applyAsInt(x)` and not `f(x)`. Any interface with one abstract method will do.' }] },
        { t: 'md', md: 'You have met this already: sorting takes a function that says which of two comes first, and a button takes one that says what a click does.' },
        { t: 'md', md: '**Sources.** Kernighan & Ritchie, *The C Programming Language*, §5.11 "Pointers to Functions"; Abelson & Sussman, *Structure and Interpretation of Computer Programs*, §1.3; Bloch, *Effective Java*, 3rd ed., items 43 and 44.' },
      ],
    },
  ],
}

export const lambdas: Page = {
  id: 'lambdas',
  title: 'A function without a name',
  summary: 'For a small job, write the function right where it is needed.',
  blocks: [
    { t: 'viz', algo: 'pl-fn-lambda', caption: 'One function walks the list. Another one, much smaller, answers yes or no.' },
    { t: 'syntax', id: 'lambdas', title: 'The smallest function' },
    {
      t: 'lab',
      id: 'lambdas',
      title: 'Sorted by what?',
      ask: { q: 'The small function gives sort the length of a word. What is printed?', options: ['fig pear banana', 'banana fig pear', 'pear fig banana', 'banana pear fig'], answer: 0, miss: ['', 'The letters are not compared, only the lengths. And short comes first.', 'fig has 3 letters, pear has 4.', 'That would be from long to short.'], why: '3, 4 and 6 letters. sort does the moving; your function says what counts.' },
    },
    { t: 'breakit', id: 'lambdas', title: 'Double four', say: 'It should print 8.' },
    {
      t: 'make',
      id: 'big',
      title: 'More than ten',
      task: 'Read some numbers. Print how many are **more than 10**. Only the small function has to change.',
      tests: [
        { input: '4 12 30 7\n', output: '2\n' },
        { input: '10 11\n', output: '1\n' },
        { input: '3\n', output: '0\n' },
      ],
      hints: ['One line decides which numbers count.', 'It gets one number, k, and answers yes or no.', 'Compare k with 10 instead of 0.'],
      slips: [
        { id: 'zero', out: ['4\n', '2\n', '1\n'], say: 'Every number above 0 counts. Which small function decides that?' },
        { id: 'ten-too', out: ['2\n', '2\n', '0\n'], say: 'The second test has a 10 in it. Is 10 more than 10?' },
        { id: 'small', out: ['2\n', '0\n', '1\n'], say: 'You count the small ones. Which way does the sign point?' },
        { id: 'sum', langs: ['c', 'python', 'js', 'go', 'rust'], out: ['42\n', '11\n', '0\n'], say: 'Those numbers are added up. The task asks how many there are.' },
      ],
    },
    {
      t: 'bridge',
      id: 'lambdas',
      title: 'Without a name elsewhere',
      rows: [
        { id: 'short', name: 'One value' },
        { id: 'long', name: 'Several lines' },
      ],
    },
    { t: 'check', ids: ['cl-lam-syntax', 'cl-lam-fill', 'cl-lam-js', 'cl-lam-c'] },
    {
      t: 'deeper',
      title: 'When a name is better',
      blocks: [
        { t: 'md', md: 'A name explains. If the function is longer than a line or two, or needed in two places, give it one.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'PEP 8 says it outright: don\'t write `f = lambda x: 2 * x`. If it gets a name anyway, `def` is the better way, and error messages then show that name. A lambda that only calls another function isn\'t needed either: `key=len` does the same as `key=lambda word: len(word)`.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'To hand back an object from an arrow function, wrap it: `(x) => ({ value: x })`. Without the round brackets, the braces are read as a body.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'If a lambda only calls one method, a method reference is often clearer: `String::length` for `s -> s.length()`.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'Behind each lambda the compiler makes a small class of its own, with a call operator. So `auto` is the only way to write its type.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Types are worked out from the first use. After `f(3)` the parameter is a number, and `f("a")` is refused.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'For `qsort` the functions get `const void *`, because C has one `qsort` for every type. You turn it back into the real type inside.' }] },
        { t: 'md', md: 'The word **lambda** comes from Alonzo Church, who in the 1930s wrote functions as λx. x + 1.' },
        { t: 'md', md: '**Sources.** Abelson & Sussman, *Structure and Interpretation of Computer Programs*, §1.3.2; Bloch, *Effective Java*, 3rd ed., item 42; PEP 8, "Programming Recommendations"; Klabnik & Nichols, *The Rust Programming Language*, ch. 13.1.' },
      ],
    },
  ],
}

export const capture: Page = {
  id: 'capture',
  title: 'A backpack of variables',
  summary: 'A closure is a function and the variables it carries.',
  blocks: [
    { t: 'viz', algo: 'pl-fn-closure', caption: 'A call makes a counter and ends. What becomes of its variable?' },
    { t: 'syntax', id: 'capture', title: 'What it takes along' },
    {
      t: 'lab',
      id: 'capture',
      title: 'Two at once',
      ask: { q: 'a counts twice, then b counts once. What is printed?', options: ['1, 2, 3', '1, 2, 1', '1, 1, 1', '0, 1, 0'], answer: 1, miss: ['b does not go on where a stopped.', '', 'a remembers its count from one call to the next.', 'The count goes up before it is handed back.'], why: 'Each counter carries a count of its own. b knows nothing of a.' },
    },
    { t: 'breakit', id: 'capture', title: 'Counting to two', say: 'It should print 1, then 2.' },
    { t: 'arrange', id: 'adder', title: 'Add five', goal: 'Make a function that adds 5, then use it on 10. The program should print 15.' },
    {
      t: 'make',
      id: 'running',
      title: 'A running total',
      task: 'Read some numbers. After each one, print the **total so far**. The total lives with the function, not in the loop.',
      tests: [
        { input: '5 3 2\n', output: '5\n8\n10\n' },
        { input: '7\n', output: '7\n' },
        { input: '1 1 1 1\n', output: '1\n2\n3\n4\n' },
      ],
      hints: ['The variable is there, but nobody ever changes it.', 'First add x to the variable, then hand the variable back.', 'Look at the counter above: how may a function change what it carries?'],
      slips: [
        { id: 'echo', out: ['5\n3\n2\n', '7\n', '1\n1\n1\n1\n'], say: 'You get the same numbers back. The function adds, but it does not remember.' },
        { id: 'behind', out: ['0\n5\n8\n', '0\n', '0\n1\n2\n3\n'], say: 'Every line is one step behind. Which comes first: adding, or handing back?' },
        { id: 'undeclared', langs: ['python'], out: [{ stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }], say: 'Python took total for a name of add itself, and that one has no value yet. Which word says you mean the one around it?' },
      ],
    },
    {
      t: 'bridge',
      id: 'capture',
      title: 'The backpack elsewhere',
      rows: [
        { id: 'carry', name: 'Take a variable along' },
        { id: 'change', name: 'Change it inside' },
      ],
    },
    { t: 'check', ids: ['cl-cap-out', 'cl-cap-each', 'cl-cap-nonlocal', 'cl-cap-java'] },
    {
      t: 'deeper',
      title: 'Where does the variable live?',
      blocks: [
        { t: 'only', langs: ['python', 'js', 'go'], blocks: [{ t: 'md', md: 'The frame of the call is gone. The variable was moved to the heap, and it stays there as long as some function still uses it.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: '`go build -gcflags=-m` tells you: `moved to heap: count`.' }] },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: 'You can look inside: `a.__closure__[0].cell_contents` is the current count.' }] },
        { t: 'only', langs: ['cpp', 'rust'], blocks: [{ t: 'md', md: 'The variable is part of the function value itself, as a field in a struct. No heap is needed. Copy a C++ counter and you copy its count.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'The lambda object holds a copy of the reference to the array. The array is on the heap and stays while the lambda does.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'Libraries in C use the same idea with two parameters: a function pointer and a `void *` with the data it needs. You hand over both.' }] },
        { t: 'md', md: 'A closure is a small object with one method. An object is a set of closures over the same variables. Each can do the work of the other.' },
        { t: 'md', md: '**Sources.** Nystrom, *Crafting Interpreters*, ch. 25 "Closures"; Abelson & Sussman, *Structure and Interpretation of Computer Programs*, §3.1.1; the Go specification, "Function literals"; MDN, "Closures".' },
      ],
    },
  ],
}

export const binding: Page = {
  id: 'binding',
  title: 'The variable, or its value?',
  summary: 'Some languages carry the variable itself, others a copy of what is in it.',
  blocks: [
    { t: 'viz', algo: 'pl-fn-binding', caption: 'A function uses n. Then n changes. Which n does the function see?' },
    { t: 'syntax', id: 'binding', title: 'Both ways' },
    {
      t: 'lab',
      id: 'binding',
      title: 'Made in a loop',
      ask: { q: 'Each round makes something that remembers k. They are used after the loop. What is printed?', options: ['2, 2, 2', '3, 3, 3', '0, 0, 0', '0, 1, 2'], answer: 3, miss: ['That happens when all share one k. Here each has its own.', 'That happens when all share one k and look after the loop.', 'k moves on in every round.', ''], why: 'Each one keeps the k of its own round. The next program shows how easily that goes wrong.' },
    },
    { t: 'breakit', id: 'binding', title: 'Three that remember', say: 'It should print 0, 1 and 2.' },
    {
      t: 'make',
      id: 'table',
      title: 'Once, twice, three times',
      task: 'Read x. The loop should make three functions: times 1, times 2, times 3. Print what each makes of x.',
      tests: [
        { input: '5\n', output: '5\n10\n15\n' },
        { input: '1\n', output: '1\n2\n3\n' },
        { input: '12\n', output: '12\n24\n36\n' },
      ],
      hints: ['All three lines are the same. So all three use the same variable.', 'Each round needs a k of its own, or a copy of its value.', 'Look at the program you just repaired. The same change works here.'],
      slips: [
        { id: 'after', langs: ['c', 'cpp', 'js', 'go'], out: ['20\n20\n20\n', '4\n4\n4\n', '48\n48\n48\n'], say: 'All three multiply by 4, the k that ended the loop. They share one variable.' },
        { id: 'last', langs: ['java', 'python', 'rust'], out: ['15\n15\n15\n', '3\n3\n3\n', '36\n36\n36\n'], say: 'All three multiply by 3, the last round\'s number. They share one variable.' },
        { id: 'from-zero', out: ['0\n5\n10\n', '0\n1\n2\n', '0\n12\n24\n'], say: 'Each has its own number now. But which number does the first one have?' },
        { id: 'two-only', out: ['5\n10\n', '1\n2\n', '12\n24\n'], say: 'There are two functions, and the task wants three. Which number does your loop leave out?' },
        { id: 'plus', out: ['6\n7\n8\n', '2\n3\n4\n', '13\n14\n15\n'], say: '5 became 6, 7 and 8: k was added. What does three times mean?' },
      ],
    },
    {
      t: 'bridge',
      id: 'binding',
      title: 'Variable or value elsewhere',
      rows: [
        { id: 'what', name: 'It uses n' },
        { id: 'other', name: 'The other way' },
      ],
    },
    { t: 'check', ids: ['cl-bind-py', 'cl-bind-js', 'cl-bind-cpp', 'cl-bind-fix'] },
    {
      t: 'deeper',
      title: 'A trap that changed two languages',
      blocks: [
        { t: 'md', md: 'So many programs fell into the loop trap that languages were changed for it. JavaScript added `let` in 2015: every round of a `for` gets its own variable. Go did the same for its loops in version 1.22, in 2024.' },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'Your `go.mod` decides: with `go 1.21` or older in it, the loop still shares one variable. That is why older code has the line `k := k`.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: 'Be careful with `[&]` when the lambda outlives the block. The variable is gone, and using it is undefined behaviour.' }] },
        { t: 'only', langs: ['c'], blocks: [{ t: 'md', md: 'A pointer to a local variable is only good while that variable lives. If the struct is used later, store the value.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'The compiler checks how long everything lives. The shared, changing variable of other languages must be asked for, with `Cell` or `RefCell`.' }] },
        { t: 'only', langs: ['python', 'js'], blocks: [{ t: 'md', md: 'It is not only loops. A click handler that uses a variable sees its value at the click, not from when the handler was made.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'A for-each loop has a new variable every round: `for (int k : ks) shows.add(() -> k);` is fine.' }] },
        { t: 'md', md: '**Sources.** The Go blog, "Fixing For Loops in Go 1.22"; the Python FAQ, "Why do lambdas defined in a loop with different values all return the same result?"; Meyers, *Effective Modern C++*, item 31; the Java Language Specification, §15.27.2; Nystrom, *Crafting Interpreters*, ch. 25.' },
      ],
    },
  ],
}

export const higher: Page = {
  id: 'higher',
  title: 'Filter, map, reduce',
  summary: 'Three patterns that most loops over a list are made of.',
  blocks: [
    { t: 'viz', algo: 'pl-fn-pipeline', caption: 'Keep some, change each, bring them together.' },
    { t: 'syntax', id: 'higher', title: 'Read it from top to bottom' },
    {
      t: 'lab',
      id: 'higher',
      title: 'In one go',
      ask: { q: 'The list is 1, 2, 3, 4. Even ones, squared, added up: what is printed?', options: ['6', '20', '30', '36'], answer: 1, miss: ['2 + 4 is 6, but they are squared first.', '', 'That is the sum of all four squares.', 'That is the sum squared. Here each number is squared first.'], why: '2 and 4 are kept. 4 + 16 = 20.' },
    },
    { t: 'breakit', id: 'higher', title: 'Down to one number', say: 'It should print 4.' },
    { t: 'arrange', id: 'pipe', title: 'Odd ones, times ten', goal: 'From 1, 2, 3, 4, keep the odd numbers and print each times ten: 10, then 30.' },
    {
      t: 'make',
      id: 'evens',
      title: 'Only the even ones',
      task: 'Read some numbers. Square the **even** ones and print their sum. One step is not there yet.',
      tests: [
        { input: '1 2 3 4\n', output: '20\n' },
        { input: '5 7\n', output: '0\n' },
        { input: '-4 3\n', output: '16\n' },
      ],
      hints: ['Squaring and adding are done. What about keeping only some?', 'A number is even when dividing by 2 leaves nothing.', 'Put the test x % 2 == 0 before the squaring.'],
      slips: [
        { id: 'all', out: ['30\n', '74\n', '25\n'], say: 'The odd numbers are in the sum too. Which step should have kept them out?' },
        { id: 'plain', out: ['6\n', '0\n', '-4\n'], say: 'The right numbers got through, but nobody squared them.' },
        { id: 'odd', out: ['10\n', '74\n', '9\n'], say: 'Those are the odd ones, squared and added. Turn the test round.' },
        { id: 'how-many', out: ['2\n', '0\n', '1\n'], say: 'That is how many even numbers there are. Their squares should be added up.' },
      ],
    },
    {
      t: 'bridge',
      id: 'higher',
      title: 'The three patterns elsewhere',
      rows: [
        { id: 'keep', name: 'Keep some' },
        { id: 'turn', name: 'Change each' },
        { id: 'fold', name: 'Bring together' },
      ],
    },
    { t: 'check', ids: ['cl-hof-out', 'cl-hof-order', 'cl-hof-lazy', 'cl-hof-reduce'] },
    {
      t: 'deeper',
      title: 'A chain or a loop?',
      blocks: [
        { t: 'md', md: 'A chain says **what** you want, step by step. A loop says **how**. Take the loop when you must stop early, or when one pass changes several things.' },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'Each step here builds a whole new array. For a few thousand items nobody notices.' }] },
        { t: 'only', langs: ['java', 'rust', 'python', 'cpp'], blocks: [{ t: 'md', md: 'The steps can be **lazy**: each item goes through all of them before the next one starts, and no list is built in between. In Python that is `(…)` instead of `[…]`.' }] },
        { t: 'only', langs: ['go', 'c'], blocks: [{ t: 'md', md: 'Your language has no such chain in its library for lists, and its programmers don\'t miss it. The names still help: "a filter, then a sum" tells a colleague everything.' }] },
        { t: 'md', md: 'At Google the same two words, map and reduce, once named a way to spread work over thousands of computers. It only works because each item can be handled on its own.' },
        { t: 'md', md: '**Sources.** Abelson & Sussman, *Structure and Interpretation of Computer Programs*, §2.2.3 "Sequences as Conventional Interfaces"; Bloch, *Effective Java*, 3rd ed., item 45; the Python "Functional Programming HOWTO"; Dean & Ghemawat, "MapReduce", OSDI 2004.' },
      ],
    },
  ],
}
