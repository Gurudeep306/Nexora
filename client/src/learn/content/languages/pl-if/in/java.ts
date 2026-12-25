import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch, in Java. */
const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-if-gate': prog`
if (marks >= 40) {   // @start,ask
  System.out.println("pass");   // @yes,!no
} else {   // @!yes
  System.out.println("fail");   // @no,!yes
}
System.out.println("done");   // @after
`,
    'pl-if-ladder': prog`
if (marks >= 90) {   // @start,t0
  System.out.println("A");   // @y0
} else if (marks >= 75) {   // @t1,!y0
  System.out.println("B");   // @y1,!y0
} else if (marks >= 60) {   // @t2,!y0,!y1
  System.out.println("C");   // @y2,!y0,!y1
} else if (marks >= 40) {   // @t3,!y0,!y1,!y2
  System.out.println("D");   // @y3,!y0,!y1,!y2
} else {   // @!y0,!y1,!y2,!y3
  System.out.println("F");   // @y4,!y0,!y1,!y2,!y3
}
`,
    'pl-if-nested': prog`
if (ticket == 1) {   // @start,q1
  if (age >= 18) {   // @q2,!buy
    System.out.println("come in");   // @in,!young,!buy
  } else {   // @!in,!buy
    System.out.println(   // @young,!in,!buy
        "too young");
  }
} else {   // @!in,!young
  System.out.println(   // @buy,!in,!young
      "buy a ticket");
}
`,
    'pl-if-jump': prog`
switch (place) {   // @start,jump
  case 1 ->
    System.out.println("gold");   // @l0
  case 2 ->
    System.out.println("silver");   // @l1
  case 3 ->
    System.out.println("bronze");   // @l2
  default ->
    System.out.println("thanks");   // @l3
}   // @end
`,
    'pl-if-choose': prog`
int bigger = a > b ? a : b;       // @start,fill,answer,pick
`,
  },
  syntax: {
    if: [['if', 'what follows runs only on a yes'], ' ', ['(marks >= 40)', 'the question, always in ( )'], ' ', ['{ … }', 'the yes block'], ' ', ['else', 'otherwise, on a no'], ' ', ['{ … }', 'the no block']],
    chain: [['}', 'ends the block before'], ' ', ['else if', 'asked only when every answer above was no'], ' ', ['(marks >= 40)', 'the next question'], ' ', ['{', 'its block starts']],
    case: [['case', 'one of the choices'], ' ', ['6, 7', 'the values it is for'], ' ', ['->', 'do only this, then leave the switch'], ' System.out.println("weekend");'],
    choose: [['count == 1', 'the question'], ' ', ['?', 'is it true?'], ' ', ['"item"', 'the value on a yes'], ' ', [':', 'otherwise'], ' ', ['"items"', 'the value on a no']],
    both: ['if (', ['ticket == 1', 'the outer question'], ' ', ['&&', 'two ifs, one inside the other, in one'], ' ', ['age >= 18', 'the inner question'], ') {'],
  },
  bridge: {
    if: {
      code: prog`
if (marks >= 40) {
    System.out.println("pass");
} else {
    System.out.println("fail");
}`,
      rows: {
        question: { code: 'if (marks >= 40)', look: 'if (c)' },
        block: { code: '{ … }', look: '{}', means: 'optional', note: 'May be left out for one line. Better not to.' },
        what: { none: true, instead: 'A number is refused. Only true or false.' },
      },
    },
    chain: {
      code: prog`
if (marks >= 75) {
    System.out.println("B");
} else if (marks >= 40) {
    System.out.println("D");
} else {
    System.out.println("F");
}`,
      rows: {
        next: { code: 'else if', look: 'else if' },
        last: { code: 'else', look: 'else' },
      },
    },
    switch: {
      code: prog`
