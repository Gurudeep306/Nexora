import type { Page } from '@/learn/types'

/*
 * Modules and packages: the shared words. Files, commands and messages are in
 * in/<language>.ts.
 */

const split: Page = {
  id: 'split',
  title: 'One file becomes three',
  summary: 'What belongs together shares a file.',
  blocks: [
    { t: 'viz', algo: 'pl-mod-split', caption: 'The program stays the same. Only where things live changes.' },
    { t: 'syntax', id: 'import', title: 'Asking for a name from another file' },
    { t: 'project', id: 'shop', title: 'A program in two files', say: 'Open both files. Then read what running them says.' },
    {
      t: 'lab',
      id: 'ready',
      title: 'Code you did not write',
      ask: {
        q: 'You walk 3 steps east and 4 steps north. How far are you from the start, in a straight line?',
        options: ['7', '12', '5', '25'],
        answer: 2,
        why: '3² + 4² is 25, and its root is 5. The formula came ready-made.',
        miss: ['You can’t walk through the corner: 7 is the way along the streets.', 'That is 3 times 4. The formula adds squares.', '', 'That is 3² + 4², before the root is taken.'],
      },
    },
    { t: 'breakit', id: 'missing', title: 'Why does this stop?', say: 'Nothing is misspelled.' },
    {
      t: 'make',
      id: 'bulk',
      title: 'Fill in the module',
      task: 'The program reads a price and a quantity. Finish `total` in the prices part: price times quantity, and **10 off** the whole when the quantity is 5 or more.',
      tests: [
        { input: '40 3\n', output: '120\n' },
        { input: '20 5\n', output: '90\n' },
        { input: '20 4\n', output: '80\n' },
        { input: '7 10\n', output: '60\n' },
      ],
      hints: ['Only `total` changes. The main part is finished.', 'Work out price times quantity first and keep it in a variable.', 'If the quantity is 5 or more, take 10 away before handing it back.'],
      slips: [
        { id: 'plain', out: ['120\n', '100\n', '80\n', '70\n'], say: 'Price times quantity is right. Five or more should cost less, and nothing asks about that yet.' },
        { id: 'percent', out: ['120\n', '90\n', '80\n', '63\n'], say: 'A tenth was taken off. In the second test that happens to be 10 too. The task takes off the same 10 every time.' },
        { id: 'strict', out: ['120\n', '100\n', '80\n', '60\n'], say: 'Five of them should already be cheaper. Look at the comparison: is 5 itself in or out?' },
        { id: 'each', out: ['120\n', '50\n', '80\n', '-30\n'], say: 'The discount came off every single piece. It should come off once, from the whole amount.' },
      ],
    },
    {
      t: 'bridge',
      id: 'import',
      title: 'Importing in another language',
      rows: [
        { id: 'one', name: 'Your own file' },
        { id: 'ready', name: 'A ready-made one' },
        { id: 'call', name: 'Using a name from it' },
        { id: 'unused', name: 'Imported, never used' },
      ],
    },
    { t: 'check', ids: ['md-split-why', 'md-split-import', 'md-split-together'] },
    {
      t: 'deeper',
      title: 'Where to cut',
      blocks: [
        {
          t: 'md',
          md: `A good module hides **one decision that may change**: how tax works, where data is saved, how a report looks. David Parnas wrote this in 1972, in *On the Criteria To Be Used in Decomposing Systems into Modules*. He split one program twice: by its steps, and by its decisions. Only the second split kept a change inside one file.

Signs of a bad cut: every change touches three files, or a file is called \`utils\` and holds everything.

**Sources.** Parnas's paper; Kernighan & Ritchie, *The C Programming Language*, ch. 4; the Python Tutorial, ch. 6.`,
        },
      ],
    },
  ],
}

