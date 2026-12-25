import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Bits and bitwise operators in Java. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-bit-row': prog`
int n = {=n};   // @start,worth,add
System.out.println(n);   // @print
`,
    'pl-bit-combine': prog`
int a = {=a};   // @start
int b = {=b};   // @start
System.out.println(a & b);   // @and
System.out.println(a | b);   // @or
System.out.println(a ^ b);   // @xor
`,
    'pl-bit-shift': prog`
int n = 5;   // @start
n = n << 1;   // @left
n = n << 2;   // @left2
n = n >> 4;   // @right
System.out.println(n);   // @print
`,
    'pl-bit-masks': prog`
int p = 5;   // @start
p = p | 2;   // @set
p = p & ~4;   // @clear
p = p ^ 1;   // @flip
System.out.println(p & 2);   // @test
`,
    'pl-bit-colour': prog`
int color = 0xFF8800;   // @start
int red = color >> 16;   // @red
int green = (color >> 8) & 0xFF;   // @slide,mask
int blue = color & 0xFF;   // @blue
System.out.println(red + " "   // @print
  + green + " " + blue);   // @print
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
      code: 'int n = 0b1101;\nInteger.toBinaryString(n);',
      rows: {
        binary: { code: '0b1101', look: '0b1101' },
        hexa: { code: '0xD', look: '0xD' },
        show: { code: 'Integer.toBinaryString(n)', look: 'toBinaryString' },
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
        even: { code: 'n & 1 == 0', look: 'n & 1 == 0', means: 'err', note: 'An error: write (n & 1) == 0.' },
      },
    },
    shifts: {
      code: '1 << 3\n20 >> 2',
      rows: {
        left: { code: '1 << 3', look: '<<' },
        right: { code: '20 >> 2', look: '>>' },
        neg: { code: '-8 >>> 1', look: '>>>', note: '>> gives -4. >>> fills with zeros instead.' },
        plus: { code: '1 << 3 + 1', look: '1 << 3 + 1', means: '16', note: 'Gives 16: + goes first.' },
        far: { code: '1 << 40', look: '1 << 40', means: '256', note: 'Gives 256: only 40 - 32 = 8 places count.' },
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
      code: '(color >> 8) & 0xFF\nInteger.toHexString(n)',
      rows: {
        part: { code: '(color >> 8) & 0xFF', look: '(color >> 8) & 0xFF' },
        join: { code: '(r << 16) | (g << 8) | b', look: '(r << 16) | (g << 8) | b' },
        show: { code: 'Integer.toHexString(n)', look: 'toHexString' },
      },
    },
  },
  labs: {
    'read-row': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int n = 0b1010;
        System.out.println(n);
    }
}
`,
      out: '10\n',
    },
    and: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println(6 & 3);
    }
}
`,
      out: '2\n',
    },
    slide: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println(3 << 2);
        System.out.println(20 >> 2);
    }
}
`,
      out: '12\n5\n',
    },
    ask: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int p = 9;
        System.out.println(p & 8);
    }
}
`,
      out: '8\n',
    },
    green: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int color = 0x0A1405;
        System.out.println((color >> 8) & 0xFF);
    }
}
`,
      out: '20\n',
    },
  },
  breaks: {
    octal: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int seat = 010;
        System.out.println(seat);
    }
}
`,
      line: 3,
      kind: 'wrong',
      shows: '8\n',
      why: 'A 0 in front switches to base 8, where 10 means eight. Leave the 0 out.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int seat = 10;
        System.out.println(seat);
    }
}
`,
      out: '10\n',
    },
    brackets: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int n = 6;
        System.out.println(n & 1 == 0);
    }
}
`,
      line: 4,
      kind: 'compile',
      shows: 'Main.java:4: error: bad operand types for binary operator \'&\'\n        System.out.println(n & 1 == 0);\n                             ^\n  first type:  int\n  second type: boolean',
      match: 'bad operand types',
      why: '== goes before &, so Java would combine a number with a yes or no. Put brackets around n & 1.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int n = 6;
        System.out.println((n & 1) == 0);
    }
}
`,
      out: 'true\n',
    },
    plus: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println(1 << 3 + 1);
    }
}
`,
      line: 3,
      kind: 'wrong',
      shows: '16\n',
      why: '+ goes before <<, so the bit slides 4 places. Put brackets around the shift.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println((1 << 3) + 1);
    }
}
`,
      out: '9\n',
    },
    twice: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int p = 1;
        p = p + 2;
        p = p + 2;
        System.out.println(p);
    }
}
`,
      line: [4, 5],
      kind: 'wrong',
      shows: '5\n',
      why: 'Adding 2 to a row that already has it carries over into the next switch. | leaves a switch that is on alone.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int p = 1;
        p = p | 2;
        p = p | 2;
        System.out.println(p);
    }
}
`,
      out: '3\n',
    },
    'no-mask': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int color = 0x0A1405;
        System.out.println(color >> 8);
    }
}
`,
      line: 4,
      kind: 'wrong',
      shows: '2580\n',
      why: 'Red is still there, in front of green. & 0xFF keeps only the last 8 bits.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int color = 0x0A1405;
        System.out.println((color >> 8) & 0xFF);
    }
}
`,
      out: '20\n',
    },
  },
  arrange: {
    'take-green': {
      before: 'public class Main {\n    public static void main(String[] args) {\n        int color = 0x0A1405;',
      lines: [
        '        color = color >> 8;',
        '        int green = color & {{0xFF|0x0F|8}};',
        '        System.out.println(green);',
      ],
      after: '    }\n}',
      out: '20\n',
    },
    'on-then-slide': {
      before: 'public class Main {\n    public static void main(String[] args) {\n        int p = 1;',
      lines: [
        '        p = p | {{4|2|8}};',
        '        p = p << 1;',
        '        System.out.println(p);',
      ],
      after: '    }\n}',
      out: '10\n',
    },
  },
  makes: {
    lamps: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads today.
        Scanner in = new Scanner(System.in);
        int today = in.nextInt();

        int code = 100101;
        System.out.println(code + today);
    }
}
`,
      idiom: 'Long rows get a separator: `0b10_0101`.',
    },
    changed: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads before and after.
        Scanner in = new Scanner(System.in);
        int before = in.nextInt();
        int after = in.nextInt();

        System.out.println(before & after);
    }
}
`,
      idiom: '`^` is the usual way to ask what changed. An answer of 0 means: nothing.',
    },
    power: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads n.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        System.out.println(n);
    }
}
`,
      idiom: '`1 << n` is the usual way. From 31 places on, start with `1L`.',
    },
    'switch-off': {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads lights.
        Scanner in = new Scanner(System.in);
        int lights = in.nextInt();

        System.out.println(lights);
    }
}
`,
      idiom: 'With a name for the mask it reads like a sentence: `lights & ~KITCHEN`.',
    },
    pack: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads r, g and b.
        Scanner in = new Scanner(System.in);
        int r = in.nextInt();
        int g = in.nextInt();
        int b = in.nextInt();

        System.out.println(r | g | b);
    }
}
`,
      idiom: 'To see the parts again, print in hex: `%06X` shows FF8800.',
    },
  },
  questions: {
    'pb-comb-trace': { code: 'System.out.println(9 | 5);' },
    'pb-mask-trace': { code: 'int p = 6;\np = p ^ 2;\nSystem.out.println(p);' },
  },
}
export default pack
