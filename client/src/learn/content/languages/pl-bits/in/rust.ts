import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Bits and bitwise operators in Rust. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-bit-row': prog`
let n = 13;   // @start,worth,add
println!("{}", n);   // @print
`,
    'pl-bit-combine': prog`
let a = 12;   // @start
let b = 10;   // @start
println!("{}", a & b);   // @and
println!("{}", a | b);   // @or
println!("{}", a ^ b);   // @xor
`,
    'pl-bit-shift': prog`
let mut n = 5;   // @start
n = n << 1;   // @left
n = n << 2;   // @left2
n = n >> 4;   // @right
println!("{}", n);   // @print
`,
    'pl-bit-masks': prog`
let mut p = 5;   // @start
p = p | 2;   // @set
p = p & !4;   // @clear
p = p ^ 1;   // @flip
println!("{}", p & 2);   // @test
`,
    'pl-bit-colour': prog`
let color = 0xFF8800;   // @start
let red = color >> 16;   // @red
let green = (color >> 8) & 0xFF;   // @slide,mask
let blue = color & 0xFF;   // @blue
println!("{} {} {}", red, green, blue);   // @print
`,
  },
  syntax: {
    binary: [
      ['0b', 'the next digits are bits'],
      ['1101', '8 + 4 + 0 + 1'],
      '   // 13',
    ],
    ops: [
      ['12', '1100'],
      ' ',
      ['&', '1 only where both rows have a 1'],
      ' ',
      ['10', '1010; the answer is 1000'],
    ],
    shift: [
      ['1', 'a single bit'],
      ' ',
      ['<<', 'slide the bits to the left'],
      ' ',
      ['3', 'this many places: gives 8'],
    ],
    mask: [
      ['p', 'the row of switches'],
      ' ',
      ['|', 'keeps every 1 that is already there'],
      ' (',
      ['1 << 3', 'a row with one 1: the switch you want'],
      ')',
    ],
    unpack: [
      '(',
      ['color', 'red, green and blue, 8 bits each'],
      ' ',
      ['>> 8', 'slide green to the right end'],
      ') ',
      ['& 0xFF', 'keep only the last 8 bits'],
    ],
  },
  bridge: {
    writing: {
      code: 'let n = 0b1101;\nprintln!("{:b}", n);',
      rows: {
        binary: { code: '0b1101', look: '0b1101' },
        hexa: { code: '0xD', look: '0xD' },
        show: { code: 'println!("{:b}", n)', look: '{:b}' },
        zero: { code: '010', look: '010', means: '10', note: 'Gives 10. Base 8 is written 0o10.' },
      },
    },
    operators: {
      code: 'a & b\na | b\na ^ b\n!a',
      rows: {
        and: { code: 'a & b', look: '&' },
        or: { code: 'a | b', look: '|' },
        xor: { code: 'a ^ b', look: '^' },
        not: { code: '!a', look: '!a' },
        even: { code: 'n & 1 == 0', look: 'n & 1 == 0', means: 'ok', note: 'Works: & goes first.' },
      },
    },
    shifts: {
      code: '1 << 3\n20 >> 2',
      rows: {
        left: { code: '1 << 3', look: '<<' },
        right: { code: '20 >> 2', look: '>>' },
        neg: { code: '-8 >> 1', look: '-8 >> 1', note: 'Gives -4 for signed types.' },
        plus: { code: '1 << 3 + 1', look: '1 << 3 + 1', means: '16', note: 'Gives 16: + goes first.' },
        far: { code: '1_i64 << 40', look: '1_i64 << 40', means: 'err', note: 'With i32 it is refused: only 32 places.' },
      },
    },
    masks: {
      code: 'p | 4\np & !4\np ^ 4\np & 4',
      rows: {
        on: { code: 'p | 4', look: '|' },
        off: { code: 'p & !4', look: '& !' },
        flip: { code: 'p ^ 4', look: '^' },
        ask: { code: '(p & 4) != 0', look: '(p & 4) != 0' },
      },
    },
    hex: {
      code: '(color >> 8) & 0xFF\nprintln!("{:x}", n)',
      rows: {
        part: { code: '(color >> 8) & 0xFF', look: '(color >> 8) & 0xFF' },
        join: { code: '(r << 16) | (g << 8) | b', look: '(r << 16) | (g << 8) | b' },
        show: { code: 'println!("{:x}", n)', look: '{:x}' },
      },
    },
  },
  labs: {
    'read-row': {
      code: prog`
