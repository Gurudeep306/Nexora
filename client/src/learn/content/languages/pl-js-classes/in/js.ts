import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Classes. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-js-cls-fields': prog`
class Counter {
  n = {=n};
  up() { this.n++; }       // @up
}
const a = new Counter();   // @a
const b = new Counter();   // @b
a.up();                    // @call
console.log(a.n, b.n,      // @after
  a.up === b.up);
`,
    'pl-js-cls-super': prog`
class Animal {
  constructor(name) {
    this.name = name;      // @base
  }
}
class Dog extends Animal {
  constructor(name) {      // @call
    super(name);           // @super
    this.legs = 4;         // @own
  }
}
const d = new Dog("{=w}");
console.log(d.name, d.legs); // @after
`,
    'pl-js-cls-override': prog`
class Animal {
  hi() { return "Hi"; }    // @base
}
class Dog extends Animal {
  hi() {
    return super.hi() + ", wuff"; // @sub
  }
}
class Cat extends Animal {}
const x = new {=c}();      // @new
console.log(x.hi());       // @after
`,
    'pl-js-cls-private': prog`
class Cup {
  static made = 0;         // @static
  #size;
  constructor(size) {
    this.#size = size;     // @fill
    Cup.made++;            // @count
  }
  get half() {
    return this.#size / 2; // @half
  }
}
const a = new Cup({=n});
const b = new Cup(50);
console.log(
  Cup.made, a.half, a.size); // @after
`,
  },
  syntax: {
    parts: [
      'class Cup {\n  ',
      ['full = false;', 'a field: runs for each new cup'],
      '\n  ',
      ['constructor(size)', 'runs at new Cup(200)'],
      ' {\n    ',
      ['this.size = size', 'a field that needs an argument'],
      ';\n  }\n  ',
      ['fill()', 'a method: no word function, no comma after it'],
      ' { this.full = true; }\n}\n\nconst c = ',
      ['new Cup(200)', 'always with new'],
      ';',
    ],
    extend: [
      'class Dog ',
      ['extends Animal', 'gets everything Animal has'],
      ' {\n  constructor(name, age) {\n    ',
      ['super(name)', 'first: the constructor of Animal'],
      ';\n    ',
      ['this.age = age', 'only after super()'],
      ';\n  }\n}\n\n',
      ['d instanceof Animal', 'true: a Dog is an Animal'],
    ],
    replace: [
      'class Dog extends Animal {\n  ',
      ['eat() { … }', 'replaces the eat of Animal'],
      '\n  ',
      ['hi()', 'replaces it, but uses it, too'],
      ' {\n    return ',
      ['super.hi()', 'the hi of Animal, with the same this'],
      ' + ", wuff";\n  }\n  ',
      ['toString()', 'used when it is glued to a text'],
      ' { return this.name; }\n}',
    ],
    marks: [
      'class Cup {\n  ',
      ['#size', 'private: only code in this class sees it'],
      ';\n  ',
      ['static made = 0', 'belongs to Cup, not to a cup'],
      ';\n  ',
      ['static small()', 'a method of the class'],
      ' { return new Cup(100); }\n  get size() { return ',
      ['this.#size', 'read by others, written by nobody'],
      '; }\n}\n\n',
      ['Cup.small()', 'called on the class'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    'own-list': {
      code: prog`
class Cart {
  items = [];
}

const a = new Cart();
const b = new Cart();
a.items.push("tea");
console.log(a.items.length);
console.log(b.items.length);
`,
      out: '1\n0\n',
    },
    'no-constructor': {
      code: prog`
class Animal {
  constructor(name) {
    this.name = name;
  }
}
class Dog extends Animal {
  legs = 4;
}

const d = new Dog("Rex");
console.log(d.name, d.legs);
`,
      out: 'Rex 4\n',
    },
    'from-above': {
      code: prog`
class Animal {
  hi() {
    return "I am " +
      this.kind();
  }
  kind() { return "a pet"; }
}
class Dog extends Animal {
  kind() { return "a dog"; }
}

console.log(new Dog().hi());
`,
      out: 'I am a dog\n',
    },
    numbers: {
      code: prog`
class Ticket {
  static next = 1;
  id = Ticket.next++;
}

const a = new Ticket();
const b = new Ticket();
console.log(b.id);
console.log(Ticket.next);
`,
      out: '2\n3\n',
    },
  },
  breaks: {
    self: {
      code: prog`
class Dog {
  constructor(name) {
    name = name;
  }
}
console.log(new Dog("Rex").name);
`,
      line: 3,
      kind: 'wrong',
      shows: 'undefined\n',
      why: 'This line gives the parameter its own value. Nothing reaches the dog. Its field is this.name.',
      fix: prog`
class Dog {
  constructor(name) {
    this.name = name;
  }
}
console.log(new Dog("Rex").name);
`,
      out: 'Rex\n',
    },
    'this-first': {
      code: prog`
