import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-modules',
  problems: [
    {
      id: 'lock',
      kind: 'like',
      title: 'Three wrong tries',
      task: 'The module `lock` keeps its code and the wrong tries to itself. Finish `attempt`: it hands back `open` for the right code and `wrong` for another one. After three wrong tries **in a row** it only says `locked`, even to the right code.',
      tests: [
        { input: '1111 2222 4711\n', output: 'wrong\nwrong\nopen\n' },
        { input: '4711 4711\n', output: 'open\nopen\n' },
        { input: '1 2 3 4711 4\n', output: 'wrong\nwrong\nwrong\nlocked\nlocked\n' },
        { input: '1 2 4711 3 4 4711\n', output: 'wrong\nwrong\nopen\nwrong\nwrong\nopen\n' },
        { input: '47 471 47110 4711\n', output: 'wrong\nwrong\nwrong\nlocked\n' },
        { input: '1 4711 2 3 4 4711\n', output: 'wrong\nopen\nwrong\nwrong\nwrong\nlocked\n' },
      ],
      hints: [
        'The module has to remember something from one call to the next: how many wrong tries there were.',
        'What has to be asked first, before the code is even looked at?',
        'A right code ends the row. What does that do to the number of wrong tries?',
      ],
      after: {
        idea: 'The count belongs to the module. Nobody outside can set it back, so nobody can cheat.',
        use: 'The PIN of a SIM card is guarded in this way. After too many wrong tries the card locks.',
      },
      slips: [
        { id: 'never-locks', out: ['wrong\nwrong\nopen\n', 'open\nopen\n', 'wrong\nwrong\nwrong\nopen\nwrong\n', 'wrong\nwrong\nopen\nwrong\nwrong\nopen\n', 'wrong\nwrong\nwrong\nopen\n', 'wrong\nopen\nwrong\nwrong\nwrong\nopen\n'], say: 'After three wrong tries it still opens. From then on it has to stay shut.' },
        { id: 'no-restart', out: ['wrong\nwrong\nopen\n', 'open\nopen\n', 'wrong\nwrong\nwrong\nlocked\nlocked\n', 'wrong\nwrong\nopen\nwrong\nlocked\nlocked\n', 'wrong\nwrong\nwrong\nlocked\n', 'wrong\nopen\nwrong\nwrong\nlocked\nlocked\n'], say: 'The tries before the right code were still counted. Only wrong ones in a row lock it.' },
        { id: 'too-soon', out: ['wrong\nwrong\nopen\n', 'open\nopen\n', 'wrong\nwrong\nlocked\nlocked\nlocked\n', 'wrong\nwrong\nopen\nwrong\nwrong\nopen\n', 'wrong\nwrong\nlocked\nlocked\n', 'wrong\nopen\nwrong\nwrong\nlocked\nlocked\n'], say: 'The third wrong try already says `locked`. It is still a `wrong`; only the next one is locked out.' },
      ],
    },
    {
      id: 'clash',
      kind: 'like',
      title: 'Two modules, one name',
      task: 'Each word is a module, a dot and a name in it, such as `cart.add`. Print every name that **more than one** module uses, each once, in the order they are first read. If there is none, print `no clash`.',
      tests: [
        { input: 'cart.add prices.add cart.total\n', output: 'add\n' },
        { input: 'cart.add cart.add\n', output: 'no clash\n' },
        { input: 'a.show b.show c.show\n', output: 'show\n' },
        { input: 'a.open a.close b.close b.open\n', output: 'open\nclose\n' },
        { input: 'cart.total\n', output: 'no clash\n' },
        { input: 'x.add y.sum x.sum\n', output: 'sum\n' },
      ],
      hints: [
        'Cut each word at the dot: what stands before it is the module, what follows is the name.',
        'For each name, remember the module that had it first.',
        'The same module may name something twice. It is only a clash if another module comes along.',
      ],
      after: {
        idea: 'The first owner of each name goes into a map. A clash is a second owner, not a second use.',
        use: 'Java stops at such a clash: with two classes called `Rectangle`, you have to write whose you mean.',
      },
      slips: [
        { id: 'same-module', out: ['add\n', 'add\n', 'show\n', 'open\nclose\n', 'no clash\n', 'sum\n'], say: 'One module used the name twice. That is no clash, because there is only one module.' },
        { id: 'each-time', out: ['add\n', 'no clash\n', 'show\nshow\n', 'close\nopen\n', 'no clash\n', 'sum\n'], say: 'The name comes out twice, because three modules use it. Print it once.' },
      ],
    },
    {
      id: 'newer',
      kind: 'mix',
      stop: 'pl-strings',
      title: 'Which version is newer?',
      task: 'A version has three numbers with dots, such as `1.10.0`. To compare two versions, look at the first number. Only if it is equal, look at the second, and then at the third. Print the newer version, or `same`.',
      tests: [
        { input: '1.10.0 1.9.3\n', output: '1.10.0\n' },
        { input: '2.0.0 2.0.0\n', output: 'same\n' },
        { input: '1.2.9 1.3.0\n', output: '1.3.0\n' },
        { input: '3.0.1 2.9.9\n', output: '3.0.1\n' },
        { input: '1.0.2 1.0.10\n', output: '1.0.10\n' },
        { input: '10.0.0 9.9.9\n', output: '10.0.0\n' },
        { input: '1.2.10 1.3.0\n', output: '1.3.0\n' },
      ],
      hints: [
        'Cut both versions at the dots, and turn the parts into numbers.',
        'Compare part by part, from the left. Which one decides?',
        'As soon as two parts differ, you are done. The parts after them don’t matter any more.',
      ],
      after: {
        idea: 'Some numbers with dots are not one number. Compare part by part, and let the first difference decide.',
        use: 'Most libraries number their versions so. After 1.9.0 comes 1.10.0, and it is the newer one.',
      },
      slips: [
        { id: 'as-text', out: ['1.9.3\n', 'same\n', '1.3.0\n', '3.0.1\n', '1.0.2\n', '9.9.9\n', '1.3.0\n'], say: 'You compared letters, not numbers. As a text, 9 comes after 10, because 9 is larger than 1.' },
        { id: 'last-part', out: ['1.9.3\n', 'same\n', '1.2.9\n', '2.9.9\n', '1.0.10\n', '9.9.9\n', '1.2.10\n'], say: 'A later number has decided. The first two that differ settle it, and the rest doesn’t matter.' },
        { id: 'no-dots', out: ['1.10.0\n', 'same\n', '1.3.0\n', '3.0.1\n', '1.0.10\n', '10.0.0\n', '1.2.10\n'], say: 'Without its dots, 1.2.10 becomes 1210 and 1.3.0 only 130. The dots keep three separate numbers apart.' },
      ],
    },
    {
      id: 'load-order',
      kind: 'hard',
      title: 'What has to come first?',
      task: 'Each line is a module and the modules it needs. Print the order in which they are loaded: first everything a module needs, from left to right, then the module itself. Each one is loaded **once**. Start with the module on the first line.',
      tests: [
        { input: 'main cart prices\ncart prices offers\nprices offers\n', output: 'offers\nprices\ncart\nmain\n' },
        { input: 'main\n', output: 'main\n' },
        { input: 'main a\na b\nb c\n', output: 'c\nb\na\nmain\n' },
        { input: 'main log db\ndb log\n', output: 'log\ndb\nmain\n' },
        { input: 'app menu text\ntext font\nmenu text\n', output: 'font\ntext\nmenu\napp\n' },
      ],
      hints: [
        'Write a function `load` for one module. What does it do for each module it needs?',
        'It calls itself for them. Only after that it prints its own name.',
        'Two modules can need the same third one. How does `load` know that it is there already?',
      ],
      after: {
        idea: 'To load a thing, first load what it needs, in the same way. And remember what is there already.',
        use: 'Go starts the packages of a program in this order: first what a package imports, and each one only once.',
      },
      slips: [
        { id: 'itself-first', out: ['main\ncart\nprices\noffers\n', 'main\n', 'main\na\nb\nc\n', 'main\nlog\ndb\n', 'app\nmenu\ntext\nfont\n'], say: 'A module is loaded before the ones it needs. They have to be there first.' },
        { id: 'twice', out: ['offers\nprices\noffers\ncart\noffers\nprices\nmain\n', 'main\n', 'c\nb\na\nmain\n', 'log\nlog\ndb\nmain\n', 'font\ntext\nmenu\nfont\ntext\napp\n'], say: 'A module was loaded twice, because two others need it.' },
        { id: 'one-step', out: ['cart\nprices\nmain\n', 'main\n', 'a\nmain\n', 'log\ndb\nmain\n', 'menu\ntext\napp\n'], say: 'What a needed module needs itself is missing. It can go on for many steps.' },
      ],
    },
  ],
}
export default set
