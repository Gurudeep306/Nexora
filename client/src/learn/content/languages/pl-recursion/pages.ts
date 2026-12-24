import type { Page } from '@/learn/types'

/*
 * Recursion: the words every language shares. The code is in in/<language>.ts.
 */

/** What each language says when a recursion never ends. */
const TOO_DEEP = { java: 'StackOverflowError', python: 'RecursionError', js: 'call stack', go: 'stack overflow' }

export const basics: Page = {
  id: 'basics',
  title: 'A function that calls itself',
  summary: 'Ask yourself a smaller question, and wait for the answer.',
  blocks: [
    { t: 'viz', algo: 'pl-rec-fact', caption: 'fact(3) is 3 × 2 × 1. Watch who waits for whom.' },
    { t: 'syntax', id: 'basics', title: 'Two parts, always' },
    {
      t: 'lab',
      id: 'basics',
      title: 'Up to four',
      ask: { q: 'Each call adds its n to a smaller call. What is printed?', options: ['4', '10', '24', '0'], answer: 1, miss: ['That is only the first n. The smaller calls add theirs.', '', 'That would be with ×, and here it is +.', '0 is only what the last call gives.'], why: '4 + 3 + 2 + 1 + 0 = 10. The call with 0 is the one that stops it.' },
    },
    { t: 'breakit', id: 'basics', title: 'Four factorial', say: '4 times 3 times 2 times 1. It should print 24.' },
    {
      t: 'make',
      id: 'power',
      title: 'Powers',
      task: 'Finish `power`: b multiplied by itself e times. Let it call itself, with no loop.',
      tests: [
        { input: '2 10\n', output: '1024\n' },
        { input: '-3 3\n', output: '-27\n' },
        { input: '5 0\n', output: '1\n' },
      ],
      hints: ['How does 2 to the 10th follow from 2 to the 9th?', 'It is one more 2 to multiply with.', 'Hand back b * power(b, e - 1).'],
      slips: [
        { id: 'one-b', out: ['2\n', '-3\n', '1\n'], say: 'That is b itself, used once. Who multiplies the other times?' },
        { id: 'adds', out: ['21\n', '-8\n', '1\n'], say: 'You add b each time. A power multiplies.' },
        { id: 'times', out: ['20\n', '-9\n', '1\n'], say: '2 times 10 is 20. A power uses b as a factor again and again.' },
        { id: 'zero', langs: ['c', 'cpp', 'java', 'python', 'go', 'rust'], out: ['0\n', '0\n', '0\n'], say: 'Every answer is 0. The last call hands back 0, and anything times 0 is 0.' },
        { id: 'never-smaller', langs: ['java', 'python', 'js', 'go'], out: [{ stops: TOO_DEEP }, { stops: TOO_DEEP }, '1\n'], say: 'The stack is full: every call asks for the same power again. What has to get smaller?' },
      ],
    },
    {
      t: 'bridge',
      id: 'basics',
      title: 'Recursion elsewhere',
      rows: [
        { id: 'stop', name: 'The base case' },
        { id: 'call', name: 'The smaller call' },
        { id: 'types', name: 'What goes in and out' },
      ],
    },
    {
      t: 'deeper',
      title: 'Why it cannot go on for ever',
      blocks: [
        { t: 'md', md: 'Two things must hold. Some input is answered **without** a further call: the base case. And every call gets **nearer** to it. For `fact`, n shrinks by 1 and stops at 1. If either is missing, the calls pile up until the stack is full.' },
        { t: 'md', md: 'It is the same argument as a proof by induction. The answer for 1 is right. If the answer for n − 1 is right, then n times that is right too. So it is right for every n.' },
        { t: 'only', langs: ['c', 'cpp', 'java', 'rust', 'go'], blocks: [{ t: 'md', md: 'Factorials grow fast. 13! no longer fits into 32 bits, and 21! not into 64.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'Factorials grow fast. From 19! on, a plain number may no longer be exact. `BigInt` stays exact.' }] },
        { t: 'md', md: '**Sources.** Kernighan & Ritchie, *The C Programming Language*, §4.10; Abelson & Sussman, *Structure and Interpretation of Computer Programs*, §1.2.1; Downey, *Think Python*, 2nd ed., §5.8.' },
      ],
    },
    { t: 'check', ids: ['rc-bas-parts', 'rc-bas-out', 'rc-bas-frames', 'rc-bas-neg'] },
  ],
}

export const thinking: Page = {
  id: 'thinking',
  title: 'Trust the smaller call',
  summary: 'Do one small step yourself and leave the rest.',
  blocks: [
    { t: 'viz', algo: 'pl-rec-sum', caption: 'A list is its first number and the rest. The rest is a list again.' },
    { t: 'syntax', id: 'thinking', title: 'One step, and the rest' },
    {
      t: 'lab',
      id: 'thinking',
      title: 'Digits of 508',
      ask: { q: 'n % 10 is the last digit, n / 10 is everything before it. What is printed?', options: ['508', '8', '5', '13'], answer: 3, miss: ['The digits are added, not put together again.', 'That is only the last digit.', 'That is what the smaller call gives. The 8 is missing.', ''], why: '8 + the digit sum of 50. That is 8 + 0 + 5 = 13.' },
    },
    { t: 'breakit', id: 'thinking', title: 'The same sum, again', say: 'The digits of 508 add up to 13.' },
    { t: 'arrange', id: 'gcd', title: 'Euclid in three lines', goal: 'The largest number that divides 12 and 18. Put the lines in order so the program prints 6.' },
    {
      t: 'make',
      id: 'digits',
      title: 'How many digits?',
      task: 'Print how many digits a number has. The program below says 1 for all of them.',
      tests: [
        { input: '90210\n', output: '5\n' },
        { input: '7\n', output: '1\n' },
        { input: '1000\n', output: '4\n' },
      ],
      hints: ['n / 10 has one digit fewer than n.', 'Who counts the digit that was cut off?', 'Hand back 1 plus what the smaller call says.'],
      slips: [
        { id: 'ones', out: ['1\n', '1\n', '1\n'], say: 'Only the last call counts its digit. The others pass the 1 on.' },
        { id: 'digit-values', out: ['4\n', '1\n', '1\n'], say: 'That adds up what the digits are worth. Each digit should count as 1.' },
        { id: 'one-short', out: ['4\n', '0\n', '3\n'], say: 'Always one short: 7 has no digits at all. What should the last call hand back?' },
      ],
    },
    {
      t: 'bridge',
      id: 'thinking',
      title: 'The rest of a list elsewhere',
      rows: [
        { id: 'empty', name: 'Is it empty?' },
        { id: 'rest', name: 'All but the first' },
      ],
    },
    {
      t: 'deeper',
      title: 'How to write one yourself',
      blocks: [
        { t: 'md', md: '1. What is the smallest input, and its answer?\n2. **Assume** the function already works for anything smaller.\n3. How do you get your answer from that one? Write only this step.\n\nDon\'t follow all the calls in your head. Check the smallest case and one step.' },
        { t: 'only', langs: ['python', 'js'], blocks: [{ t: 'md', md: 'The slice copies the whole rest for each call, so a list of 1,000 numbers copies about 500,000. For long lists pass a position instead, or use a loop.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'With a plain array you pass a position: `total(xs, i + 1)`. The array stays one, and `i` says where the rest begins.' }] },
        { t: 'only', langs: ['cpp'], blocks: [{ t: 'md', md: '`std::span` (C++20) is a view of numbers that live elsewhere: a pointer and a length. Taking `std::vector<int>` by value would copy the rest for every call.' }] },
        { t: 'md', md: 'Euclid\'s way works because every number that divides both a and b also divides a % b.' },
        { t: 'md', md: '**Sources.** Downey, *Think Python*, 2nd ed., §6.6 "Leap of faith"; Felleisen and others, *How to Design Programs*, part II; Cormen and others, *Introduction to Algorithms*, ch. 31.2.' },
      ],
    },
    { t: 'check', ids: ['rc-thk-faith', 'rc-thk-digits', 'rc-thk-fill', 'rc-thk-half'] },
  ],
}

export const order: Page = {
  id: 'order',
  title: 'Before and after the call',
  summary: 'The same line, above or below the call, runs in a different order.',
  blocks: [
    { t: 'viz', algo: 'pl-rec-order', caption: 'One line above the call and one below. When does each get its turn?' },
    { t: 'syntax', id: 'order', title: 'Down, turn, up' },
    {
      t: 'lab',
      id: 'order',
      title: 'Print after the call',
      ask: { q: 'show(3) prints only after its call. In which order do the numbers come?', options: ['3, 2, 1', '3, 3, 3', '1, 2, 3', 'only 3'], answer: 2, miss: ['That would be a print before the call.', 'Every call has an n of its own.', '', 'Each call prints, not only the first.'], why: 'Every call waits for the smaller one. The smallest finishes first.' },
    },
    { t: 'breakit', id: 'order', title: 'Countdown', say: 'It should print 3, 2, 1.' },
    { t: 'arrange', id: 'binary', title: 'Six in binary', goal: 'n % 2 is the last binary digit of n. Put the lines in order so the program prints 110.' },
    {
      t: 'make',
      id: 'there',
      title: 'There and back',
      task: 'Print n down to 1 and up to n again, one number a line. The way back is missing.',
      tests: [
        { input: '3\n', output: '3\n2\n1\n2\n3\n' },
        { input: '1\n', output: '1\n' },
        { input: '5\n', output: '5\n4\n3\n2\n1\n2\n3\n4\n5\n' },
      ],
      hints: ['Every call but the last still knows its n when the smaller one is over.', 'What runs after the call runs on the way up.', 'Print n once more, below the call.'],
      slips: [
        { id: 'way-down', out: ['3\n2\n1\n', '1\n', '5\n4\n3\n2\n1\n'], say: 'The way down is there. What could each call do when the smaller one is over?' },
        { id: 'ones-twice', out: ['3\n2\n1\n1\n2\n3\n', '1\n1\n', '5\n4\n3\n2\n1\n1\n2\n3\n4\n5\n'], say: 'The 1 is the turning point. It should stand there once.' },
        { id: 'side-by-side', out: ['3\n3\n2\n2\n1\n', '1\n', '5\n5\n4\n4\n3\n3\n2\n2\n1\n'], say: 'Each number stands twice, side by side. A line above the call still belongs to the way down.' },
        { id: 'one-behind', out: ['3\n2\n1\n1\n2\n', '1\n', '5\n4\n3\n2\n1\n1\n2\n3\n4\n'], say: 'The way back is one number behind. What is n in the call that goes on?' },
      ],
    },
    {
      t: 'bridge',
      id: 'order',
      title: 'The two small words elsewhere',
      rows: [
        { id: 'early', name: 'Leave without a value' },
        { id: 'line', name: 'Print, stay on the line' },
      ],
    },
    {
      t: 'deeper',
      title: 'Tail calls',
      blocks: [
        { t: 'md', md: 'When the call is the very last thing a function does, nothing is left to do on the way up. Its frame could be used again, and the recursion becomes a loop. That is a **tail call**. `return n * fact(n - 1)` is not one: the multiplication comes after.' },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'gcc and clang do this at `-O2`. The language does not promise it, so don\'t build on it.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'A release build often does this. Rust does not promise it, so don\'t build on it.' }] },
        { t: 'only', langs: ['java', 'python', 'go'], blocks: [{ t: 'md', md: 'Your language does not do this. Every call gets a frame, so a deep tail call fills the stack like any other.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'The JavaScript standard asks for it in strict code. Safari does it; Node and Chrome do not.' }] },
        { t: 'md', md: '**Sources.** Abelson & Sussman, *Structure and Interpretation of Computer Programs*, §1.2.1; Kernighan & Ritchie, *The C Programming Language*, §4.10 (`printd`); the ECMAScript specification, §15.10 "Tail Position Calls".' },
      ],
    },
    { t: 'check', ids: ['rc-ord-out', 'rc-ord-why', 'rc-ord-bin', 'rc-ord-tail'] },
  ],
}

export const tree: Page = {
  id: 'tree',
  title: 'Two calls make a tree',
  summary: 'Two calls at every step soon repeat old work.',
  blocks: [
    { t: 'viz', algo: 'pl-rec-fib', caption: 'Each Fibonacci number is the sum of the two before it: 0, 1, 1, 2, 3, 5.' },
    { t: 'syntax', id: 'tree', title: 'Two questions in one line' },
    {
      t: 'lab',
      id: 'tree',
      title: 'Counting the calls',
      ask: { q: 'calls(n) counts how many calls fib(n) makes, itself included. How many for 5?', options: ['5', '9', '15', '32'], answer: 2, miss: ['Each call makes two more, so there are far more than 5.', 'That is fib(4) alone.', '', 'That is 2 × 2 × 2 × 2 × 2. The branches are not all equally long.'], why: '1 for itself, 9 for fib(4) and 5 for fib(3). It grows by about 1.6 times with each step.' },
    },
    { t: 'breakit', id: 'tree', title: 'A function with a memory', say: 'It should print 6765, worked out in 39 calls.' },
    {
      t: 'make',
      id: 'climb',
      title: 'Climbing stairs',
      task: 'You climb n stairs, one or two at a time. In how many ways? The program only ever takes one.',
      tests: [
        { input: '4\n', output: '5\n' },
        { input: '1\n', output: '1\n' },
        { input: '10\n', output: '89\n' },
      ],
      hints: ['The first move is either one stair or two.', 'After one stair, n - 1 are left. After two, n - 2.', 'Add the ways of both: climb(n - 1) + climb(n - 2).'],
      slips: [
        { id: 'one-way', out: ['1\n', '1\n', '1\n'], say: 'One stair at a time gives one way only. The first move may be two stairs.' },
        { id: 'none-left', out: ['3\n', '1\n', '55\n'], say: 'With 0 stairs left you have arrived: that is one way, not none.' },
        { id: 'plus-one', out: ['4\n', '1\n', '10\n'], say: 'One more way for each stair. But after a first move of two, there may be many ways to go on.' },
      ],
    },
    {
      t: 'bridge',
      id: 'tree',
      title: 'Remembering answers elsewhere',
      rows: [
        { id: 'keep', name: 'Where answers are kept' },
        { id: 'seen', name: 'Known already?' },
      ],
    },
    {
      t: 'deeper',
      title: 'From a tree to a line',
      blocks: [
        { t: 'md', md: 'Looking answers up before working them out is called **memoisation**. fib(50) then needs 99 calls. Without it, it needs over 40 billion.' },
        { t: 'md', md: 'Two calls are not bad in themselves. Merge sort and walks through a tree also ask twice, but about **different** halves. Only repeated questions are waste.' },
        { t: 'md', md: 'For Fibonacci a loop that keeps the last two numbers is simpler still.' },
        { t: 'md', md: '**Sources.** Abelson & Sussman, *Structure and Interpretation of Computer Programs*, §1.2.2; Cormen and others, *Introduction to Algorithms*, 4th ed., ch. 14; the Python documentation, `functools.cache`.' },
      ],
    },
    { t: 'check', ids: ['rc-tree-calls', 'rc-tree-shape', 'rc-tree-memo', 'rc-tree-fib'] },
  ],
}

export const limits: Page = {
  id: 'limits',
  title: 'When the stack is full',
  summary: 'Every waiting call takes room. A loop needs one frame.',
  blocks: [
    { t: 'viz', algo: 'pl-rec-depth', caption: 'The numbers up to n, added twice: with calls, then with a loop.' },
    { t: 'syntax', id: 'limits', title: 'The same work as a loop' },
    {
      t: 'lab',
      id: 'limits',
      title: 'Halving a million',
      ask: { q: 'halvings counts how often you can halve until 1 is left. What is printed for a million?', options: ['19', '1000', '500000', '999999'], answer: 0, miss: ['', 'Each step halves. It does not take 1,000 away.', 'That is only the first half.', 'That would be one step for each number. Halving is far quicker.'], why: 'Halving gets there fast. Twenty frames for a million: that is never too deep.' },
    },
    { t: 'breakit', id: 'limits', title: 'Pairs in seven', say: 'Seven socks make three pairs. It should print 3.' },
    {
      t: 'make',
      id: 'loop',
      title: 'A million without a pile',
      task: 'The comment says what the function works out. Write it as a loop, so that a million is no problem.',
      tests: [
        { input: '10\n', output: '55\n' },
        { input: '1\n', output: '1\n' },
        { input: '1000000\n', output: '500000500000\n' },
      ],
      hints: ['The total starts where the base case would answer.', 'Every number from 1 to n is added once.', 'Loop from 1 to n, n included, and add each number to total.'],
      slips: [
        { id: 'only-n', out: ['10\n', '1\n', '1000000\n'], say: 'That is n alone. The numbers before it are not added yet.' },
        { id: 'before-n', out: ['45\n', '0\n', '499999500000\n'], say: 'The last number was left out. Does the loop reach n itself?' },
        { id: 'n-each-time', out: ['100\n', '1\n', '1000000000000\n'], say: '10 was added ten times. Which number belongs to this round?' },
        { id: 'first-round', out: ['1\n', '1\n', '1\n'], say: 'Only the first round ran. Where does the function hand its total back?' },
      ],
    },
    {
      t: 'bridge',
      id: 'limits',
      title: 'Too deep elsewhere',
      rows: [
        { id: 'full', name: 'What you get to see' },
        { id: 'loop', name: 'The loop' },
      ],
    },
    {
      t: 'deeper',
      title: 'Recursion or a loop?',
      blocks: [
        { t: 'md', md: '- **Recursion** when the thing itself branches or halves: folders in folders, trees, merge sort. The depth stays small.\n- **A loop** when you walk along a line, step by step. There the depth would be the length.' },
        { t: 'only', langs: ['python'], blocks: [{ t: 'md', md: '`sys.setrecursionlimit(10**6)` only takes the guard away. The memory behind it can still run out, and then Python itself crashes.' }] },
        { t: 'only', langs: ['java'], blocks: [{ t: 'md', md: 'The stack of a thread is about 1 MB. `java -Xss16m Main` gives it more.' }] },
        { t: 'only', langs: ['go'], blocks: [{ t: 'md', md: 'A goroutine starts with a few kilobytes of stack and gets more as it goes, up to 1 GB on 64-bit systems.' }] },
        { t: 'only', langs: ['c', 'cpp'], blocks: [{ t: 'md', md: 'Big arrays inside a function count too: `int xs[1000000]` takes 4 MB of the 8 in one frame.' }] },
        { t: 'only', langs: ['rust'], blocks: [{ t: 'md', md: 'Threads you start yourself get 2 MB unless you ask for more with `thread::Builder::stack_size`.' }] },
        { t: 'only', langs: ['js'], blocks: [{ t: 'md', md: 'The limit depends on the engine and on how large the frames are. `node --stack-size` raises it, at your own risk.' }] },
        { t: 'md', md: '**Sources.** The Python documentation, `sys.setrecursionlimit`; the Go documentation, `runtime/debug.SetMaxStack`; the Java documentation, `StackOverflowError`; Kernighan & Ritchie, *The C Programming Language*, §4.10; Abelson & Sussman, *Structure and Interpretation of Computer Programs*, §1.2.' },
      ],
    },
    { t: 'check', ids: ['rc-lim-python', 'rc-lim-why', 'rc-lim-match', 'rc-lim-choose'] },
  ],
}