class Animal {
  constructor(name) {
    this.name = name;
  }
}
class Dog extends Animal {
  constructor(name) {
    this.legs = 4;
    super(name);
  }
}
const d = new Dog("Rex");
console.log(d.name, d.legs);
`,
      line: [8, 9],
      kind: 'compile',
      shows: "ReferenceError: Must call super constructor in derived class before accessing 'this' or returning from derived constructor",
      match: "ReferenceError: Must call super constructor in derived class before accessing 'this' or returning from derived constructor",
      why: 'super() makes the object. Before that call there is no this. Swap the two lines.',
      fix: prog`
class Animal {
  constructor(name) {
    this.name = name;
  }
}
class Dog extends Animal {
  constructor(name) {
    super(name);
    this.legs = 4;
  }
}
const d = new Dog("Rex");
console.log(d.name, d.legs);
`,
      out: 'Rex 4\n',
    },
    itself: {
      code: prog`
class Animal {
  hi() { return "Hi"; }
}
class Dog extends Animal {
  hi() {
    return this.hi() + ", wuff";
  }
}
console.log(new Dog().hi());
`,
      line: 6,
      kind: 'compile',
      shows: 'RangeError: Maximum call stack size exceeded',
      match: 'RangeError: Maximum call stack size exceeded',
      why: 'this.hi() finds the hi of Dog again, so it calls itself until the stack is full. super.hi() goes one class up.',
      fix: prog`
class Animal {
  hi() { return "Hi"; }
}
class Dog extends Animal {
  hi() {
    return super.hi() + ", wuff";
  }
}
console.log(new Dog().hi());
`,
      out: 'Hi, wuff\n',
    },
    whose: {
      code: prog`
class Cup {
  static made = 0;
  constructor() { Cup.made++; }
}
const c = new Cup();
console.log(c.made);
`,
      line: 6,
      kind: 'wrong',
      shows: 'undefined\n',
      why: 'made is static: it belongs to the class. The cup c has no such field, and neither has its prototype.',
      fix: prog`
class Cup {
  static made = 0;
  constructor() { Cup.made++; }
}
const c = new Cup();
console.log(Cup.made);
`,
      out: '1\n',
    },
  },
  arrange: {
    shout: {
      before: 'class Talker {\n  say(x) { return x + "."; }\n}',
      lines: ['class Shouter {{extends Talker|}} {', '  say(x) {', '    const text = {{super.say(x)|super(x)|say(x)}};', '    return text.toUpperCase();\n  }\n}', 'console.log(new Shouter().say("hi"));'],
      out: 'HI.\n',
    },
    parse: {
      lines: ['class Point {', '  constructor(x, y) { this.x = x; this.y = y; }', '  {{static parse|parse}}(text) {', '    const [x, y] = text.split(",").{{map(Number)|map(String)}};', '    return new Point(x, y);\n  }\n}', 'const p = Point.parse("3,4");', 'console.log(p.x + p.y);'],
      out: '7\n',
    },
  },
  makes: {
    player: {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

class Player {
  // your code
}

for (const line of lines) {
  const [name, ...scores] = line.split(" ");
  const p = new Player(name);
  for (const s of scores) p.play(Number(s));
  console.log(p.text());
}
`,
      idiom: 'Fields at the top of the class show every reader at once what such an object holds.',
    },
    square: {
      starter: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

class Rect {
  constructor(w, h) {
    this.w = w;
    this.h = h;
  }
  area() { return this.w * this.h; }
  text() { return this.w + " x " + this.h + " = " + this.area(); }
}

// your class Square

for (const line of lines) {
  const [kind, a, b] = line.split(" ");
  const shape = kind === "rect" ? new Rect(+a, +b) : new Square(+a);
  console.log(shape.text());
}
`,
      idiom: 'A lower class that only changes the constructor is short, and that is a good sign.',
    },
    savings: {
      starter: prog`
const fs = require("fs");
const wishes = fs.readFileSync(0, "utf8").trim().split("\n").map(Number);

class Account {
  balance = 500;
  take(n) {
    if (n > this.balance) return false;
    this.balance -= n;
    return true;
  }
}

class Savings extends Account {
  // your code
}

const mine = new Savings();
for (const n of wishes) {
  console.log(mine.take(n) ? "ok" : "no", mine.balance);
}
`,
      idiom: 'Check your own rule first, then hand over to super. The money changes in one place only.',
    },
    safe: {
      starter: prog`
const fs = require("fs");
const [code, ...tries] = fs.readFileSync(0, "utf8").trim().split("\n");

class Safe {
  constructor(code) {
    // your code
  }
  enter(code) {
    return "wrong";
  }
}

const safe = new Safe(code);
for (const t of tries) console.log(safe.enter(t));
`,
      idiom: 'Because the count is private, nobody can set it back from outside.',
    },
  },
}
export default pack
