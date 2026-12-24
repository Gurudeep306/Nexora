import type { Page } from '@/learn/types'

/* Inside the JVM: the shared words. The Java is in in/java.ts. */

const bytecode: Page = {
  id: 'bytecode',
  title: 'What javac makes',
  summary: 'Bytecode, and a stack.',
  blocks: [
    { t: 'viz', algo: 'pl-java-jv-bytecode', caption: 'How high does the stack get? Would other numbers change that?' },
    { t: 'syntax', id: 'tools', title: 'Look inside' },
    {
      t: 'lab',
      id: 'magic',
      title: 'How a class file begins',
      ask: {
        q: 'This program opens its own class file. What are the first four bytes, in hex?',
        options: ['00000000', 'CAFEBABE', '6A617661'],
        miss: ['Then the JVM could not tell what kind of file it is.', '', 'That would be the letters j, a, v, a.'],
        answer: 1,
        why: 'Every class file begins like this, so the JVM knows what it has. The authors liked cafés.',
      },
    },
    { t: 'breakit', id: 'init-order', title: 'Room for five', say: 'It should print 5.' },
    { t: 'arrange', id: 'by-hand', title: '10 − 2 · 3 on a stack', goal: 'Do what the bytecode does. Print 4.' },
    {
      t: 'make',
      id: 'machine',
      title: 'Build a tiny JVM',
      task: 'Run bytecode! **push n** puts n on the stack. **add**, **sub** and **mul** take two off and put the result back. **print** takes one off and prints it.',
      tests: [
        { input: 'push 10 push 2 push 3 mul sub print\n', output: '4\n' },
        { input: 'push 5 print push 2 push 9 sub print\n', output: '5\n-7\n' },
        { input: 'push 4 push 5 add push 2 mul print\n', output: '18\n' },
      ],
      hints: ['Read a word, and look at it in a switch. Only push reads a number after it.', 'What you take off first is the **right** one.', '`case "sub" -> { int r = s.pop(); s.push(s.pop() - r); }`'],
      slips: [
        { id: 'sub-turned', out: ['-4\n', '5\n7\n', '18\n'], say: 'sub is the wrong way round. The first one off the stack is the right side.' },
        { id: 'mul-adds', out: ['5\n', '5\n-7\n', '11\n'], say: '2 and 3 make 5 here. Look at what mul does.' },
      ],
    },
    { t: 'check', ids: ['jv-by-where', 'jv-by-order', 'jv-by-need'] },
  ],
}

const jit: Page = {
  id: 'jit',
  title: 'Fast after a while',
  summary: 'The JIT compiler.',
  blocks: [
    { t: 'viz', algo: 'pl-java-jv-hot', caption: 'Call log three times as well. What happens on its fourth call?' },
    { t: 'syntax', id: 'measure', title: 'Measure it the right way' },
    {
      t: 'lab',
      id: 'folded',
      title: 'What javac works out itself',
      ask: {
        q: '`"ja" + "va" == "java"` is true, though == compares arrows. Why?',
        options: ['== is special for texts', 'javac joined it already', 'The JIT compiler joined it'],
        miss: ['It is not: see the second line of the output.', '', 'This is decided before the program starts.'],
        answer: 1,
        why: 'Both parts are fixed, so the class file simply says "java". javac does little more than this. The rest is up to the JIT.',
      },
    },
    { t: 'breakit', id: 'year', title: 'One year in milliseconds', say: 'It should print 31536000000.' },
    { t: 'arrange', id: 'count-hot', title: 'Which one is hot?', goal: 'Count the calls. Say once when a method reaches 3. Print: compile tax.' },
    {
      t: 'make',
      id: 'warm-up',
      title: 'What does it cost?',
      task: 'Each call costs **10** while a method is read line by line, and **1** once it is compiled. It is compiled after its first **k** calls. Read k, then the calls. Print the total cost.',
      tests: [
        { input: '3 tax tax tax tax tax\n', output: '32\n' },
        { input: '2 tax log tax log tax\n', output: '41\n' },
        { input: '5 a b c\n', output: '30\n' },
      ],
      hints: ['Each method has its own count: a map from name to number.', '`int n = calls.merge(name, 1, Integer::sum);` counts this call and gives you its number.', 'The first k calls cost 10: `total += n <= k ? 10 : 1;`'],
      slips: [
        { id: 'all-together', out: ['32\n', '23\n', '30\n'], say: 'tax and log are counted as one. Each method has to get hot by itself.' },
        { id: 'one-early', out: ['23\n', '23\n', '30\n'], say: 'The k-th call is still slow. Only the one after it is fast.' },
      ],
    },
    { t: 'check', ids: ['jv-ji-slow', 'jv-ji-bench', 'jv-ji-who'] },
    {
      t: 'deeper',
      title: 'Why a JIT can beat a compiler',
      blocks: [
        {
          t: 'md',
          md: `HotSpot, the usual JVM, has two JIT compilers. **C1** is quick and does a fair job. **C2** takes its time, and only for the hottest methods.

Because it watches the program run, it knows things a C++ compiler can only guess: which branch is taken, which class really arrives at a call. It bets on that, and puts the method's code straight into the caller. If the bet goes wrong, it throws the machine code away and starts again.

To measure small pieces of code, use *JMH*. It warms up first, and stops the JIT from removing work whose result nobody uses.

Read more: Evans, Clark and Flanagan, *Java in a Nutshell*. Oaks, *Java Performance*, on working with the JIT compiler.`,
        },
      ],
    },
  ],
}