switch (day) {
    case 6, 7 -> System.out.println("weekend");
    default -> System.out.println("weekday");
}`,
      rows: {
        word: { code: 'switch (day)', look: 'switch (x)' },
        many: { code: 'case 6, 7 ->', look: 'case a, b ->' },
        end: { code: 'case 1 -> …', look: 'arrow', note: 'Stops by itself. The older case 1: form needs break.' },
        other: { code: 'default ->', look: 'default ->' },
      },
    },
    choose: {
      code: 'String word = count == 1 ? "item" : "items";',
      rows: {
        pick: { code: 'c ? a : b', look: '?:' },
      },
    },
    nested: {
      code: prog`
if (ticket == 1) {
    if (age >= 18) {
        System.out.println("come in");
    }
}`,
      rows: {
        flat: { code: 'ticket == 1 && age >= 18', look: '&&', note: 'The same as the two ifs, when neither has an else.' },
        belongs: { code: 'else', look: 'else', means: 'nearest', note: 'Without { } it belongs to the nearest if.' },
      },
    },
  },
  labs: {
    branch: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int marks = 35;
        if (marks >= 40) {
            System.out.println("pass");
        } else {
            System.out.println("fail");
            System.out.println("needs " + (40 - marks) + " more");
        }
        System.out.println("done");
    }
}
`,
      out: 'fail\nneeds 5 more\ndone\n',
    },
    order: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int marks = 82;
        if (marks >= 40) {
            System.out.println("D");
        } else if (marks >= 60) {
            System.out.println("C");
        } else if (marks >= 75) {
            System.out.println("B");
        } else {
            System.out.println("F");
        }
    }
}
`,
      out: 'D\n',
    },
    days: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int day = 6;
        switch (day) {
            case 6, 7 -> System.out.println("weekend");
            default -> System.out.println("weekday");
        }
    }
}
`,
      out: 'weekend\n',
    },
    plural: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int count = 0;
        String word = count == 1 ? "item" : "items";
        System.out.println(count + " " + word);
    }
}
`,
      out: '0 items\n',
    },
    nested: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        int ticket = 1;
        int age = 12;
        if (ticket == 1) {
            if (age >= 18) {
                System.out.println("come in");
            } else {
                System.out.println("too young");
            }
        } else {
            System.out.println("buy a ticket");
        }
    }
}
`,
      out: 'too young\n',
    },
  },
  breaks: {
    block: {
      kind: 'wrong',
      line: [4, 6],
      code: prog`
public class Main {
    public static void main(String[] args) {
        int marks = 72;
        if (marks < 40)
            System.out.println("fail");
            System.out.println("try again");
        System.out.println("done");
    }
}
`,
      shows: 'try again\ndone\n',
      why: 'Only the first line after the if belongs to it. The next one always runs, whatever the spaces suggest.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int marks = 72;
        if (marks < 40) {
            System.out.println("fail");
            System.out.println("try again");
        }
        System.out.println("done");
    }
}
`,
      out: 'done\n',
    },
    separate: {
      kind: 'wrong',
      line: [7, 10],
      code: prog`
public class Main {
    public static void main(String[] args) {
        int marks = 82;
        if (marks >= 75) {
            System.out.println("B");
        }
        if (marks >= 60) {
            System.out.println("C");
        }
        if (marks >= 40) {
            System.out.println("D");
        }
    }
}
`,
      shows: 'B\nC\nD\n',
      why: 'Three separate ifs are three separate questions, and 82 says yes to all of them. else if asks only after a no.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int marks = 82;
        if (marks >= 75) {
            System.out.println("B");
        } else if (marks >= 60) {
            System.out.println("C");
        } else if (marks >= 40) {
            System.out.println("D");
        }
    }
}
`,
      out: 'B\n',
    },
    stop: {
      kind: 'wrong',
      line: [9, 10],
      code: prog`
public class Main {
    public static void main(String[] args) {
        int place = 2;
        switch (place) {
            case 1:
                System.out.println("gold");
                break;
            case 2:
                System.out.println("silver");
            case 3:
                System.out.println("bronze");
                break;
            default:
                System.out.println("thank you");
        }
    }
}
`,
      shows: 'silver\nbronze\n',
      why: 'With a colon, a case runs on into the next one until a break. The arrow form never does.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int place = 2;
        switch (place) {
            case 1 -> System.out.println("gold");
            case 2 -> System.out.println("silver");
            case 3 -> System.out.println("bronze");
            default -> System.out.println("thank you");
        }
    }
}
`,
      out: 'silver\n',
    },
    half: {
      kind: 'compile',
      line: 4,
      code: prog`
