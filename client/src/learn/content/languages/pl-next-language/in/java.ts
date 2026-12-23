import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Moving on, from Java and to it. Outputs are recorded from real runs. */
const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-next-groups': prog`
int a = {=a}, b = {=b};           // @start
System.out.println(a / b); // @group,done
`,
    'pl-next-shared': prog`
int[] marks = {{=marks}}; // @start
int[] ranked = marks;       // @copy,other
ranked[0] = 0;              // @change
print(marks[0]);            // @first
`,
    'pl-next-bytes': prog`
String name = "{=name}"; // @start,letters
print(name.length());    // @bytes,done
`,
    'pl-next-missing': prog`
Map<String, Integer> stock =
  Map.of("tea", 3, "pen", 5); // @start
print(stock.get("{=key}")); // @look,answer,group
`,
  },
  syntax: {
    exact: [
      ['7 / 2', 'two whole numbers: the part after the point is gone'],
      '\n',
      ['7 / 2.0', 'one number with a point makes it exact'],
      '\n',
      ['Math.floorMod(-1, 24)', 'never below 0 for a positive 24: 23'],
    ],
    copy: [
      'int[] ranked = marks.',
      ['clone()', 'makes a new array with the same numbers'],
      ';\n',
      ['Arrays.sort(ranked)', 'sorts it in place, as numbers'],
      ';\nint[] same = ',
      ['marks', 'only a second name for the old one'],
      ';',
    ],
    letters: [
      ['name.length()', 'counts letters; most emoji count as two'],
      '\n',
      ['a.equals(b)', 'true when all letters are equal'],
      '\n',
      ['a == b', 'asks whether it is one and the same object'],
    ],
    maybe: [
      'if (',
      ['stock.containsKey(name)', 'is the key there?'],
      ') {\n    print(',
      ['stock.get(name)', 'its value, or null'],
      ');\n}\nint n = stock.',
      ['getOrDefault(name, 0)', 'its value, or 0 when it is missing'],
      ';',
    ],
  },
  bridge: {
    numbers: {
      code: prog`
whole = a / b;
exact = (double) a / b;
clock = Math.floorMod(hour, 24);
`,
      rows: {
        whole: { code: 'a / b', look: '/ whole' },
        exact: {
          code: '(double) a / b',
          look: 'cast /',
          means: 'exact',
          note: 'Turn one of them into a `double` before dividing.',
        },
        clock: { code: 'Math.floorMod(hour, 24)', look: 'floorMod', means: 'up', note: 'A plain `%` keeps the minus sign.' },
      },
    },
    text: {
      code: prog`
if (a.equals(b)) {
    System.out.println(a.length());
}
`,
      rows: {
        equal: {
          code: 'a.equals(b)',
          look: 'equals()',
          means: 'letters',
          note: '`a == b` asks whether it is the same object.',
        },
        letters: { code: 'a.length()', look: '.length()', means: 'letters' },
      },
    },
    maybe: {
      code: prog`