const names: Page = {
  id: 'names',
  title: 'What others may use',
  summary: 'A module shows some names, hides others.',
  blocks: [
    { t: 'viz', algo: 'pl-mod-door', caption: 'The fewer names a module shows, the more of it you can change later.' },
    { t: 'syntax', id: 'public', title: 'Open and closed names' },
    { t: 'project', id: 'closed', title: 'Using the helper from outside', say: 'main skips `total` and calls the helper itself.' },
    {
      t: 'lab',
      id: 'ids',
      title: 'Numbers for orders and users',
      ask: {
        q: 'Orders and users both ask the same module for a number. What is the third line?',
        options: ['order 1', 'order 2', 'order 3'],
        answer: 2,
        why: 'The program has one copy of the module, so one counter. The user took number 2.',
        miss: ['That was the first number, and it is taken.', 'The user took number 2.', ''],
      },
    },
    {
      t: 'make',
      id: 'wallet',
      title: 'Guard the balance',
      task: 'The balance starts at 100. For each amount read, `take` hands back the new balance, or **−1** if there is not enough, and then the balance stays as it was. Finish `take`.',
      tests: [
        { input: '30 50 40\n', output: '70\n20\n-1\n' },
        { input: '100 1\n', output: '0\n-1\n' },
        { input: '500 60\n', output: '-1\n40\n' },
      ],
      hints: ['Two cases: the amount is larger than the balance, or it is not.', 'In the first case, hand back -1 and change nothing.', 'Otherwise take the amount off the balance, then hand the balance back.'],
      slips: [
        { id: 'fresh', out: ['70\n50\n60\n', '0\n99\n', '-1\n40\n'], say: 'Every amount is taken from the full 100. Does the module remember what is left after the first one?' },
        { id: 'strict', out: ['70\n20\n-1\n', '-1\n99\n', '-1\n40\n'], say: '100 out of 100 should be allowed. What does your comparison say when both are equal?' },
        { id: 'gone', out: ['70\n20\n-1\n', '0\n-1\n', '-1\n-1\n'], say: 'The first −1 is right, but the money left anyway, and the next answer shows it. Check before you change anything.' },
      ],
    },
    {
      t: 'bridge',
      id: 'public',
      title: 'Open and closed in another language',
      rows: [
        { id: 'open', name: 'For everyone' },
        { id: 'closed', name: 'For this module' },
        { id: 'nothing', name: 'If you say nothing' },
        { id: 'breach', name: 'Using a closed name' },
      ],
    },
    { t: 'check', ids: ['md-names-why', 'md-names-default', 'md-names-state'] },
    {
      t: 'deeper',
      title: 'A promise to strangers',
      blocks: [
        {
          t: 'md',
          md: `Once somebody uses a name of yours, you can't remove it without breaking them. That set of names is the module's **interface**, or API. So start closed, and open a name when someone needs it. Going the other way hurts.

Published packages say this with numbers. In **semantic versioning**, 2.4.1 means: second promise, four additions to it, one repair. Only the first number may break your code.

**Sources.** Bloch, *Effective Java*, item 15; Klabnik & Nichols, *The Rust Programming Language*, ch. 7; semver.org.`,
        },
      ],
    },
  ],
}

const build: Page = {
  id: 'build',
  title: 'From files to a program',
  summary: 'What happens before the first line prints.',
  blocks: [
    { t: 'viz', algo: 'pl-mod-build' },
    { t: 'syntax', id: 'tie', title: 'The line that ties a file in' },
    { t: 'project', id: 'twice', title: 'Two files need prices', say: 'Count how often "prices ready" is printed.' },
    {
      t: 'lab',
      id: 'before',
      title: 'Which line comes first?',
      ask: {
        q: 'What does this print first?',
        options: ['ready', 'main starts'],
        answer: 0,
        why: 'The set-up runs before main does.',
        miss: ['', 'Set-up code comes before main, wherever it stands.'],
      },
    },
    { t: 'arrange', id: 'rebuild', title: 'What must be built again?', goal: '`times` holds when each file was saved, `built` when it was last built. Count the files saved after they were built.' },
    {
      t: 'make',
      id: 'once',
      title: 'Load it once',
      task: 'Read the names of modules in the order they are imported. The first time, print `load` and the name. After that, print `keep` and the name.',
      tests: [
        { input: 'report prices prices\n', output: 'load report\nload prices\nkeep prices\n' },
        { input: 'a b a b\n', output: 'load a\nload b\nkeep a\nkeep b\n' },
        { input: 'math\n', output: 'load math\n' },
      ],
      hints: ['Remember every name you have loaded, in a set or a list.', 'For each name, ask first: is it already remembered?', 'If yes, print keep. If no, print load and remember it.'],
      slips: [
        { id: 'neighbour', out: ['load report\nload prices\nkeep prices\n', 'load a\nload b\nload a\nload b\n', 'load math\n'], say: 'The first test passes, but in the second `a` is loaded twice. Do you look further back than the name just before?' },
        { id: 'silent', out: ['load report\nload prices\n', 'load a\nload b\n', 'load math\n'], say: 'Lines are missing. A name that is known already gets a line too.' },
        { id: 'forgets', out: ['load report\nload prices\nload prices\n', 'load a\nload b\nload a\nload b\n', 'load math\n'], say: 'Nothing is ever kept. After loading a name, does your program write it down somewhere?' },
        { id: 'early', out: ['keep report\nkeep prices\nkeep prices\n', 'keep a\nkeep b\nkeep a\nkeep b\n', 'keep math\n'], say: 'Even the first name counts as known. What happens first in your loop: asking, or remembering?' },
      ],
    },
    {
      t: 'bridge',
      id: 'build',
      title: 'Building in another language',
      rows: [
        { id: 'run', name: 'Run a project' },
        { id: 'unit', name: 'Built in one go' },
        { id: 'late', name: 'A missing function is found' },
      ],
    },
    { t: 'check', ids: ['md-build-late', 'md-build-once', 'md-build-link'] },
    {
      t: 'deeper',
      title: 'Tools that build for you',
      blocks: [
        {
          t: 'md',
          md: `Nobody types these commands for 1,000 files. A build tool reads which file needs which, compares the times they were saved, and rebuilds only what is out of date. \`make\` has done that since 1976.

Newer tools compare a **hash** of the content instead of the time. Then saving a file without changing it rebuilds nothing.

**Sources.** Donovan & Kernighan, *The Go Programming Language*, ch. 10; Bryant & O'Hallaron, *Computer Systems*, ch. 7 (linking); the GNU Make manual.`,
        },
      ],
    },
  ],
}

