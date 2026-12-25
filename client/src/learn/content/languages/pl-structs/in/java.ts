import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-rec-snap': prog`
String name = "Asha";            // @loose

record Student(
    String name, int mark) {}

Student s =
    new Student(name, mark);     // @make
s = new Student(
    s.name(), s.mark() + 5);     // @change
System.out.println(
    s.name() + " " + s.mark());  // @done`,
    'pl-rec-copy': prog`
// a class: fields may change
var s = new Student("Asha", 82); // @start
Student t = s;                   // @copy
t.mark = mark;                   // @change
System.out.println(
    s.mark + " " + t.mark);      // @read`,
    'pl-rec-scan': prog`
Student best = students[0];      // @start
for (Student s : students) {
    if (s.mark() > best.mark())  // @look
        best = s;                // @better
}
System.out.println(best.name()); // @done`,
    'pl-enum-light': prog`
Light light = Light.RED;         // @start
for (int i = 0; i < n; i++) {
  light = switch (light) {
    case RED -> Light.GREEN;     // @green
    case GREEN -> Light.YELLOW;  // @yellow
    case YELLOW -> Light.RED;    // @red
  };
}
System.out.println(light);       // @done`,
  },
  syntax: {
    record: [
      ['record', 'a small type that only holds values'],
      ' ',
      ['Student', 'the name of the new type'],
      '(',
      ['String name', 'a field and its type'],
      ', int mark) {}\n\nStudent s = ',
      ['new Student("Asha", 82)', 'makes one, fields in this order'],
      ';\nint m = ',
      ['s.mark()', 'reads a field; the brackets belong to records'],
      ';',
    ],
    copies: [
      'Student t = ',
      ['new Student(', 'a second object, not a second arrow'],
      ['s.name()', 'copied from s'],
      ', ',
      ['95', 'the field that differs'],
      ');',
    ],
    lists: [
      ['Student[]', 'an array of students'],
      ' students = {\n    ',
      ['new Student("Asha", 82)', 'one record, number 0'],
      ',\n    new Student("Ravi", 74),\n};\nfor (Student ',
      ['s', 'leads to one record each time round'],
      ' : students)\n    System.out.println(',
      ['s.name()', 'a field of that record'],
      ');',
    ],
    enums: [
      ['enum', 'a fixed set of choices'],
      ' ',
      ['Light', 'the name of the set'],
      ' { ',
      ['RED', 'one choice, in capitals by habit'],
      ', GREEN, YELLOW }\n\nLight light = ',
      ['Light.RED', 'written with the name of the set'],
      ';',
    ],
  },
  bridge: {
    record: {
      code: prog`
record Student(String name, int mark) {}

Student s = new Student("Asha", 82);
s = new Student(s.name(), 87);`,
      rows: {
        define: { code: 'record Student(…) {}', look: 'record' },
        make: { code: 'new Student("Asha", 82)', look: 'new' },
        read: { code: 's.mark()', look: 'dot, brackets' },
        change: { code: 'new Student(s.name(), 87)', look: 'make a new one', means: 'new record', note: 'Fields of a record never change; those of a class may.' },
      },
    },
    copies: {
      code: prog`
Student t = s;
Student u = new Student(s.name(), s.mark());
System.out.println(u.equals(s));`,
      rows: {
        assign: { code: 't = s', look: 't = s', means: 'shares' },
        copy: { code: 'new Student(…)', look: 'new' },
        equal: { code: 'u.equals(s)', look: 'equals', note: 'For records. `==` compares the arrows.' },
      },
    },
    lists: {
      code: prog`
List<Student> students = new ArrayList<>();
students.add(new Student("Ravi", 74));
for (Student s : students)
    System.out.println(s.name());`,
      rows: {
        type: { code: 'List<Student>', look: 'List', note: 'Or `Student[]`, with a fixed length.' },
        add: { code: 'students.add(…)', look: 'add' },
        each: { code: 'for (Student s : students)', look: 'for :', means: 'leads to each' },
      },
    },
    enums: {
      code: prog`
enum Light { RED, GREEN, YELLOW }

Light light = Light.RED;`,
      rows: {
        define: { code: 'enum Light { RED, … }', look: 'enum' },
        use: { code: 'Light.RED', look: 'Light.RED' },
        under: { code: 'an object for each choice', look: 'object' },
      },
    },
  },
  labs: {
    record: {
      code: prog`
public class Main {
    record Student(String name, int mark) {}

    public static void main(String[] args) {
        Student asha = new Student("Asha", 82);
        Student ravi = new Student("Ravi", 74);
        asha = new Student(asha.name(), asha.mark() + 5);
        System.out.println(asha.name() + " " + asha.mark());
        System.out.println(ravi.name() + " " + ravi.mark());
    }
}
`,
      out: 'Asha 87\nRavi 74\n',
    },
    copies: {
      code: prog`
public class Main {
    static class Student {      // plain fields, free to change
        String name;
        int mark;
    }

    public static void main(String[] args) {
        Student s = new Student();
        s.name = "Asha";
        s.mark = 82;
        Student t = s;
        t.mark = 95;
        Student u = new Student();
        u.name = s.name;
        u.mark = 60;
        System.out.println(s.mark);
        System.out.println(t.mark);
        System.out.println(u.mark);
    }
}
`,
      out: '95\n95\n60\n',
    },
    lists: {
      code: prog`
public class Main {
    record Student(String name, int mark) {}

    public static void main(String[] args) {
        Student[] students = {
            new Student("Asha", 82),
            new Student("Ravi", 74),
            new Student("Meena", 91),
        };
        for (Student s : students) {
            if (s.mark() >= 80) System.out.println(s.name());
        }
    }
}
`,
      out: 'Asha\nMeena\n',
    },
    enums: {
      code: prog`
public class Main {
    enum Light { RED, GREEN, YELLOW }

    static Light after(Light light) {
        return switch (light) {
            case RED -> Light.GREEN;
            case GREEN -> Light.YELLOW;
            case YELLOW -> Light.RED;
        };
    }

    public static void main(String[] args) {
        Light light = Light.RED;
        for (int i = 0; i < 4; i++) light = after(light);
        System.out.println(light);
    }
}
`,
      out: 'GREEN\n',
      ask: { options: ['RED', 'YELLOW', 'GREEN', 'nothing'] },
    },
  },
  breaks: {
    record: {
      code: prog`
public class Main {
    record Student(String name, int mark) {}

    public static void main(String[] args) {
        Student s = new Student("Asha", 82);
        System.out.println(s.marks());
    }
}
`,
      kind: 'compile',
      line: 6,
      shows: 'error: cannot find symbol\n  symbol:   method marks()\n  location: variable s of type Student',
      match: 'method marks()',
      why: 'The field is called mark. The message names the missing word and the type it looked in.',
      fix: prog`
public class Main {
    record Student(String name, int mark) {}

    public static void main(String[] args) {
        Student s = new Student("Asha", 82);
        System.out.println(s.mark());
    }
}
`,
      out: '82\n',
    },
    copies: {
      code: prog`
public class Main {
    static class Student {
        String name;
        Student(String name) { this.name = name; }
    }

    public static void main(String[] args) {
        Student asha = new Student("Asha");
        Student ravi = asha;
        ravi.name = "Ravi";
        System.out.println(asha.name + " " + ravi.name);
    }
}
`,
      kind: 'wrong',
      line: 9,
      shows: 'Ravi Ravi\n',
      why: 'ravi = asha made no second student. There is one object, and it has been renamed.',
      fix: prog`
public class Main {
    static class Student {
        String name;
        Student(String name) { this.name = name; }
    }

    public static void main(String[] args) {
        Student asha = new Student("Asha");
        Student ravi = new Student("Ravi");
        System.out.println(asha.name + " " + ravi.name);
    }
}
`,
      out: 'Asha Ravi\n',
    },
    lists: {
      code: prog`
public class Main {
    record Student(String name, int mark) {}

    public static void main(String[] args) {
        Student[] students = { new Student("Asha", 82), new Student("Ravi", 74) };
        for (Student s : students) {
            s = new Student(s.name(), s.mark() + 5);
        }
        for (Student s : students) System.out.println(s.name() + " " + s.mark());
    }
}
`,
      kind: 'wrong',
      line: [7, 6],
      shows: 'Asha 82\nRavi 74\n',
      why: 's = … points the name s at a new record. The array still leads to the old ones.',
      fix: prog`
public class Main {
    record Student(String name, int mark) {}

    public static void main(String[] args) {
        Student[] students = { new Student("Asha", 82), new Student("Ravi", 74) };
        for (int i = 0; i < students.length; i++) {
            Student s = students[i];
            students[i] = new Student(s.name(), s.mark() + 5);
        }
        for (Student s : students) System.out.println(s.name() + " " + s.mark());
    }
}
`,
      out: 'Asha 87\nRavi 79\n',
    },
    enums: {
      code: prog`
public class Main {
    enum Light { RED, GREEN, YELLOW }

    public static void main(String[] args) {
        Light light = Light.YELLOW;
        String say = switch (light) {
            case RED -> "stop";
            case GREEN -> "go";
        };
        System.out.println(say);
    }
}
`,
      kind: 'compile',
      line: [8, 6, 7],
      shows: 'error: the switch expression does not cover all possible input values',
      match: 'does not cover all possible input values',
      why: 'YELLOW was forgotten. Java knows every choice, so it can tell.',
      fix: prog`
public class Main {
    enum Light { RED, GREEN, YELLOW }

    public static void main(String[] args) {
        Light light = Light.YELLOW;
        String say = switch (light) {
            case RED -> "stop";
            case GREEN -> "go";
            case YELLOW -> "slow down";
        };
        System.out.println(say);
    }
}
`,
      out: 'slow down\n',
    },
  },
  arrange: {
    good: {
      before: prog`
public class Main {
    record Student(String name, int mark) {}

    public static void main(String[] args) {`,
      lines: [
        '        Student[] students = { new Student("Asha", 82), new Student("Ravi", 74), new Student("Meena", 80) };',
        '        for (Student s : students) {',
        '            if ({{s.mark() >= 80|s.mark() > 80|mark >= 80}}) {',
        '                System.out.println({{s.name()|s.mark()|s}});',
      ],
      after: prog`
            }
        }
    }
}
`,
      out: 'Asha\nMeena\n',
    },
    box: {
      before: prog`
public class Main {
    public static void main(String[] args) {`,
      lines: [
        '        record Box(int width, int height) {}',
        '        Box b = new Box({{4, 3|3, 4}});',
        '        b = new Box({{b.width()|b.height()}} + 1, b.height());',
        '        System.out.println({{b.width()|width|Box.width()}} + " x " + b.height());',
      ],
      after: prog`
    }
}
`,
      out: '5 x 3\n',
    },
  },
  makes: {
    bigger: {
      idiom: 'A helper `area(Rect r)` reads better than two long products.',
      starter: prog`
import java.util.Scanner;

public class Main {
    record Rect(int width, int height) {}

    static Rect bigger(Rect a, Rect b) {
        // hand back the one with the larger area
        return a;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Rect a = new Rect(in.nextInt(), in.nextInt());
        Rect b = new Rect(in.nextInt(), in.nextInt());
        Rect r = bigger(a, b);
        System.out.println(r.width() + " " + r.height());
    }
}
`,
    },
    raised: {
      idiom: 'With a record, a new one is the only way, so nothing changes by surprise.',
      starter: prog`
import java.util.Scanner;

public class Main {
    static class Student {
        String name;
        int mark;
        Student(String name, int mark) { this.name = name; this.mark = mark; }
    }

    static Student raised(Student s) {
        // this changes the old student; make a new one instead
        s.mark += 5;
        return s;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Student s = new Student(in.next(), in.nextInt());
        Student t = raised(s);
        System.out.println(s.name + " " + s.mark);
        System.out.println(t.name + " " + t.mark);
    }
}
`,
    },
    top: {
      idiom: '`Collections.max` with `Comparator.comparingInt(Student::mark)` does it for lists.',
      starter: prog`
import java.util.Scanner;

public class Main {
    record Student(String name, int mark) {}

    static Student top(Student[] students) {
        // find the one with the highest mark
        return students[students.length - 1];
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Student[] students = new Student[in.nextInt()];
        for (int i = 0; i < students.length; i++)
            students[i] = new Student(in.next(), in.nextInt());
        Student best = top(students);
        System.out.println(best.name() + " " + best.mark());
    }
}
`,
    },
    seconds: {
      idiom: '`switch` as a value, without a default: the compiler checks that none is missing.',
      starter: prog`
import java.util.Scanner;

public class Main {
    enum Light { RED, GREEN, YELLOW }

    static int seconds(Light light) {
        // 30 for red, 25 for green, 5 for yellow
        return 0;
    }

    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        Light[] lights = Light.values();
        int total = 0;
        for (int i = 0; i < n; i++) total += seconds(lights[i % 3]);
        System.out.println(total);
    }
}
`,
    },
  },
  questions: {
    'enm-cover': { prompt: 'A program handles RED, GREEN and YELLOW in many places, each with a switch that gives a value and has no default. Now BLINKING is added. What does the language say?', answer: 0, miss: ['', 'The compiler does speak up. A switch that gives a value must cover all choices.', 'No choice is ever changed for you.', 'You may add as many as you like.'], explain: 'A switch that gives a value must cover all choices. So each forgotten place becomes an error, and you go through them one by one.' },
    'rec-field': { options: ['`s.mark()`', '`mark.s()`', '`s[mark]`'], explain: 'First the record, then a dot, then the field. A `record` adds brackets; the plain field of a class is `s.mark`.' },
    'rec-out': { code: prog`
record Point(int x, int y) {}

Point p = new Point(1, 3);
p = new Point(p.x() + 7, p.y());
System.out.println(p.x() + p.y());`, explain: 'The new point has x = 1 + 7 = 8 and keeps y = 3. 8 + 3 = 11.' },
    'rec-cp-out': { code: prog`
class Point { int x; int y; }

// in main
Point p = new Point();
Point q = p;
q.x = 9;
System.out.println(p.x);` },
    'rec-ls-get': { options: ['`students.mark()[2]`', '`students[2].mark()`', '`students[3].mark()`'] },
  },
}
export default pack