fn main() {
    let n = 0b1010;
    println!("{}", n);
}
`,
      out: '10\n',
    },
    and: {
      code: prog`
fn main() {
    println!("{}", 6 & 3);
}
`,
      out: '2\n',
    },
    slide: {
      code: prog`
fn main() {
    println!("{}", 3 << 2);
    println!("{}", 20 >> 2);
}
`,
      out: '12\n5\n',
    },
    ask: {
      code: prog`
fn main() {
    let p = 9;
    println!("{}", p & 8);
}
`,
      out: '8\n',
    },
    green: {
      code: prog`
fn main() {
    let color = 0x0A1405;
    println!("{}", (color >> 8) & 0xFF);
}
`,
      out: '20\n',
    },
  },
  breaks: {
    octal: { none: true, instead: 'Rust reads 010 as plain ten, so nothing goes wrong here.' },
    brackets: { none: true, instead: 'Rust works out & before ==, so this line is right.' },
    plus: {
      code: prog`
fn main() {
    println!("{}", 1 << 3 + 1);
}
`,
      kind: 'wrong',
      shows: '16\n',
      why: '+ goes before <<, so the bit slides 4 places. Put brackets around the shift.',
      fix: prog`
fn main() {
    println!("{}", (1 << 3) + 1);
}
`,
      out: '9\n',
    },
    twice: {
      code: prog`
fn main() {
    let mut p = 1;
    p = p + 2;
    p = p + 2;
    println!("{}", p);
}
`,
      kind: 'wrong',
      shows: '5\n',
      why: 'Adding 2 to a row that already has it carries over into the next switch. | leaves a switch that is on alone.',
      fix: prog`
fn main() {
    let mut p = 1;
    p = p | 2;
    p = p | 2;
    println!("{}", p);
}
`,
      out: '3\n',
    },
    'no-mask': {
      code: prog`
fn main() {
    let color = 0x0A1405;
    println!("{}", color >> 8);
}
`,
      kind: 'wrong',
      shows: '2580\n',
      why: 'Red is still there, in front of green. & 0xFF keeps only the last 8 bits.',
      fix: prog`
fn main() {
    let color = 0x0A1405;
    println!("{}", (color >> 8) & 0xFF);
}
`,
      out: '20\n',
    },
  },
  arrange: {
    'take-green': {
      before: 'fn main() {\n    let mut color = 0x0A1405;',
      lines: [
        '    color = color >> 8;',
        '    let green = color & {{0xFF|0x0F|8}};',
        '    println!("{}", green);',
      ],
      after: '}',
      out: '20\n',
    },
    'on-then-slide': {
      before: 'fn main() {\n    let mut p = 1;',
      lines: [
        '    p = p | {{4|2|8}};',
        '    p = p << 1;',
        '    println!("{}", p);',
      ],
      after: '}',
      out: '10\n',
    },
  },
  makes: {
    lamps: {
      starter: prog`
fn main() {
    let lamps = 100101;
    println!("{}", lamps);
}
`,
    },
    changed: {
      starter: prog`
fn main() {
    let before = 29;
    let after = 23;
    println!("{}", before & after);
}
`,
    },
    power: {
      starter: prog`
fn main() {
    println!("{}", 1 << 5);
}
`,
    },
    'switch-off': {
      starter: prog`
fn main() {
    let lights = 13;
    println!("{}", lights);
}
`,
    },
    pack: {
      starter: prog`
fn main() {
    let r = 255;
    let g = 136;
    let b = 0;
    println!("{}", r + g + b);
}
`,
    },
  },
  questions: {
    'pb-comb-trace': { code: 'println!("{}", 9 | 5);' },
    'pb-mask-trace': { code: 'let mut p = 6;\np = p ^ 2;\nprintln!("{}", p);' },
  },
}
export default pack