if (stock.containsKey(name)) {
    System.out.println(stock.get(name));
}
`,
      rows: {
        has: { code: 'stock.containsKey(name)', look: 'containsKey()' },
        get: {
          code: 'stock.get(name)',
          look: 'get()',
          means: 'null',
          note: '`null` when it is missing. Counting with it stops the program.',
        },
      },
    },
  },
  labs: {
    minus: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println(-1 % 24);
    }
}
`,
      out: '-1\n',
      ask: {
        answer: 1,
        miss: ['That is what Python says. Here the rest keeps the minus sign.', '', 'The sign is not dropped.'],
        why: 'The rest has the sign of the first number. Add 24 and take the rest again.',
      },
    },
    order: {
      code: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] marks = {10, 9, 100, 1};
        Arrays.sort(marks);
        for (int mark : marks) System.out.print(mark + " ");
        System.out.println();
    }
}
`,
      out: '1 9 10 100 \n',
    },
    equal: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        String first = "sea";
        String second = "se";
        second += "a";
        System.out.println(first == second ? "same" : "different");
    }
}
`,
      out: 'different\n',
      ask: {
        answer: 1,
        miss: ['The letters are the same, but this asks for something else.', '', 'It runs. That is what makes it a trap.'],
        why: '`==` asks whether both are in the same place in memory. They are two texts with the same letters.',
      },
    },
    absent: {
      code: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> stock = Map.of("tea", 3);
        System.out.println(stock.get("pen"));
    }
}
`,
      out: 'null\n',
      ask: {
        answer: 2,
        miss: ['A missing key is not made into a 0 here.', 'That is the word in Python and Rust.', '', 'That is the word in JavaScript.'],
        why: '`null` means “no object”. Counting with it stops the program.',
      },
    },
  },
  breaks: {  },
  arrange: {
    median: {
      before: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
`,
      lines: [
        '        int[] marks = {72, 9, 100, 45};',
        '        int[] ranked = {{marks.clone()|marks}};',
        '        Arrays.sort(ranked);',
        '        double middle = (ranked[1] + ranked[2]) / {{2.0|2}};',
        '        System.out.println({{marks[0]|ranked[0]}} + " " + middle);',
      ],
      after: prog`
    }
}
`,
      out: '72 58.5\n',
    },
    ask: {
      before: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> stock = Map.of("tea", 3, "pen", 0);
`,
      lines: [
        '        for (String name : List.of("tea", "pen", "cup")) {',
        '            if ({{stock.containsKey(name)|stock.get(name) > 0}}) {',
        '                System.out.println(name + " " + stock.get(name));',
        '            } else {',
        '                System.out.println(name + " none");',
        '            }',
        '        }',
      ],
      after: prog`
    }
}
`,
      out: 'tea 3\npen 0\ncup none\n',
      free: [[5, 6]],
    },
  },
  makes: {
    share: {
      starter: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        int hour = in.nextInt();
        int shift = in.nextInt();
        System.out.println("each " + a + b + hour + shift);
    }
}
`,
      idiom: '`Math.floorDiv` and `Math.floorMod` both go down, also below 0.',
    },
    marks: {
      starter: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int[] marks = new int[4];
        for (int i = 0; i < 4; i++) marks[i] = in.nextInt();
        System.out.println("first " + marks[0]);
    }
}
`,
      idiom: '`clone()` copies an array. For a list it is `new ArrayList<>(marks)`.',
    },
    words: {
      starter: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String a = in.next();
        String b = in.next();
        System.out.println("same " + a + b);
    }
}
`,
      idiom: '`equalsIgnoreCase` also treats `Sea` and `sea` as equal.',
    },
    stock: {
      starter: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Map<String, Integer> stock = new HashMap<>();
        while (in.hasNext()) {
            String command = in.next();
            String name = in.next();
            if (command.equals("put")) {
                stock.put(name, in.nextInt());
            }
        }
    }
}
`,
      idiom: '`getOrDefault` answers a missing key without any `if`.',
    },
  },
  moves: {
    marks: {
      pieces: {
        list: {
          code: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] marks = {72, 9, 100, 45};
`,
          look: 'java-list',
          note: 'Everything lives in a class, and the program starts at `main`.',
        },
        copy: {
          code: prog`
        int[] ranked = marks;
`,
          look: 'let b=a',
          means: 'shares',
          note: 'A second name for the same list: a change through one shows in the other. `marks.clone()` makes a copy.',
        },
        sort: {
          code: prog`
        Arrays.sort(ranked);
`,
          look: 'sort(a)',
          note: '`Arrays` for arrays, `Collections` for lists.',
        },
        first: {
          code: prog`
        System.out.println("first " + marks[0]);
`,
          look: 'System.out',
          says: 'first 9',
          note: 'The array was sorted through its other name.',
        },
        middle: {
          code: prog`
        System.out.println("middle " + (ranked[1] + ranked[2]) / 2);
`,
          look: 'System.out',
          says: 'middle 58',
          note: 'Two whole numbers give a whole number. Divide by `2.0`.',
        },
        name: {
          code: prog`
        System.out.println("letters " + "José".length());
    }
}
`,
          look: 'System.out',
          says: 'letters 4',
          note: 'Counts letters. Most emoji count as two.',
        },
      },
      out: 'first 9\nmiddle 58\nletters 4\n',
    },
  },
}
export default pack
