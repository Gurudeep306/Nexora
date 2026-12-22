import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Bits and bitwise operators in C. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-bit-row': prog`
int n = {=n};   // @start,worth,add
printf("%d\n", n);   // @print
`,
    'pl-bit-combine': prog`
int a = {=a};   // @start
int b = {=b};   // @start
printf("%d\n", a & b);   // @and
printf("%d\n", a | b);   // @or
printf("%d\n", a ^ b);   // @xor
`,
    'pl-bit-shift': prog`
int n = 5;   // @start
n = n << 1;   // @left
n = n << 2;   // @left2
n = n >> 4;   // @right
printf("%d\n", n);   // @print
`,
    'pl-bit-masks': prog`
int p = 5;   // @start
p = p | 2;   // @set
p = p & ~4;   // @clear
p = p ^ 1;   // @flip
printf("%d\n", p & 2);   // @test
`,
    'pl-bit-colour': prog`
int color = 0xFF8800;   // @start
int red = color >> 16;   // @red
int green = (color >> 8) & 0xFF;   // @slide,mask
int blue = color & 0xFF;   // @blue
printf("%d %d %d\n",   // @print
  red, green, blue);   // @print
`,
  },
  syntax: {
    binary: [
      ['0x', 'the next digits are in base 16'],
      ['D', 'one hex digit is four bits: 1101'],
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
      code: 'int n = 0xD;',
      rows: {
        binary: { none: true, instead: 'Not before C23. Write hex: 0xD is 1101.' },
        hexa: { code: '0xD', look: '0xD' },
        show: { none: true, instead: 'No quick way before C23: you print the bits one by one.' },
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
        neg: { code: '-8 >> 1', look: '-8 >> 1', note: 'Gives -4 with every usual compiler.' },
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
      code: '(color >> 8) & 0xFF\nprintf("%x\\n", n)',
      rows: {
        part: { code: '(color >> 8) & 0xFF', look: '(color >> 8) & 0xFF' },
        join: { code: '(r << 16) | (g << 8) | b', look: '(r << 16) | (g << 8) | b' },
        show: { code: 'printf("%x\\n", n)', look: '%x' },
      },
    },
  },
  labs: {
    'read-row': {
      code: prog`
#include <stdio.h>

int main(void) {
    int n = 0xA;
    printf("%d\n", n);
    return 0;
}
`,
      out: '10\n',
      ask: { q: 'A in hex is 1010 in bits. What is printed?' },
    },
    and: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("%d\n", 6 & 3);
    return 0;
}
`,
      out: '2\n',
    },
    slide: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("%d\n", 3 << 2);
    printf("%d\n", 20 >> 2);
    return 0;
}
`,
      out: '12\n5\n',
    },
    ask: {
      code: prog`
#include <stdio.h>

int main(void) {
    int p = 9;
    printf("%d\n", p & 8);
    return 0;
}
`,
      out: '8\n',
    },
    green: {
      code: prog`
#include <stdio.h>

int main(void) {
    int color = 0x0A1405;
    printf("%d\n", (color >> 8) & 0xFF);
    return 0;
}
`,
      out: '20\n',
    },
  },
  breaks: {
    octal: {
      code: prog`
#include <stdio.h>

int main(void) {
    int seat = 010;
    printf("%d\n", seat);
    return 0;
}
`,
      line: 4,
      kind: 'wrong',
      shows: '8\n',
      why: 'A 0 in front switches to base 8, where 10 means eight. Leave the 0 out.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int seat = 10;
    printf("%d\n", seat);
    return 0;
}
`,
      out: '10\n',
    },
    brackets: {
      code: prog`
#include <stdio.h>

int main(void) {
    int n = 6;
    printf("%d\n", n & 1 == 0);
    return 0;
}
`,
      line: 5,
      kind: 'wrong',
      shows: '0\n',
      why: '== goes before &, so it asks whether 1 equals 0, and combines that "no" with n. Put brackets around n & 1.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int n = 6;
    printf("%d\n", (n & 1) == 0);
    return 0;
}
`,
      out: '1\n',
    },
    plus: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("%d\n", 1 << 3 + 1);
    return 0;
}
`,
      line: 4,
      kind: 'wrong',
      shows: '16\n',
      why: '+ goes before <<, so the bit slides 4 places. Put brackets around the shift.',
      fix: prog`
#include <stdio.h>

int main(void) {
    printf("%d\n", (1 << 3) + 1);
    return 0;
}
`,
      out: '9\n',
    },
    twice: {
      code: prog`
#include <stdio.h>

int main(void) {
    int p = 1;
    p = p + 2;
    p = p + 2;
    printf("%d\n", p);
    return 0;
}
`,
      line: [5, 6],
      kind: 'wrong',
      shows: '5\n',
      why: 'Adding 2 to a row that already has it carries over into the next switch. | leaves a switch that is on alone.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int p = 1;
    p = p | 2;
    p = p | 2;
    printf("%d\n", p);
    return 0;
}
`,
      out: '3\n',
    },
    'no-mask': {
      code: prog`
#include <stdio.h>

int main(void) {
    int color = 0x0A1405;
    printf("%d\n", color >> 8);
    return 0;
}
`,
      line: 5,
      kind: 'wrong',
      shows: '2580\n',
      why: 'Red is still there, in front of green. & 0xFF keeps only the last 8 bits.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int color = 0x0A1405;
    printf("%d\n", (color >> 8) & 0xFF);
    return 0;
}
`,
      out: '20\n',
    },
  },
  arrange: {
    'take-green': {
      before: '#include <stdio.h>\n\nint main(void) {\n    int color = 0x0A1405;',
      lines: [
        '    color = color >> 8;',
        '    int green = color & {{0xFF|0x0F|8}};',
        '    printf("%d\\n", green);',
      ],
      after: '    return 0;\n}',
      out: '20\n',
    },
    'on-then-slide': {
      before: '#include <stdio.h>\n\nint main(void) {\n    int p = 1;',
      lines: [
        '    p = p | {{4|2|8}};',
        '    p = p << 1;',
        '    printf("%d\\n", p);',
      ],
      after: '    return 0;\n}',
      out: '10\n',
    },
  },
  makes: {
    lamps: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads today.
    int today;
    scanf("%d", &today);

    int code = 100101;
    printf("%d\n", code + today);
    return 0;
}
`,
      idiom: 'Bits are written in hex: one digit for every four, so `0x25`.',
    },
    changed: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads before and after.
    int before, after;
    scanf("%d %d", &before, &after);

    printf("%d\n", before & after);
    return 0;
}
`,
      idiom: '`^` is the usual way to ask what changed. An answer of 0 means: nothing.',
    },
    power: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads n.
    int n;
    scanf("%d", &n);

    printf("%d\n", n);
    return 0;
}
`,
      idiom: '`1 << n` is the usual way. From 31 places on, start with `1LL`.',
    },
    'switch-off': {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads lights.
    int lights;
    scanf("%d", &lights);

    printf("%d\n", lights);
    return 0;
}
`,
      idiom: 'With a name for the mask it reads like a sentence: `lights & ~KITCHEN`.',
    },
    pack: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads r, g and b.
    int r, g, b;
    scanf("%d %d %d", &r, &g, &b);

    printf("%d\n", r | g | b);
    return 0;
}
`,
      idiom: 'To see the parts again, print in hex: `%06X` shows FF8800.',
    },
  },
  questions: {
    'pb-comb-trace': { code: 'printf("%d\\n", 9 | 5);' },
    'pb-mask-trace': { code: 'int p = 6;\np = p ^ 2;\nprintf("%d\\n", p);' },
  },
}
export default pack
