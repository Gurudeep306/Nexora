import type { Page } from '@/learn/types'

/* Inside the JVM: the shared words. The Java is in in/java.ts. */

const bytecode: Page = {
  id: 'bytecode',
  title: 'What javac makes',
  summary: 'Bytecode, and a stack.',
  blocks: [
    {
      t: 'start',
      title: 'Written once, played anywhere',
      scene: 'A song is written down as notes, once. Any piano in the world can play it. Nobody writes new notes for each piano.',
      before: 'A program was compiled for one kind of machine.',
      trouble: 'For Windows, for a Mac and for a phone, it had to be built and tested again each time.',
      idea: 'Compile for a machine that **every computer can imitate**. That machine is the JVM, and its language is bytecode.',
      like: [
        ['page', 'The sheet of notes', '`Main.class`, the bytecode'],
        ['pencil', 'Whoever wrote it down', '`javac`'],
        ['keyboard', 'The piano', 'the JVM on your computer'],
      ],
      terms: [
        ['Bytecode', 'Small, simple commands for the JVM, one byte each, plus their data.'],
        ['JVM', 'The Java Virtual Machine: a program that plays a computer.'],
        ['Stack', 'A small pile of values. Commands take from the top, and put back.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['Why can any piano play the song?', 'Because the notes don’t speak of one piano. They speak of tones, and each piano knows how to make them.'],
        ['What is the trouble with processors?', 'Each kind has its own language. What one understands is nonsense to another.'],
        ['Can I write for all of them at once?', 'Not directly. But I can invent a simple machine, and write for that one only.'],
        ['Who plays that machine, then?', 'A program on each computer. It has to be written once for each kind of computer, and then every song works.'],
        ['What are the notes in Java?', 'Small commands for the invented machine. The machine is the **JVM**, and the notes are **bytecode**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-jv-bytecode', caption: 'How high does the stack get? Would other numbers change that?' },
    { t: 'syntax', id: 'tools', title: 'Look inside' },
    {
      t: 'recipe',
      title: 'How to read bytecode',
      steps: [
        ['Compile: `javac Main.java`.', 'You get a class file.'],
        ['Look inside: `javap -c Main`.', 'It lists the commands, method by method.'],
        ['Keep a pile of values in mind.', 'load puts one on, a calculation takes two off and puts one back.'],
        ['Read line by line.', 'Each command does one very small thing.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Two other numbers',
      goal: 'Work out the same sum with 6 and 7, on the pile.',
      algo: 'pl-java-jv-bytecode',
      input: { a: '6', b: '7' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'On the pile',
          ask: 'The commands are: push 2, push 5, push 3, sub, mul. What is left on the pile?',
          work: ['2, 5, 3 lie there, with 3 on top.', 'sub takes 3 and 5, and puts back 5 − 3: 2.', 'mul takes 2 and 2, and puts back 4.'],
          answer: '4: that was 2 × (5 − 3). The pile needs no brackets.',
        },
        {
          title: 'Which file do you send?',
          ask: 'A friend with a Mac wants your program. You use Windows. Which file is enough?',
          work: ['`Main.java` would first have to be compiled.', '`Main.class` holds bytecode, and that is the same everywhere.', 'The friend needs a JVM for the Mac.'],
          answer: '`Main.class`, or a `.jar` with several of them.',
        },
        {
          title: 'Nothing times something',
          ask: 'In the animation, set a to 0. Are there fewer commands?',
          algo: 'pl-java-jv-bytecode',
          input: { a: '0', b: '4' },
          answer: 'No. The commands were written before anyone knew the numbers.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['One file for all systems', 'The same `.jar` runs on Windows, Mac and Linux.'],
        ['Other languages too', 'Kotlin and Scala also compile to bytecode, and can use Java’s classes.'],
      ],
      avoid: [
        'You don’t write it by hand. Reading it helps when you want to know what the compiler made of your line.',
      ],
    },
    { t: 'breakit', id: 'init-order', title: 'Room for five', say: 'It should print 5.' },
    {
      t: 'recap',
      mistakes: [
        ['You type `java Main.class`.', 'An error: it looks for something else.', 'The name only: `java Main`.'],
        ['You run a new class file on an old Java.', 'An UnsupportedClassVersionError.', 'Compile with `--release 17`, or install the newer Java.'],
      ],
      points: [
        'javac writes bytecode, the JVM runs it.',
        'It calculates on a small pile.',
        'The class file starts with CAFEBABE.',
      ],
    },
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
    {
      t: 'start',
      title: 'By heart after a while',
      scene: 'The first time, a cook reads every line of the recipe. After the twentieth time, nobody needs the book, and it goes much faster.',
      before: 'The first Java machines read each command anew, every time.',
      trouble: 'A loop that ran a million times was read a million times.',
      idea: 'The JVM **watches what runs often**, and turns just that into the language of your processor.',
      like: [
        ['book', 'Reading the recipe', 'interpreting bytecode'],
        ['repeat', 'Cooked again and again', 'a hot method'],
        ['rocket', 'By heart', 'machine code'],
      ],
      terms: [
        ['Interpret', 'To read a command, do it, and read the next.'],
        ['Machine code', 'What the processor itself understands.'],
        ['JIT', 'Just in time: compiled while the program runs.'],
        ['Hot', 'Run so often that compiling pays off.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-jv-story-cook', caption: 'Cook it 3 times, then 6 times. When was the learning worth it?' },
    {
      t: 'reason',
      steps: [
        ['Why not learn every recipe by heart first?', 'Because it takes time, and most recipes are cooked once. The guests would wait for nothing.'],
        ['Why not read from the book for ever?', 'Because one dish is ordered a hundred times a day. Reading it each time is a waste.'],
        ['Which ones are worth learning?', 'Those that come again and again. I only know them after I have watched for a while.'],
        ['So what is the best plan?', 'Start at once, with the book. Count. What comes often, learn while you go on cooking.'],
        ['Who does this in Java?', 'The JVM. It turns what is often called into machine code, while the program runs: the **JIT compiler**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-jv-hot', caption: 'Call log three times as well. What happens on its fourth call?' },
    { t: 'syntax', id: 'measure', title: 'Measure it the right way' },
    {
      t: 'recipe',
      title: 'How to measure fairly',
      steps: [
        ['Let the work run many times first.', 'Otherwise you measure the learning, not the work.'],
        ['Take the time before and after: `System.nanoTime()`.', 'It is made for differences.'],
        ['Use the result, for example print it.', 'The JIT may leave out work that nobody needs.'],
        ['Measure several times, or use the tool JMH.', 'One single number says little.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another program runs',
      goal: 'log is called more often this time. Which one gets hot?',
      algo: 'pl-java-jv-hot',
      input: { s: 'log tax log log log' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A clock that lies',
          ask: 'You time a method once: 900 microseconds. After many calls, it takes 20. Which number is right?',
          work: ['The first call was read command by command.', 'Later, it runs as machine code.', 'Both are true, for different moments.'],
          answer: 'For a server that runs for days, the second. For a program that ends at once, the first.',
        },
        {
          title: 'Two ways to sort',
          ask: 'Way A is timed first, then way B, in one program. B is twice as fast. Do you believe it?',
          work: ['While A ran, the JVM was still learning.', 'B came later, when much was known by heart.', 'Swap them, and perhaps A wins.'],
          answer: 'Not yet. Warm both up first, or measure with JMH.',
        },
        {
          title: 'The first quick one',
          ask: 'In the animation, take `log log log log tax`. Which call is the first quick one?',
          algo: 'pl-java-jv-hot',
          input: { s: 'log log log log tax' },
          answer: 'The fourth `log`. The third one made it hot. `tax` is slow again: it has to earn it too.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Servers', 'They run for days, so the first slow seconds don’t matter.'],
        ['Clean code', 'Small methods cost nothing: the JIT puts them into their callers.'],
      ],
      avoid: [
        'Programs that end at once. They are over before anything gets hot.',
      ],
    },
    { t: 'breakit', id: 'year', title: 'One year in milliseconds', say: 'It should print 31536000000.' },
    {
      t: 'recap',
      mistakes: [
        ['You time a method once, and call it slow.', 'You timed the reading of the recipe.', 'Warm it up first.'],
        ['You make code ugly to help the compiler.', 'It is often no faster, and always harder to read.', 'Measure first, then change one thing.'],
      ],
      points: [
        'Read first, compiled when hot.',
        'The first runs are slow, the later ones fast.',
        'Never judge by the first second.',
      ],
    },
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
    {
      t: 'start',
      title: 'Who can still reach it?',
      scene: 'You clear out a room. From the door you follow every string that is tied to something. What hangs on no string can go.',
      before: 'In C, you give each piece of memory back yourself, by hand.',
      trouble: 'Too early, and someone still uses it. Forgotten, and the memory fills up.',
      idea: 'Don’t look for rubbish. **Mark all that can still be reached**, and clear away the rest.',
      like: [
        ['door', 'The door', 'the roots: variables of open calls, static fields'],
        ['link', 'The strings', 'references'],
        ['bin', 'What hangs on none', 'garbage, cleared by the JVM'],
      ],
      terms: [
        ['Heap', 'The part of memory where all objects live.'],
        ['Root', 'A place where the search starts.'],
        ['Reachable', 'A chain of references leads to it.'],
      ],
    },
    {
      t: 'reason',
      steps: [
        ['When may an object be thrown away?', 'When nobody will ever use it again. But who can see the future?'],
        ['Is there something I can check today?', 'Yes: can anyone still get to it? If no way leads there, nobody can ever use it.'],
        ['Is it enough to ask if someone points at it?', 'No. Two objects may point at each other, and still nobody else knows them. They keep each other, and are lost.'],
        ['Where do I begin, then?', 'At the door: with the variables that are in use right now. From there I follow each string, and mark what I reach.'],
        ['And the rest?', 'All that has no mark is rubbish, without looking at it. This is the **garbage collector**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-jv-mark', caption: 'Add C>D. What does that save?' },
    { t: 'syntax', id: 'roots', title: 'What keeps an object alive' },
    {
      t: 'recipe',
      title: 'How to tell what is garbage',
      steps: [
        ['Start at the variables of the calls that are open.', 'And at all static fields.'],
        ['Follow each reference, and mark what you reach.', 'Each object only once, so circles are no trouble.'],
        ['What has no mark is garbage.', 'No line of your program can get to it any more.'],
        ['To let something go, remove the last way to it.', 'You never delete an object yourself.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'One way is enough',
      goal: 'Let go of one of two references, and see if the object stays.',
      lab: 'still-there',
      rows: [
        { do: 'An array with a 7. a leads to it.', now: { a: '→ {7}' } },
        { do: 'b leads to the same array.', now: { a: '→ {7}', b: '→ {7}' } },
        { do: 'a lets go. b still leads there.', now: { a: 'null', b: '→ {7}' } },
        { do: '`System.gc()` only suggests a clean-up. And the array can be reached.', now: { a: 'null', b: '→ {7}' } },
        { do: 'So it is still there.', now: { a: 'null', b: '→ {7}' }, out: '7' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'Two friends',
          ask: '`a.friend = b; b.friend = a; a = null; b = null;` Can the two be cleared away?',
          work: ['They still point at each other.', 'But from main, no way leads to either of them.'],
          answer: 'Yes. Counting the arrows would keep them for ever. Following them from the door does not.',
        },
        {
          title: 'It is never cleared',
          ask: 'A static list collects each visitor, “just for now”. Why does the memory fill up?',
          work: ['A static field is one of the doors.', 'All that is in the list can be reached from there.', 'So the collector has to keep it all.'],
          answer: 'You must take them out of the list. Java clears only what you have let go.',
        },
        {
          title: 'One more arrow',
          ask: 'In the animation, add `C>D`. Who is saved?',
          algo: 'pl-java-jv-mark',
          input: { s: 'A>B B>C C>D D>E E>D' },
          answer: 'D, and with it E. One string from the door is enough.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['All the time, by itself', 'Java, Python, Go and JavaScript all clear up for you.'],
        ['An old idea', 'John McCarthy’s team chose it for the language Lisp, whose building began in 1958.'],
      ],
      avoid: [
        'Files and connections: they are no memory. Close them yourself.',
      ],
    },
    { t: 'breakit', id: 'leak', title: 'Remember the last two', say: 'It should print [c, d].' },
    {
      t: 'recap',
      mistakes: [
        ['You keep everything in a static list, “for later”.', 'It can always be reached, so memory fills up slowly.', 'Take out what you no longer need.'],
        ['You call `System.gc()` to make the program faster.', 'It is only a hint, and may even cost time.', 'Leave it to the JVM.'],
      ],
      points: [
        'Reachable: alive. Not reachable: garbage.',
        'Two objects that hold only each other are garbage too.',
        'You let go. Java clears up.',
      ],
    },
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
    {
      t: 'start',
      title: 'The tray and the cupboard',
      scene: 'The paper tray on your desk is emptied every evening. The cupboard is cleared once a year. What survives a few evenings goes into the cupboard.',
      before: 'If each clean-up looks at everything, it takes longer the more you keep.',
      trouble: 'And most of what it looks at was there last time, and will be there next time.',
      idea: 'Most objects are needed for **a moment only**. So clean the place for new ones often, the rest rarely.',
      like: [
        ['inbox', 'The tray', 'the young part of the heap'],
        ['archive', 'The cupboard', 'the old part'],
        ['calendar', 'It survived a few evenings', 'moved to the old part'],
      ],
      terms: [
        ['Young generation', 'Where new objects start. It is cleaned often and quickly.'],
        ['Old generation', 'Where objects go that have survived several times.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-jv-story-desk', caption: 'Take only zeros: a normal day for a program. What does the cupboard get?' },
    {
      t: 'reason',
      steps: [
        ['Which papers do I throw out most?', 'Those of today: a slip, a bill, a note. What is a year old will probably stay another year.'],
        ['Then why search the whole office each evening?', 'I shouldn’t. Most of the rubbish lies in the tray, and the tray is small.'],
        ['What about the few things I still need?', 'They stay in the tray for a while. If they are still needed after some evenings, they go to the cupboard.'],
        ['And the cupboard?', 'It fills up slowly, so I go through it seldom.'],
        ['Is this true for objects too?', 'Very much so: most live only for a moment. So the memory has a **young** and an **old generation**.'],
      ],
    },
    { t: 'viz', algo: 'pl-java-jv-ages', caption: 'Make all of them small letters. What must be moved then?' },
    { t: 'syntax', id: 'options', title: 'Set it up from outside' },
    {
      t: 'recipe',
      title: 'What this means for your code',
      steps: [
        ['Make small objects freely.', 'If they die young, clearing them costs almost nothing.'],
        ['Keep long only what you need long.', 'What grows old has to be cleaned the slow way.'],
        ['Program short of memory? Look at `-Xlog:gc` first.', 'It shows how often it cleans, and how much is left.'],
        ['Then change the size with `-Xmx`.', 'More room means fewer clean-ups.'],
      ],
    },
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
    {
      t: 'worked',
      title: 'Another morning',
      goal: 'Capital letters live long. Which ones reach the cupboard?',
      algo: 'pl-java-jv-ages',
      input: { s: 'A b c D e f g' },
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A web page',
          ask: 'A server builds a page from 5000 small objects, sends it, and needs none of them again. Is that bad?',
          work: ['All 5000 die before the next clean-up.', 'Clearing the young part costs work only for what survives.', 'Here, nothing survives.'],
          answer: 'No. That is just what the young part is made for.',
        },
        {
          title: 'Saved from the bin',
          ask: 'Somebody keeps all used objects in a list, “to use them again”. What does the collector think of that?',
          work: ['They can be reached, so they stay.', 'After a few rounds, they are moved to the old part.', 'There, clearing is slow and seldom.'],
          answer: 'It makes cheap objects dear. Let them go.',
        },
        {
          title: 'All die young',
          ask: 'In the animation, take only small letters. What has to be moved?',
          algo: 'pl-java-jv-ages',
          input: { s: 'a b c d e' },
          answer: 'Nothing. The young part is simply empty again.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['A web server', 'All objects of one request die when the answer is sent.'],
        ['Streams and records', 'Many small objects for a moment: just what this is made for.'],
      ],
      avoid: [
        'Keeping objects in a pool, only to spare the collector. That makes them old, and is seldom worth it.',
      ],
    },
    { t: 'breakit', id: 'reuse', title: 'Saving on new', say: 'Someone wanted to spare the collector. It should print 0 1 2.' },
    {
      t: 'recap',
      mistakes: [
        ['You reuse one array for all rows of a list.', 'All rows show the last values.', 'A new one for each row.'],
        ['An OutOfMemoryError, and you only raise `-Xmx`.', 'If something is never let go, it just takes longer to fill.', 'Look for what keeps growing.'],
      ],
      points: [
        'Most objects die young.',
        'Young: often and quickly. Old: rarely.',
        'Short-lived objects are cheap.',
      ],
    },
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
