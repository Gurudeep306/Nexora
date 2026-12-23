import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-rec-snap': prog`
const name = "Asha";             // @loose

const s = { name, mark };  // @make
s.mark += 5;                     // @change
console.log(s.name, s.mark);     // @done`,
    'pl-rec-copy': prog`
const s =
  { name: "Asha", mark: 82 };    // @start
const t = s;                     // @copy
t.mark = mark;                   // @change
console.log(s.mark, t.mark);     // @read`,
    'pl-rec-scan': prog`
let best = students[0];          // @start
for (const s of students) {
  if (s.mark > best.mark)        // @look
    best = s;                    // @better
}
console.log(best.name);          // @done`,
    'pl-enum-light': prog`
let light = Light.RED;           // @start
for (let i = 0; i < n; i++) {
  if (light === Light.RED)
    light = Light.GREEN;         // @green
  else if (light === Light.GREEN)
    light = Light.YELLOW;        // @yellow
  else
    light = Light.RED;           // @red
}
console.log(light);              // @done`,
  },
  syntax: {
    record: [
      'const s = ',
      ['{', 'an object starts; no description needed'],
      ' ',
      ['name:', 'the name of a field'],
      ' ',
      ['"Asha"', 'its value'],
      ', mark: 82 };\n',
      ['s.mark', 'the mark inside s'],
      ' += 5;',
    ],
    copies: [
      'const t = { ',
      ['...s', 'all fields of s, copied here'],
      ', ',
      ['mark: 95', 'written later, so it wins'],
      ' };',
    ],
    lists: [
      'const students = [\n  ',
      ['{ name: "Asha", mark: 82 }', 'one record, number 0'],
      ',\n  { name: "Ravi", mark: 74 },\n];\nfor (const ',
      ['s', 'leads to one record each time round'],
      ' of students) {\n  console.log(',
      ['s.name', 'a field of that record'],
      ');\n}',
    ],
    enums: [
      'const Light = ',
      ['Object.freeze', 'nobody can add or change a choice'],
      '({\n  ',
      ['RED', 'the name of a choice'],
      ': ',
      ['"red"', 'its value'],
      ',\n  GREEN: "green",\n  YELLOW: "yellow",\n});\nlet light = ',
      ['Light.RED', 'written with the name of the set'],
      ';',
    ],
  },
  bridge: {
    record: {
      code: prog`
const s = { name: "Asha", mark: 82 };
s.mark = 87;`,
      rows: {
        define: { code: 'nothing to write', look: 'nothing' },
        make: { code: '{ name: "Asha", mark: 82 }', look: '{ name: value }' },
        read: { code: 's.mark', look: 'dot', note: 'A misspelt field is `undefined`, not an error.' },
        change: { code: 's.mark = 87', look: 'dot =', note: '`const` protects the name s, not the fields.' },
      },
    },
    copies: {
      code: prog`
const t = s;
const u = { ...s };
console.log(u === s);`,
      rows: {
        assign: { code: 't = s', look: 't = s', means: 'shares' },
        copy: { code: '{ ...s }', look: '...s' },
        equal: { code: 'u.mark === s.mark', look: 'field by field', note: '`u === s` asks if it is the same object.' },
      },
    },
    lists: {
      code: prog`
const students = [{ name: "Asha", mark: 82 }];
students.push({ name: "Ravi", mark: 74 });
for (const s of students) {
  console.log(s.name);
}`,
      rows: {
        type: { code: 'an array of objects', look: 'array' },
        add: { code: 'students.push(…)', look: 'push' },
        each: { code: 'for (const s of students)', look: 'for of', means: 'leads to each' },
      },
    },
    enums: {
      code: prog`
const Light = Object.freeze({
  RED: "red",
  GREEN: "green",
  YELLOW: "yellow",
});
let light = Light.RED;`,
      rows: {
        define: { code: 'Object.freeze({ … })', look: 'frozen object', note: 'JavaScript has no enum of its own.' },
        use: { code: 'Light.RED', look: 'Light.RED' },
        under: { code: 'plain text', look: 'text' },
      },
    },
  },
  labs: {
    record: {
      code: prog`
const asha = { name: "Asha", mark: 82 };
const ravi = { name: "Ravi", mark: 74 };
asha.mark += 5;
console.log(asha.name, asha.mark);
console.log(ravi.name, ravi.mark);
`,
      out: 'Asha 87\nRavi 74\n',
    },
    copies: {
      code: prog`
const s = { name: "Asha", mark: 82 };
const t = s;
t.mark = 95;
const u = { ...s, mark: 60 };
console.log(s.mark);
console.log(t.mark);
console.log(u.mark);
`,
      out: '95\n95\n60\n',
    },
    lists: {
      code: prog`
const students = [
  { name: "Asha", mark: 82 },
  { name: "Ravi", mark: 74 },
  { name: "Meena", mark: 91 },
];
for (const s of students) {
  if (s.mark >= 80) console.log(s.name);
}
`,
      out: 'Asha\nMeena\n',
    },
    enums: {
      code: prog`
const Light = Object.freeze({ RED: "red", GREEN: "green", YELLOW: "yellow" });

function after(light) {
  switch (light) {
    case Light.RED: return Light.GREEN;
    case Light.GREEN: return Light.YELLOW;
    default: return Light.RED;
  }
}

let light = Light.RED;
for (let i = 0; i < 4; i++) light = after(light);
console.log(light);
`,
      out: 'green\n',
    },
  },
  breaks: {
    record: {
      code: prog`
const s = { name: "Asha", mark: 82 };
console.log(s.marks);
console.log(s.marks + 5);
`,
      kind: 'wrong',
      line: [2, 3],
      shows: 'undefined\nNaN\n',
      why: 'The field is called mark. JavaScript answers `undefined` for a field that is not there, and the sum becomes NaN.',
      fix: prog`
const s = { name: "Asha", mark: 82 };
console.log(s.mark);
console.log(s.mark + 5);
`,
      out: '82\n87\n',
    },
    copies: {
      code: prog`
const asha = { name: "Asha", mark: 82 };
const ravi = asha;
ravi.name = "Ravi";
console.log(asha.name, ravi.name);
`,
      kind: 'wrong',
      line: 2,
      shows: 'Ravi Ravi\n',
      why: 'ravi = asha made no second student. There is one record, and it has been renamed.',
      fix: prog`
const asha = { name: "Asha", mark: 82 };
const ravi = { ...asha, name: "Ravi" };
console.log(asha.name, ravi.name);
`,
      out: 'Asha Ravi\n',
    },
    lists: {
      code: prog`
const students = [{ name: "Asha", mark: 82 }, { name: "Ravi", mark: 74 }];
for (let s of students) {
  s = { ...s, mark: s.mark + 5 };
}
for (const s of students) console.log(s.name, s.mark);
`,
      kind: 'wrong',
      line: [3, 2],
      shows: 'Asha 82\nRavi 74\n',
      why: 's = … points the name s at a new record. The list still leads to the old ones.',
      fix: prog`
const students = [{ name: "Asha", mark: 82 }, { name: "Ravi", mark: 74 }];
for (const s of students) {
  s.mark += 5;
}
for (const s of students) console.log(s.name, s.mark);
`,
      out: 'Asha 87\nRavi 79\n',
    },
    enums: {
      code: prog`
const Light = Object.freeze({ RED: "red", GREEN: "green", YELLOW: "yellow" });

const light = Light.GREN;
if (light === Light.GREEN) console.log("go");
else console.log("stop");
`,
      kind: 'wrong',
      line: 3,
      shows: 'stop\n',
      why: 'Light.GREN does not exist, so light is `undefined` and lands in the else. No error tells you.',
      fix: prog`
const Light = Object.freeze({ RED: "red", GREEN: "green", YELLOW: "yellow" });

const light = Light.GREEN;
if (light === Light.GREEN) console.log("go");
else console.log("stop");
`,
      out: 'go\n',
    },
  },
  arrange: {
    good: {
      lines: [
        'const students = [{ name: "Asha", mark: 82 }, { name: "Ravi", mark: 74 }, { name: "Meena", mark: 80 }];',
        'for (const s of students) {',
        '  if ({{s.mark >= 80|s.mark > 80|mark >= 80}}) {',
        '    console.log({{s.name|s.mark|s}});',
      ],
      after: prog`
  }
}
`,
      out: 'Asha\nMeena\n',
    },
    box: {
      lines: [
        'const b = {',
        '  width: {{4|3}},',
        '  height: 3,',
        '};',
        'b.{{width|height}} += 1;',
        'console.log({{b.width|width|b.w}}, "x", b.height);',
      ],
      free: [[1, 2]],
      out: '5 x 3\n',
    },
  },
  makes: {
    bigger: {
      idiom: '`b.width * b.height > a.width * a.height ? b : a` on one line.',
      starter: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");

function bigger(a, b) {
  // hand back the one with the larger area
  return a;
}

function read(line) {
  const [width, height] = line.split(" ").map(Number);
  return { width, height };
}

const r = bigger(read(lines[0]), read(lines[1]));
console.log(r.width, r.height);
`,
    },
    raised: {
      idiom: '`{ ...s, mark: … }` copies the fields and replaces one.',
      starter: prog`
const [name, mark] = require("fs").readFileSync(0, "utf8").trim().split(" ");

function raised(s) {
  // this changes the old student; make a new one instead
  s.mark += 5;
  return s;
}

const s = { name, mark: Number(mark) };
const t = raised(s);
console.log(s.name, s.mark);
console.log(t.name, t.mark);
`,
    },
    top: {
      idiom: '`students.reduce((best, s) => (s.mark > best.mark ? s : best))` in one line.',
      starter: prog`
const [count, ...lines] = require("fs").readFileSync(0, "utf8").trim().split("\n");

function top(students) {
  // find the one with the highest mark
  return students[students.length - 1];
}

const students = lines.slice(0, Number(count)).map((line) => {
  const [name, mark] = line.split(" ");
  return { name, mark: Number(mark) };
});
const best = top(students);
console.log(best.name, best.mark);
`,
    },
    seconds: {
      idiom: 'An object `{ red: 30, green: 25, yellow: 5 }` often replaces the switch.',
      starter: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
const Light = Object.freeze({ RED: "red", GREEN: "green", YELLOW: "yellow" });

function seconds(light) {
  // 30 for red, 25 for green, 5 for yellow
  return 0;
}

const lights = Object.values(Light);
let total = 0;
for (let i = 0; i < n; i++) total += seconds(lights[i % 3]);
console.log(total);
`,
    },
  },
  questions: {
    'rec-out': { code: prog`
const p = { x: 1, y: 3 };
p.x += 7;
console.log(p.x + p.y);` },
    'rec-cp-out': { code: prog`
const p = { x: 1, y: 3 };
const q = p;
q.x = 9;
console.log(p.x);` },
    'enm-typo': { explain: 'To the program it is just another text. In JavaScript a misspelt `Light.GREN` is silent too; TypeScript refuses it.' },
  },
}
export default pack