public class Main {
    public static void main(String[] args) {
        int count = 1;
        String word = count == 1 ? "item";
        System.out.println(count + " " + word);
    }
}
`,
      shows: prog`
Main.java:4: error: : expected
        String word = count == 1 ? "item";
                                         ^
1 error`,
      match: 'error: : expected',
      why: 'The choice needs both values: what if the answer is no?',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int count = 1;
        String word = count == 1 ? "item" : "items";
        System.out.println(count + " " + word);
    }
}
`,
      out: '1 item\n',
    },
    dangling: {
      kind: 'wrong',
      line: [5, 8],
      code: prog`
public class Main {
    public static void main(String[] args) {
        int ticket = 1;
        int age = 12;
        if (ticket == 1)
            if (age >= 18)
                System.out.println("come in");
        else
            System.out.println("buy a ticket");
        System.out.println("done");
    }
}
`,
      shows: 'buy a ticket\ndone\n',
      why: 'An else belongs to the nearest if, however it is indented. Braces put it where you mean it.',
      fix: prog`
public class Main {
    public static void main(String[] args) {
        int ticket = 1;
        int age = 12;
        if (ticket == 1) {
            if (age >= 18) {
                System.out.println("come in");
            }
        } else {
            System.out.println("buy a ticket");
        }
        System.out.println("done");
    }
}
`,
      out: 'done\n',
    },
  },
  arrange: {
    grades: {
      before: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int marks = new Scanner(System.in).nextInt();`,
      lines: [
        '        if (marks >= 75) {',
        '            System.out.println("B");',
        '        } else if (marks {{>=|>}} 40) {',
        '            System.out.println("D");',
        '        } else {',
        '            System.out.println("F");',
      ],
      after: prog`
        }
    }
}
`,
      out: 'D\n',
    },
    price: {
      before: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int age = new Scanner(System.in).nextInt();`,
      lines: [
        '        int price = 20;',
        '        if (age {{<|<=}} 5) {',
        '            price = 0;',
        '        }',
        '        System.out.println(price);',
      ],
      after: prog`
    }
}
`,
      out: '20\n',
    },
  },
  makes: {
    result: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int marks = new Scanner(System.in).nextInt();
        // add the other half
        if (marks >= 40) {
            System.out.println("pass");
        }
    }
}
`,
      idiom: 'Give the 40 a name at the top of the class: `static final int PASS_MARK = 40;`.',
    },
    fare: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int age = new Scanner(System.in).nextInt();
        if (age < 5) {
            System.out.println("0");
        } else {
            System.out.println("20");
        }
    }
}
`,
      idiom: '`} else if (age < 18) {` on one line keeps the chain flat, however long it gets.',
    },
    days: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int day = new Scanner(System.in).nextInt();
        switch (day) {
            case 7 -> System.out.println("weekend");
            default -> System.out.println("weekday");
        }
    }
}
`,
      idiom: 'A `switch` can also give back a value: `String kind = switch (day) { case 6, 7 -> "weekend"; … };`.',
    },
    bigger: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        int bigger = a;   // not always
        System.out.println(bigger);
    }
}
`,
      idiom: 'It comes with Java: `Math.max(a, b)`.',
    },
    door: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int ticket = in.nextInt();
        int age = in.nextInt();
        if (ticket == 1 && age >= 18) {
            System.out.println("come in");
        } else {
            System.out.println("buy a ticket");
        }
    }
}
`,
      idiom: 'Often written flat, special cases first: `if (ticket != 1)`, `else if (age < 18)`, `else`.',
    },
  },
}
export default pack