const layout: Page = {
  id: 'layout',
  title: 'Folders and circles',
  summary: 'Keep every import going one way.',
  blocks: [
    { t: 'viz', algo: 'pl-mod-circle', caption: 'When two files need each other, a third one is missing.' },
    { t: 'project', id: 'circle', title: 'The same circle, for real' },
    { t: 'syntax', id: 'folder', title: 'A module in a folder' },
    { t: 'project', id: 'folders', title: 'A project with folders' },
    {
      t: 'lab',
      id: 'users',
      title: 'Who feels a change?',
      ask: {
        q: 'Each pair reads "left uses right". `prices` changes. Which files use it directly?',
        options: ['cart', 'cart and offers', 'main, cart and offers'],
        answer: 1,
        why: 'Two pairs have prices on the right. main feels it only through them.',
        miss: ['offers uses prices as well.', '', 'main uses only cart. It has no pair with prices.'],
      },
    },
    { t: 'arrange', id: 'first', title: 'Where does it start?', goal: '`used` lists every file that somebody imports. Print the file that nobody imports.' },
    {
      t: 'make',
      id: 'pairs',
      title: 'Spot the circle',
      task: 'Read pairs of names: the first uses the second. Print `circle` if two files use **each other**, else `fine`.',
      tests: [
        { input: 'main cart cart offers offers cart\n', output: 'circle\n' },
        { input: 'main cart cart prices\n', output: 'fine\n' },
        { input: 'a b c d b a d e\n', output: 'circle\n' },
        { input: 'a b b c c a\n', output: 'fine\n' },
        { input: 'a c b c\n', output: 'fine\n' },
      ],
      hints: ['Compare every pair with every other pair: a loop in a loop.', 'Pair i goes from A to B. You are looking for a pair that goes from B to A.', 'Remember a hit in a variable, and print once, after both loops.'],
      slips: [
        { id: 'half', out: ['circle\n', 'circle\n', 'circle\n', 'circle\n', 'fine\n'], say: 'main uses cart and cart uses prices: a chain, not a circle. The way back has to lead to the same file.' },
        { id: 'last', out: ['fine\n', 'fine\n', 'fine\n', 'fine\n', 'fine\n'], say: 'It says fine every time. Can a later pair wipe out a circle you already found?' },
        { id: 'next', out: ['circle\n', 'fine\n', 'fine\n', 'fine\n', 'fine\n'], say: 'In the third test, `a b` and `b a` have another pair between them. Which pairs does yours compare?' },
        { id: 'round', out: ['circle\n', 'fine\n', 'circle\n', 'circle\n', 'fine\n'], say: 'In the fourth test a, b and c go round, but no two of them use each other. One single pair must lead back.' },
      ],
    },
    {
      t: 'bridge',
      id: 'outside',
      title: 'Projects in another language',
      rows: [
        { id: 'list', name: 'Lists what you use' },
        { id: 'get', name: 'Get a package' },
        { id: 'shelf', name: 'Where they come from' },
        { id: 'tests', name: 'Where tests live' },
      ],
    },
    { t: 'check', ids: ['md-lay-circle', 'md-lay-list', 'md-lay-lock'] },
    {
      t: 'deeper',
      title: 'Before you add a package',
      blocks: [
        {
          t: 'md',
          md: `Every package you add brings the packages **it** uses. In March 2016 an 11-line one, \`left-pad\`, was removed from npm, and thousands of projects stopped building.

Ask three things first: could I write this in ten minutes? Is someone still looking after it? What else does it bring? Then commit the **lock file**, so everyone on your team builds with exactly the same versions.

**Sources.** Donovan & Kernighan, ch. 10; the npm blog on left-pad (2016); each language's own package documentation.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [split, names, build, layout]
