import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-pass-copy': prog`
static int grow(int n) {
    n += {=add};                 // @change
    return n;                    // @give
}
// in main
int x = {=x};                    // @start
grow(x);                         // @call1,ret1
x = grow(x);                     // @call2,ret2
System.out.println(x);           // @done`,
    'pl-pass-swap': prog`
static void swap(int[] xs) {     // @call
    int old = xs[0];             // @keep
    xs[0] = xs[1];               // @first
    xs[1] = old;                 // @second
}
// in main
int[] pair = {a, b};             // @start
swap(pair);                      // @call
System.out.println(pair[0]
    + " " + pair[1]);            // @done`,
    'pl-pass-share': prog`
static void change(int[] xs) {   // @call
    xs[0] = 9;                   // @put
    xs = new int[] {0};          // @point
}
// in main
change(nums);                    // @start
System.out.println(nums[0]);     // @done`,
    'pl-pass-lend': prog`
static int total(int[] xs) {     // @call
    int sum = 0;
    for (int x : xs) sum += x;   // @add
    return sum;                  // @give
}
// in main
System.out.println(total(nums)); // @start,done`,
    'pl-pass-string': prog`
static void shout(String s) {    // @call
    s = s + "!";                 // @add
}
// in main
shout(word);                     // @start
System.out.println(word);        // @done`,
  },
  syntax: {
    values: [
      ['x', 'the caller\'s box: gets the new value'],
      ' = ',
      ['grow', 'works on its own copy'],
      '(',
      ['x', 'read here, and copied in'],
      ');',
    ],
    references: [
      'int[] pair = ',
      ['{a, b}', 'both numbers in one array'],
      ';\nswap(',
      ['pair', 'the way to the array goes in'],
      ');\n\nstatic void swap(int[] xs) {\n    int old = ',
      ['xs[0]', 'the caller\'s first number'],
      ';',
    ],
    sharing: [
      'static void change(int[] xs) {\n    ',
      ['xs[0] = 9;', 'writes into the caller\'s array'],
      '\n    ',
      ['xs = new int[] {0};', 'moves only this name'],
      '\n}',
    ],
    readonly: [
      'int[] own = ',
      ['xs.clone()', 'a copy to do with as you like'],
      ';\n',
      ['Arrays.sort', 'sorts the array it is given'],
      '(',
      ['own', 'the copy, so xs stays'],
      ');',
    ],
    strings: [
      'static String shout(String s) {\n    return ',
      ['s + "!"', 'builds a new text'],
      ';\n}\n\n',
      ['word', 'now leads to the new text'],
      ' = shout(word);',
    ],
  },
  bridge: {
    values: {
      code: prog`
static int grow(int n) {
    n += 10;
    return n;
}

x = grow(x);`,
      rows: {
        call: { code: 'grow(x)', look: 'grow(x)', note: 'x is copied.' },
        change: { code: 'n += 10', look: 'n += 10' },
        back: { code: 'x = grow(x)', look: 'x = grow(x)' },
      },
    },
    references: {
      code: prog`
static void swap(int[] xs) {
    int old = xs[0];
    xs[0] = xs[1];
    xs[1] = old;
}

swap(pair);`,
      rows: {
        takes: { code: 'int[] xs', look: 'int[] xs', note: 'Numbers alone cannot be reached. An array can.' },
        call: { code: 'swap(pair)', look: 'swap(pair)' },
        touch: { code: 'xs[0] = …', look: 'xs[0]' },
      },
    },
    sharing: {
      code: prog`
static void change(int[] xs) {
    xs[0] = 9;
}

change(nums);`,
      rows: {
        what: { code: 'change(nums)', look: 'change(nums)', means: 'shares', note: 'Both names lead to one array.' },
        item: { code: 'xs[0] = 9', look: 'xs[0] = 9', means: 'seen', note: 'The caller sees it.' },
        copy: { code: 'nums.clone()', look: 'nums.clone()' },
      },
    },
    readonly: {
      code: prog`
static int total(int[] xs) {
    int sum = 0;
    for (int x : xs) {
        sum += x;
    }
    return sum;
}`,
      rows: {
        promise: { none: true, instead: 'Pass a List.of(…), or a copy. final protects only the name.' },
        fixed: { code: 'List.of(1, 2)', look: 'List.of' },
      },
    },
    strings: {
      code: prog`
static String shout(String s) {
    return s + "!";
}

word = shout(word);`,
      rows: {
        inplace: { none: true, instead: 'Build a new text: "H" + s.substring(1)' },
        join: { code: 's + "!"', look: 's + "!"' },
      },
    },
  },
  labs: {
    values: {
      code: prog`
public class Main {
    static int grow(int n) {
        n += 10;
        return n;
    }

    public static void main(String[] args) {
        int x = 5;
        grow(x);
        System.out.println(x);
        x = grow(x);
        System.out.println(x);
    }
}
`,
      out: '5\n15\n',
    },
    references: {
      code: prog`
public class Main {
    static void addTo(int[] total, int n) {
        total[0] += n;
    }

    public static void main(String[] args) {
        int[] total = {5};
        addTo(total, 3);
        addTo(total, 4);
        System.out.println(total[0]);
    }
}
`,
      out: '12\n',
    },
    sharing: {
      code: prog`
public class Main {
    static void change(int[] xs) {
        xs[0] = 9;
        xs = new int[] {0};
        System.out.println("inside: " + xs[0]);
    }

    public static void main(String[] args) {
        int[] nums = {1, 2, 3};
        change(nums);
        System.out.println(nums[0] + " " + nums[1] + " " + nums[2]);
    }
}
`,
      out: 'inside: 0\n9 2 3\n',
    },
    readonly: {
      code: prog`
import java.util.Arrays;

public class Main {
    static int smallest(int[] xs) {
        int[] own = xs.clone();        // a copy to sort
        Arrays.sort(own);
        return own[0];
    }

    public static void main(String[] args) {
        int[] nums = {3, 1, 2};
        System.out.println("smallest " + smallest(nums));
        System.out.println(nums[0] + " " + nums[1] + " " + nums[2]);
    }
}
`,
      out: 'smallest 1\n3 1 2\n',
    },
    strings: {
      code: prog`
public class Main {
    static void shout(String s) {
        s = s + "!";
        System.out.println(s);
    }

    public static void main(String[] args) {
        String word = "hi";
        shout(word);
        System.out.println(word);
    }
}
`,
      out: 'hi!\nhi\n',
    },
  },
  breaks: {
    values: {
      code: prog`
public class Main {
    static void halfOff(int price) {
        price = price / 2;
        System.out.println("sale: " + price);
    }

    public static void main(String[] args) {
        int price = 80;
        halfOff(price);
        System.out.println("to pay: " + price);
    }
}
`,
      kind: 'wrong',
      line: [3, 9],
      shows: 'sale: 40\nto pay: 80\n',
      why: 'halfOff changed its own price. The two only share a name.',
      fix: prog`
public class Main {
    static int halfOff(int price) {
        return price / 2;
    }

    public static void main(String[] args) {
        int price = 80;
        price = halfOff(price);
        System.out.println("to pay: " + price);
    }
}
`,
      out: 'to pay: 40\n',
    },
    references: {
      code: prog`
public class Main {
    static void swap(int a, int b) {
        int old = a;
        a = b;
        b = old;
        System.out.println("inside: " + a + " " + b);
    }

    public static void main(String[] args) {
        int a = 1, b = 2;
        swap(a, b);
        System.out.println("outside: " + a + " " + b);
    }
}
`,
      kind: 'wrong',
      line: [2, 11],
      shows: 'inside: 2 1\noutside: 1 2\n',
      why: 'swap got two copies and swapped those.',
      fix: prog`
public class Main {
    static void swap(int[] xs) {
        int old = xs[0];
        xs[0] = xs[1];
        xs[1] = old;
    }

    public static void main(String[] args) {
        int[] pair = {1, 2};
        swap(pair);
        System.out.println("outside: " + pair[0] + " " + pair[1]);
    }
}
`,
      out: 'outside: 2 1\n',
    },
    queue: {
      code: prog`
import java.util.Arrays;

public class Main {
    static int smallest(int[] xs) {
        Arrays.sort(xs);
        return xs[0];
    }

    public static void main(String[] args) {
        int[] queue = {30, 10, 20};
        System.out.println("smallest: " + smallest(queue));
        System.out.println("first in line: " + queue[0]);
    }
}
`,
      kind: 'wrong',
      line: 5,
      shows: 'smallest: 10\nfirst in line: 10\n',
      why: 'sort works on the shared array. Finding the smallest also shuffled the caller\'s queue.',
      fix: prog`
import java.util.Arrays;

public class Main {
    static int smallest(int[] xs) {
        int[] own = xs.clone();
        Arrays.sort(own);
        return own[0];
    }

    public static void main(String[] args) {
        int[] queue = {30, 10, 20};
        System.out.println("smallest: " + smallest(queue));
        System.out.println("first in line: " + queue[0]);
    }
}
`,
      out: 'smallest: 10\nfirst in line: 30\n',
    },
    readonly: {
      code: prog`
import java.util.List;

public class Main {
    static int first(List<Integer> xs) {
        xs.set(0, 0);
        return xs.get(0);
    }

    public static void main(String[] args) {
        System.out.println(first(List.of(3, 1, 2)));
    }
}
`,
      kind: 'runtime',
      line: 5,
      shows: 'Exception in thread "main" java.lang.UnsupportedOperationException',
      match: 'UnsupportedOperationException',
      why: 'A list from List.of never changes. It guards the caller, but only when the line runs.',
      fix: prog`
import java.util.List;

public class Main {
    static int first(List<Integer> xs) {
        return xs.get(0);
    }

    public static void main(String[] args) {
        System.out.println(first(List.of(3, 1, 2)));
    }
}
`,
      out: '3\n',
    },
    upper: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        String word = "hi";
        word.toUpperCase();
        System.out.println(word);
    }
}
`,
      kind: 'wrong',
      line: 4,
      shows: 'hi\n',
      why: 'toUpperCase makes a new text and hands it back. Nobody stored it.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        String word = "hi";
        word = word.toUpperCase();
        System.out.println(word);
    }
}
`,
      out: 'HI\n',
    },
  },
  arrange: {
    twice: {
      before: prog`
public class Main {`,
      lines: [
        '    static String shout(String s) {',
        '        return {{s + "!"|s|"!"}};',
        '    }',
        '    public static void main(String[] args) {',
        '        String word = "hi";',
        '        word = shout(word);',
        '        word = shout(word);',
        '        System.out.println(word);',
      ],
      after: prog`
    }
}
`,
      out: 'hi!!\n',
    },
    swap: {
      before: prog`
public class Main {
`,
      lines: [
        '    static void swap(int[] xs) {',
        '        int old = xs[0];',
        '        xs[0] = {{xs[1]|xs[0]|old}};',
        '        xs[1] = old;',
        '    }',
      ],
      after: prog`
    public static void main(String[] args) {
        int[] pair = {1, 2};
        swap(pair);
        System.out.println(pair[0] + " " + pair[1]);
    }
}
`,
      out: '2 1\n',
    },
  },
  makes: {
    thrice: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int grow(int n) {
        return n + 10;
    }

    public static void main(String[] args) {
        int x = new Scanner(System.in).nextInt();
        grow(x);
        grow(x);
        grow(x);
        System.out.println(x);
    }
}
`,
      idiom: '`x = grow(grow(grow(x)));` works too, but three lines read better.',
    },
    swap: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static void swap(int[] xs) {
        xs[0] = xs[1];
        xs[1] = xs[0];
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int[] pair = {in.nextInt(), in.nextInt()};
        swap(pair);
        System.out.println(pair[0] + " " + pair[1]);
    }
}
`,
      idiom: 'Often a small `record Pair(int a, int b)` goes back instead of an array going in.',
    },
    raise: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static void raiseAll(int[] xs, int k) {
        for (int x : xs) x += k;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int k = in.nextInt();
        in.nextLine();
        String[] words = in.nextLine().split(" ");
        int[] xs = new int[words.length];
        for (int i = 0; i < xs.length; i++) xs[i] = Integer.parseInt(words[i]);
        raiseAll(xs, k);
        List<String> out = new ArrayList<>();
        for (int x : xs) out.add("" + x);
        System.out.println(String.join(" ", out));
    }
}
`,
      idiom: '`Arrays.setAll(xs, i -> xs[i] + k)` does it in one line.',
    },
    middle: {
      starter: prog`
