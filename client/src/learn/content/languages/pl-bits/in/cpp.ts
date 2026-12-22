import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Bits and bitwise operators in C++. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-bit-row': prog`
int n = {=n};   // @start,worth,add
std::cout << n << "\n";   // @print
`,
    'pl-bit-combine': prog`
int a = {=a};   // @start
int b = {=b};   // @start
std::cout << (a & b) << "\n";   // @and
std::cout << (a | b) << "\n";   // @or
std::cout << (a ^ b) << "\n";   // @xor
`,
    'pl-bit-shift': prog`
int n = 5;   // @start
n = n << 1;   // @left
n = n << 2;   // @left2
n = n >> 4;   // @right
std::cout << n << "\n";   // @print
`,
    'pl-bit-masks': prog`
int p = 5;   // @start
p = p | 2;   // @set
p = p & ~4;   // @clear
p = p ^ 1;   // @flip
std::cout << (p & 2) << "\n";   // @test
`,
    'pl-bit-colour': prog`
int color = 0xFF8800;   // @start
int red = color >> 16;   // @red
int green = (color >> 8) & 0xFF;   // @slide,mask
int blue = color & 0xFF;   // @blue
std::cout << red << " "   // @print
  << green << " "   // @print
  << blue << "\n";   // @print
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
      code: 'int n = 0b1101;\nstd::bitset<8>(n)',
      rows: {
        binary: { code: '0b1101', look: '0b1101' },
        hexa: { code: '0xD', look: '0xD' },
        show: { code: 'std::bitset<8>(n)', look: 'std::bitset', note: 'Needs #include <bitset>.' },
        zero: { code: '010', look: '010', means: '8', note: 'Gives 8: a 0 in front means base 8.' },
      },
    },
    operators: {
      code: 'a & b\na | b\na ^ b\n~a',
      rows: {
        and: { code: 'a & b', look: '&' },
        or: { code: 'a | b', look: '|' },
        xor: { code: 'a ^ b', look: '^' },
        not: { code: '~a', look: '~a' },
        even: { code: 'n & 1 == 0', look: 'n & 1 == 0', means: 'bad', note: 'Wrong: == goes first. Write (n & 1) == 0.' },
      },
    },
    shifts: {
      code: '1 << 3\n20 >> 2',
      rows: {
        left: { code: '1 << 3', look: '<<' },
        right: { code: '20 >> 2', look: '>>' },
        neg: { code: '-8 >> 1', look: '-8 >> 1', note: 'Gives -4.' },
        plus: { code: '1 << 3 + 1', look: '1 << 3 + 1', means: '16', note: 'Gives 16: + goes first.' },
        far: { code: '1 << 40', look: '1 << 40', means: 'ub', note: 'Undefined: an int has only 32 places.' },
      },
    },
    masks: {
      code: 'p | 4\np & ~4\np ^ 4\np & 4',
      rows: {
        on: { code: 'p | 4', look: '|' },
        off: { code: 'p & ~4', look: '& ~' },
        flip: { code: 'p ^ 4', look: '^' },
        ask: { code: '(p & 4) != 0', look: '(p & 4) != 0' },
      },
    },
    hex: {
      code: '(color >> 8) & 0xFF\nstd::cout << std::hex << n',
      rows: {
        part: { code: '(color >> 8) & 0xFF', look: '(color >> 8) & 0xFF' },
        join: { code: '(r << 16) | (g << 8) | b', look: '(r << 16) | (g << 8) | b' },
        show: { code: 'std::cout << std::hex << n', look: 'std::hex', note: 'Stays on until you send std::dec.' },
      },
    },
  },
  labs: {
    'read-row': {
      code: prog`
#include <iostream>

int main() {
    int n = 0b1010;
    std::cout << n << "\n";
}
`,
      out: '10\n',
    },
    and: {
      code: prog`
#include <iostream>

int main() {
    std::cout << (6 & 3) << "\n";
}
`,
      out: '2\n',
    },
    slide: {
      code: prog`
#include <iostream>

int main() {
    std::cout << (3 << 2) << "\n";
    std::cout << (20 >> 2) << "\n";
}
`,
      out: '12\n5\n',
    },
    ask: {
      code: prog`
#include <iostream>

int main() {
    int p = 9;
    std::cout << (p & 8) << "\n";
}
`,
      out: '8\n',
    },
    green: {
      code: prog`
#include <iostream>

int main() {
    int color = 0x0A1405;
    std::cout << ((color >> 8) & 0xFF) << "\n";
}
`,
      out: '20\n',
    },
  },
  breaks: {
    octal: {
      code: prog`
#include <iostream>

int main() {
    int seat = 010;
    std::cout << seat << "\n";
}
`,
      line: 4,
      kind: 'wrong',
      shows: '8\n',
      why: 'A 0 in front switches to base 8, where 10 means eight. Leave the 0 out.',
      fix: prog`
#include <iostream>

int main() {
    int seat = 10;
    std::cout << seat << "\n";
}
`,
      out: '10\n',
    },
    brackets: {
      code: prog`
#include <iostream>

int main() {
    int n = 6;
    std::cout << (n & 1 == 0) << "\n";
}
`,
      line: 5,
      kind: 'wrong',
      shows: '0\n',
      why: '== goes before &, so it asks whether 1 equals 0, and combines that "no" with n. Put brackets around n & 1.',
      fix: prog`
#include <iostream>

int main() {
    int n = 6;
    std::cout << ((n & 1) == 0) << "\n";
}
`,
      out: '1\n',
    },
    plus: {
      code: prog`
#include <iostream>

int main() {
    std::cout << (1 << 3 + 1) << "\n";
}
`,
      line: 4,
      kind: 'wrong',
      shows: '16\n',
      why: '+ goes before <<, so the bit slides 4 places. Put brackets around the shift.',
      fix: prog`
#include <iostream>

int main() {
    std::cout << ((1 << 3) + 1) << "\n";
}
`,
      out: '9\n',
    },
    twice: {
      code: prog`
#include <iostream>

int main() {
    int p = 1;
    p = p + 2;
    p = p + 2;
    std::cout << p << "\n";
}
`,
      line: [5, 6],
      kind: 'wrong',
      shows: '5\n',
      why: 'Adding 2 to a row that already has it carries over into the next switch. | leaves a switch that is on alone.',
      fix: prog`
#include <iostream>

int main() {
    int p = 1;
    p = p | 2;
    p = p | 2;
    std::cout << p << "\n";
}
`,
      out: '3\n',
    },
    'no-mask': {
      code: prog`
#include <iostream>

int main() {
    int color = 0x0A1405;
    std::cout << (color >> 8) << "\n";
}
`,
      line: 5,
      kind: 'wrong',
      shows: '2580\n',
      why: 'Red is still there, in front of green. & 0xFF keeps only the last 8 bits.',
      fix: prog`
#include <iostream>

int main() {
    int color = 0x0A1405;
    std::cout << ((color >> 8) & 0xFF) << "\n";
}
`,
      out: '20\n',
    },
  },
  arrange: {
    'take-green': {
      before: '#include <iostream>\n\nint main() {\n    int color = 0x0A1405;',
      lines: [
        '    color = color >> 8;',
        '    int green = color & {{0xFF|0x0F|8}};',
        '    std::cout << green << "\\n";',
      ],
      after: '}',
      out: '20\n',
    },
    'on-then-slide': {
      before: '#include <iostream>\n\nint main() {\n    int p = 1;',
      lines: [
        '    p = p | {{4|2|8}};',
        '    p = p << 1;',
        '    std::cout << p << "\\n";',
      ],
      after: '}',
      out: '10\n',
    },
  },
  makes: {
    lamps: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads today.
    int today;
    std::cin >> today;

    int code = 100101;
    std::cout << code + today << "\n";
}
`,
      idiom: 'Long rows get a separator: `0b10\'0101`.',
    },
    changed: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads before and after.
    int before, after;
    std::cin >> before >> after;

    std::cout << (before & after) << "\n";
}
`,
      idiom: '`^` is the usual way to ask what changed. An answer of 0 means: nothing.',
    },
    power: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads n.
    int n;
    std::cin >> n;

    std::cout << n << "\n";
}
`,
      idiom: '`1 << n` is the usual way. From 31 places on, start with `1LL`.',
    },
    'switch-off': {
      starter: prog`
#include <iostream>

int main() {
    // This part reads lights.
    int lights;
    std::cin >> lights;

    std::cout << lights << "\n";
}
`,
      idiom: 'With a name for the mask it reads like a sentence: `lights & ~kitchen`.',
    },
    pack: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads r, g and b.
    int r, g, b;
    std::cin >> r >> g >> b;

    std::cout << (r | g | b) << "\n";
}
`,
      idiom: 'To see the parts again, print in hex: `std::hex` shows ff8800.',
    },
  },
  questions: {
    'pb-comb-trace': { code: 'std::cout << (9 | 5) << "\\n";' },
    'pb-mask-trace': { code: 'int p = 6;\np = p ^ 2;\nstd::cout << p << "\\n";' },
  },
}
export default pack