const garbage: Page = {
  id: 'garbage',
  title: 'The garbage collector',
  summary: 'Mark what is alive.',
  blocks: [
    { t: 'viz', algo: 'pl-java-jv-mark', caption: 'Add C>D. What does that save?' },
    { t: 'syntax', id: 'roots', title: 'What keeps an object alive' },
    {
      t: 'lab',
      id: 'still-there',
      title: 'Set to null',
      ask: {
        q: '`int[] a = {7}; int[] b = a; a = null;` Is the array gone?',
        options: ['Yes, a was null', 'No, b still leads there', 'Only the 7 is gone'],
        miss: ['null only clears one arrow.', '', 'Nobody touches what is inside.'],
        answer: 1,
        why: 'Setting null frees nothing. An object goes when the last way to it is gone, and then some time later.',
      },
    },
    { t: 'breakit', id: 'leak', title: 'Remember the last two', say: 'It should print [c, d].' },
    {
      t: 'make',
      id: 'collector',
      title: 'Write the collector',
      task: 'Objects are 1 to n, and main points to object **1**. Read n, then pairs `a b`: a points to b. Print the garbage, in order, as a list.',
      tests: [
        { input: '5 1 2 2 3 4 5 5 4\n', output: '[4, 5]\n' },
        { input: '4 3 4 1 3\n', output: '[2]\n' },
        { input: '3\n', output: '[2, 3]\n' },
        { input: '3 1 2 2 1\n', output: '[3]\n' },
      ],
      hints: ['Keep a list of places to go on from. It starts with 1.', 'Take one off. If it is not marked, mark it, and add all it points to.', '`while (!todo.isEmpty()) { int x = todo.pop(); if (alive.add(x)) for (int y : to.get(x)) todo.push(y); }`'],
      slips: [
        { id: 'one-step', out: ['[3, 4, 5]\n', '[2, 4]\n', '[2, 3]\n', '[3]\n'], say: 'You only go one step from object 1. What it points to may point further.' },
        { id: 'counts-arrows', out: ['[]\n', '[2]\n', '[2, 3]\n', '[3]\n'], say: '4 and 5 point to each other, but nobody can get there. Start from 1 and follow the arrows.' },
        { id: 'round', out: ['[4, 5]\n', '[2]\n', '[2, 3]\n', null], say: 'It never ends when 1 and 2 point to each other. Go on only from an object that was not marked before.' },
      ],
    },
    { t: 'check', ids: ['jv-ga-cycle', 'jv-ga-leak', 'jv-ga-when'] },
  ],
}

const generations: Page = {
  id: 'generations',
  title: 'Young and old objects',
  summary: 'Why new is cheap.',
  blocks: [
    { t: 'viz', algo: 'pl-java-jv-ages', caption: 'Make all of them small letters. What must be moved then?' },
    { t: 'syntax', id: 'options', title: 'Set it up from outside' },
    {
      t: 'lab',
      id: 'four-gb',
      title: 'A million arrays',
      ask: {
        q: 'The loop makes a million arrays of 1000 ints: 4 GB in all. What happens?',
        options: ['OutOfMemoryError', 'It runs to the end', 'You must call System.gc()'],
        miss: ['Only one array is in use at any time.', '', 'The collector runs by itself when it needs room.'],
        answer: 1,
        why: 'Each array is garbage right after its round. The young part is cleared again and again.',
      },
    },
    { t: 'breakit', id: 'reuse', title: 'Saving on new', say: 'Someone wanted to spare the collector. It should print 0 1 2.' },
    {
      t: 'make',
      id: 'young-old',
      title: 'Clear the young part',
      task: 'The young part has **k** places. If a new object finds it full, it is cleared first: capitals move to old, the rest is gone. Read k, then the objects. Print how often it was cleared, and what is in old.',
      tests: [
        { input: '3 a B c d e F g\n', output: '2 [B, F]\n' },
        { input: '2 a b\n', output: '0 []\n' },
        { input: '1 A b C d\n', output: '3 [A, C]\n' },
      ],
      hints: ['Keep two lists, `young` and `old`.', 'Before you add an object: is `young.size() == k`?', 'If so, count one, move those with `Character.isUpperCase(o.charAt(0))` to old, then `young.clear()`.'],
      slips: [
        { id: 'too-early', out: ['2 [B, F]\n', '1 []\n', '4 [A, C]\n'], say: 'It clears as soon as the last place is taken. Wait until somebody finds no place.' },
        { id: 'moves-all', out: ['2 [a, B, c, d, e, F]\n', '0 []\n', '3 [A, b, C]\n'], say: 'Everything moves to old. The small letters are dead: leave them behind.' },
      ],
    },
    { t: 'check', ids: ['jv-ge-cost', 'jv-ge-where', 'jv-ge-heap'] },
    {
      t: 'deeper',
      title: 'Which collector?',
      blocks: [
        {
          t: 'md',
          md: `Java has several. **G1** is the usual one: it cuts the heap into regions, and clears those with the most garbage first. **ZGC** works while your program runs, and stops it for less than a millisecond, even with a huge heap. **Parallel** stops for longer, but gets most work done in all.

Start with G1. Change only if you have measured a problem.

Don't write \`finalize()\`: it may run late, or never. Files and connections are closed with try-with-resources, which comes in the next chapter.

Read more: Oaks, *Java Performance*, on garbage collection. Oracle's [HotSpot tuning guide](https://docs.oracle.com/en/java/javase/21/gctuning/).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [bytecode, jit, garbage, generations]