import java.util.Arrays;
import java.util.Scanner;

public class Main {
    static int middle(int[] xs) {
        Arrays.sort(xs);
        return xs[xs.length / 2];
    }

    public static void main(String[] args) {
        String[] words = new Scanner(System.in).nextLine().split(" ");
        int[] xs = new int[words.length];
        for (int i = 0; i < xs.length; i++) xs[i] = Integer.parseInt(words[i]);
        System.out.println(middle(xs));
        String line = "";
        for (int x : xs) line += x + " ";
        System.out.println(line.trim());
    }
}
`,
      idiom: '`Arrays.stream(xs).sorted().toArray()` makes a sorted copy in one go.',
    },
    cheer: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static String shout(String s) {
        return s + "!";
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String word = in.next();
        int n = in.nextInt();
        for (int i = 0; i < n; i++) shout(word);
        System.out.println(word);
    }
}
`,
      idiom: '`word + "!".repeat(n)` adds them all at once.',
    },
  },
  questions: {
    'pa-val-out': { code: prog`
static void twice(int n) {
    n = n * 2;
}

public static void main(String[] args) {
    int x = 7;
    twice(x);
    System.out.println(x);
}` },
    'pa-sh-after': { code: prog`
static void change(int[] xs) {
    xs[0] = 9;
}

public static void main(String[] args) {
    int[] nums = {1, 2, 3};
    change(nums);
    System.out.println(nums[0]);
}` },
    'pa-sh-rebind': { code: prog`
static void change(int[] xs) {
    xs = new int[] {1, 2, 3};
    xs[0] = 9;
}

public static void main(String[] args) {
    int[] nums = {1, 2, 3};
    change(nums);
    System.out.println(nums[0]);
}` },
    'pa-str-out': { code: prog`
static void loud(String s) {
    s = s + "!";
}

public static void main(String[] args) {
    String word = "ok";
    loud(word);
    System.out.println(word);
}` },
  },
}
export default pack
