import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Arrays and ArrayList. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-arr-index': prog`
// a: the numbers in the picture   @start
System.out.println(a[i]);         // @where,read
// the next line                     @after
`,
    'pl-arr-bounds': prog`
int[] a = {3, 1, 4, 1, 5};        // @start
System.out.println(a[i]);         // @ask,read,stop
`,
    'pl-arr-insert': prog`
// xs: the list in the picture   @start
xs.add(at, 15);                   // @shift,put
System.out.println(xs);           // @after
`,
    'pl-arr-grow': prog`
List<Integer> xs =
    new ArrayList<>(4);            // @start
for (int x = 1; x <= n; x++) {
    // full? a bigger block          @full,bigger,copy,free
    xs.add(x);                    // @push
}
System.out.println(xs.size());    // @after
`,
  },
  syntax: {
    fixed: [
      ['int[]', 'a row of whole numbers'],
      ' a = ',
      ['{3, 1, 4, 1, 5}', 'the values; the length is now 5 for ever'],
      ';\n',
      ['a[2]', 'the third item: positions start at 0'],
      ' = ',
      ['9', 'the 4 is replaced; nothing moves'],
      ';\nSystem.out.println(',
      ['a.length', 'how many items: 5. No brackets after it'],
      ');\nSystem.out.println(',
      ['a[a.length - 1]', 'the last item'],
      ');',
    ],
    safe: [
      'if (',
      ['i >= 0', 'not below 0'],
      ' && ',
      ['i < a.length', 'and not past the last one'],
      ') {\n    ',
      ['System.out.println(a[i]);', 'safe: the position exists'],
      '\n} else {\n    ',
      ['System.out.println("no item " + i);', 'the array was never asked'],
      '\n}',
    ],
    ops: [
      ['List<Integer>', 'a list of whole numbers; int is written Integer here'],
      ' xs = ',
      ['new ArrayList<>()', 'an empty list'],
      ';\n',
      ['xs.add(20);', 'add at the end'],
      '\n',
      ['xs.add(0, 10);', 'put 10 at position 0; the rest move right'],
      '\n',
      ['xs.remove(0);', 'take out position 0; the rest move left'],
      '\n',
      ['xs.removeLast();', 'take out the last one (since Java 21)'],
    ],
    reserve: [
      'List<Integer> xs = new ArrayList<>(',
      ['1000', 'room for 1000; the list is still empty'],
      ');\n',
      ['xs.add(7);', 'goes into place 0 and moves nothing'],
      '\n',
      ['xs.size()', '1: it counts items, not room'],
    ],
  },
  bridge: {
    fixed: {
      code: 'int[] a = {3, 1, 4, 1, 5};\na[2] = 9;\nSystem.out.println(a.length);',
      rows: {
        make: { code: 'int[] a = {3, 1, 4, 1, 5};', look: 'int[]', means: 'fixed' },
        zeros: { code: 'new int[5]', look: 'new' },
        length: { code: 'a.length', look: '.length' },
        last: { code: 'a[a.length - 1]', look: 'n-1' },
        copy: { code: 'int[] b = a;', look: '=', means: 'shared', note: 'Two names, one array. For a copy, write `a.clone()`.' },
      },
    },
    safe: {
      code: 'if (i >= 0 && i < a.length) {\n    System.out.println(a[i]);\n}',
      rows: {
        past: { code: 'a[5]', look: 'a[5]', means: 'exception', note: 'ArrayIndexOutOfBoundsException.' },
        minus: { code: 'a[-1]', look: 'a[-1]', means: 'exception', note: 'The same exception.' },
        checked: { code: 'if (i >= 0 && i < a.length)', look: '&&' },
      },
    },
    ops: {
      code: 'List<Integer> xs = new ArrayList<>();\nxs.add(20);\nxs.add(1, 15);\nxs.remove(1);\nxs.removeLast();',
      rows: {
        empty: { code: 'new ArrayList<>()', look: 'ArrayList' },
        add: { code: 'xs.add(20)', look: 'add' },
        insert: { code: 'xs.add(1, 15)', look: 'add(,)' },
        remove: { code: 'xs.remove(1)', look: 'remove(1)' },
        pop: { code: 'xs.removeLast()', look: 'removeLast', note: 'Before Java 21: `xs.remove(xs.size() - 1)`.' },
        value: { code: 'xs.remove(Integer.valueOf(7))', look: 'valueOf', means: 'first', note: '`xs.remove(7)` would take out position 7.' },
      },
    },
    reserve: {
      code: 'List<Integer> xs = new ArrayList<>(1000);',
      rows: {
        see: { none: true, instead: 'ArrayList hides it. You only see `xs.size()`.' },
        ask: { code: 'new ArrayList<>(1000)', look: 'ArrayList' },
        factor: { code: 'half as much again', look: 'half', note: 'Room for 10 becomes 15, then 22.' },
      },
    },
  },
  labs: {
    change: {
      code: prog`
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        int[] a = {3, 1, 4, 1, 5};
        a[2] = 9;
        System.out.println(Arrays.toString(a));
        System.out.println("length " + a.length);
        System.out.println("last " + a[a.length - 1]);
    }
}
`,
      out: '[3, 1, 9, 1, 5]\nlength 5\nlast 5\n',
    },
    safe: {
      code: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int[] a = {3, 1, 4, 1, 5};
        int i = new Scanner(System.in).nextInt();
        if (i >= 0 && i < a.length) {
            System.out.println(a[i]);
        } else {
            System.out.println("no item " + i);
        }
    }
}
`,
      out: 'no item 5\n',
    },
    follow: {
      code: prog`
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> xs = new ArrayList<>(List.of(10, 20, 30));
        xs.add(1, 15);
        xs.remove(0);
        xs.add(40);
        System.out.println(xs);
    }
}
`,
      out: '[15, 20, 30, 40]\n',
    },
    copies: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        // ArrayList hides its capacity, so this counts the same steps by hand.
        int length = 0, capacity = 0, copied = 0;
        for (int x = 0; x < 10; x++) {
            if (length == capacity) {
                copied += length;       // everything moves
                capacity = capacity == 0 ? 1 : capacity * 2;
                System.out.println("room for " + capacity);
            }
            length++;
        }
        System.out.println("copied " + copied);
    }
}
`,
      out: 'room for 1\nroom for 2\nroom for 4\nroom for 8\nroom for 16\ncopied 15\n',
    },
  },
  breaks: {
    'from-one': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int[] a = {3, 1, 4, 1, 5};
        int total = 0;
        for (int i = 1; i < a.length; i++) {
            total += a[i];
        }
        System.out.println(total);
    }
}
`,
      line: 5,
      kind: 'wrong',
      shows: '11\n',
      why: 'The count starts at 1, but the first item is at 0. The 3 was never added.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int[] a = {3, 1, 4, 1, 5};
        int total = 0;
        for (int i = 0; i < a.length; i++) {
            total += a[i];
        }
        System.out.println(total);
    }
}
`,
      out: '14\n',
    },
    'too-far': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int[] a = {3, 1, 4, 1, 5};
        for (int i = 0; i <= a.length; i++) {
            System.out.println(a[i]);
        }
    }
}
`,
      line: 4,
      kind: 'runtime',
      shows: '3\n1\n4\n1\n5\nException in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 5 out of bounds for length 5\n\tat Main.main(Main.java:5)\n',
      match: 'Index 5 out of bounds for length 5',
      why: 'The five items were printed first. Then the loop asked for position 5, and there is none.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int[] a = {3, 1, 4, 1, 5};
        for (int x : a) {
            System.out.println(x);
        }
    }
}
`,
      out: '3\n1\n4\n1\n5\n',
    },
    slip: {
      code: prog`
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> xs = new ArrayList<>(List.of(5, 7, 1));
        xs.remove(1);                  // take out the 1
        System.out.println(xs);
    }
}
`,
      line: 7,
      kind: 'wrong',
      shows: '[5, 1]\n',
      why: 'A plain number is read as a position. The 7 at position 1 went, and the 1 is still there.',
      fix: prog`
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> xs = new ArrayList<>(List.of(5, 7, 1));
        xs.remove(Integer.valueOf(1)); // the value 1
        System.out.println(xs);
    }
}
`,
      out: '[5, 7]\n',
    },
    'one-more': {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int length = 0, capacity = 1, copied = 0;
        for (int x = 0; x < 100; x++) {
            if (length == capacity) {
                copied += length;
                capacity += 1;
            }
            length++;
        }
        System.out.println("copied " + copied);
    }
}
`,
      line: 7,
      kind: 'wrong',
      shows: 'copied 4950\n',
      why: 'The list is full again after every single item, so every new item moves all the others.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int length = 0, capacity = 1, copied = 0;
        for (int x = 0; x < 100; x++) {
            if (length == capacity) {
                copied += length;
                capacity *= 2;
            }
            length++;
        }
        System.out.println("copied " + copied);
    }
}
`,
      out: 'copied 127\n',
    },
  },
  arrange: {
    swap: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        int[] a = {3, 1, 4, 1, 5};',
      lines: ['        int keep = a[{{0|1}}];', '        a[0] = a[{{4|1}}];', '        a[4] = {{keep|a[0]}};'],
      after: '        System.out.println(a[0]);\n        System.out.println(a[4]);\n    }\n}',
      out: '5\n3\n',
    },
    steps: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        int[] a = {5, 9, 2, 8};',
      lines: ['        for (int i = 0; i < {{a.length - 1|a.length}}; i++) {', '            int step = a[{{i + 1|i}}] - a[i];', '            System.out.println(step);', '        }'],
      after: '    }\n}',
      out: '4\n-7\n6\n',
    },
    pile: {
      before: 'import java.util.ArrayList;\nimport java.util.List;\n\npublic class Main {\n    public static void main(String[] args) {',
      lines: ['        List<Integer> xs = new ArrayList<>();', '        xs.add(4);', '        xs.add(8);', '        xs.{{removeLast|removeFirst}}();', '        xs.add(6);', '        System.out.println(xs);'],
      after: '    }\n}',
      out: '[4, 6]\n',
    },
    rule: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        int length = 0, capacity = 1;\n        for (int x = 0; x < 5; x++) {',
      lines: ['            if (length {{==|<}} capacity) {', '                capacity = capacity {{* 2|+ 2}};', '            }', '            length++;', '        }', '        System.out.println(capacity);'],
      after: '    }\n}',
      out: '8\n',
    },
  },
  makes: {
    backwards: { idiom: 'Since Java 21: `for (int x : xs.reversed())`.', starter: 'import java.util.ArrayList;\nimport java.util.List;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        List<Integer> xs = new ArrayList<>();\n        while (in.hasNextInt()) xs.add(in.nextInt());\n\n        // your code here: xs.get(i) reads one item\n    }\n}\n' },
    lookup: { idiom: 'Test the position first. Catching the exception instead is seen as bad style.', starter: 'import java.util.ArrayList;\nimport java.util.List;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        int i = in.nextInt();\n        List<Integer> xs = new ArrayList<>();\n        while (in.hasNextInt()) xs.add(in.nextInt());\n\n        // your code here: xs.get(i) reads one item\n    }\n}\n' },
    undo: { idiom: 'For a pure stack, Java programmers take an `ArrayDeque` with `push` and `pop`.', starter: 'import java.util.ArrayList;\nimport java.util.List;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        List<Integer> xs = new ArrayList<>();\n        while (in.hasNextInt()) xs.add(in.nextInt());\n\n        // your code here\n    }\n}\n' },
    room: { idiom: 'ArrayList grows by half, not by double. Never rely on the exact number.', starter: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        int n = new Scanner(System.in).nextInt();\n\n        // your code here\n    }\n}\n' },
  },
  questions: {
    'ar-fix-second': { code: 'int[] a = {3, 1, 4};\nint[] b = a;\nb[0] = 99;\nSystem.out.println(a[0]);', explain: '`b = a` made a second name, not a second row. For a copy, write `a.clone()`.' },
    'ar-bnd-three': { explain: 'Java throws an ArrayIndexOutOfBoundsException. The positions are 0, 1 and 2.' },
    'ar-lst-add': { options: ['xs.add(40)', 'xs.push(40)', 'xs.add(0, 40)'], answer: 0, miss: ['', 'An ArrayList has no push.', 'That puts it in front, and every other item moves.'], explain: '`add` with one value puts it at the end. With two, the first is the position.' },
  },
}
export default pack
