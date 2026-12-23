import type { LangPack } from '../../pack'
import { arrange, java, mistake } from '../../javaProgram'
import { prog } from '../../prog'

/* Classes and objects in Java. Outputs and messages are recorded from real runs. */

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-java-cl-arrows': prog`
Cup a = new Cup({=x});      // @a
Cup b = a;                  // @b
Cup c = new Cup({=x});      // @c
b.drink({=k});              // @drink
System.out.println(a.ml + " "
    + b.ml + " " + c.ml);   // @after
`,
    'pl-java-cl-birth': prog`
class Cup {                 // @zero
  int max = {=m};           // @init
  int ml;
  String name;
  Cup(int ml) {
    this.ml =
      Math.min(ml, max);    // @body
  }
}
Cup a = new Cup({=n});      // @after
`,
    'pl-java-cl-guard': prog`
private int balance = 100;  // @start
boolean pay(int x) {
  if (x <= 0 || x > balance)  // @check
    return false;           // @no
  balance -= x;
  return true;              // @pay
}
// pay({=a})                @after
`,
    'pl-java-cl-static': prog`
class Ticket {
  static int made = 0;      // @start
  final int no;
  Ticket() {
    made++;                 // @count
    no = made;              // @no
  }
}
// {=k} tickets later       @after
`,
  },
  syntax: {
    class: [
      ['class Cup', 'the plan'],
      ' {\n    ',
      ['int ml;', 'a field: each Cup has its own'],
      '\n\n    ',
      ['void drink(int x)', 'a method: runs on one Cup'],
      ' {\n        ml -= x;\n    }\n\n    @Override\n    public String ',
      ['toString()', 'the text println shows'],
      ' {\n        return ml + " ml";\n    }\n}\n\nCup a = ',
      ['new Cup()', 'makes an object'],
      ';\n',
      ['a.drink(3);', 'a’s ml, not b’s'],
    ],
    construct: [
      'class Cup {\n    ',
      ['private int max = 50;', 'a value written at the field'],
      '\n    private int ml;\n\n    ',
      ['Cup(int ml)', 'no void, no int: a constructor'],
      ' {\n        ',
      ['this.ml = ml;', 'this.ml is the field, ml the parameter'],
      '\n    }\n\n    Cup() {\n        ',
      ['this(0);', 'hands over to the one above'],
      '\n    }\n}',
    ],
    access: [
      'public class Account {\n    ',
      ['private int balance;', 'only code in Account'],
      '\n\n    ',
      ['public int balance()', 'anyone may read it'],
      ' {\n        return balance;\n    }\n\n    ',
      ['public boolean pay(int x)', 'the only way to change it'],
      ' {\n        if (x <= 0 || x > balance) return false;\n        balance -= x;\n        return true;\n    }\n}',
    ],
    static: [
      'class Ticket {\n    ',
      ['static final int MAX = 100;', 'a constant, one for the class'],
      '\n    ',
      ['private static int made;', 'shared by all tickets'],
      '\n    private int no;\n\n    ',
      ['static int left()', 'needs no ticket, so there is no this'],
      ' {\n        return MAX - made;\n    }\n}\n\n',
      ['Ticket.left()', 'called on the class'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    'print-object': {
      code: java('Cup a = new Cup(5);\nCup b = new Cup(5);\nSystem.out.println(a);\nSystem.out.println(a == b);', { types: 'class Cup {\n    int ml;\n\n    Cup(int ml) {\n        this.ml = ml;\n    }\n\n    @Override\n    public String toString() {\n        return ml + " ml";\n    }\n}' }),
      out: '5 ml\nfalse\n',
    },
    chain: {
      code: java('new Box();', { types: 'class Box {\n    Box() {\n        this(1);\n        System.out.println("small");\n    }\n\n    Box(int size) {\n        System.out.println("any");\n    }\n}' }),
      out: 'any\nsmall\n',
    },
    leak: {
      code: java('Team team = new Team();\nteam.players().clear();\nSystem.out.println(team.players().size());', { uses: 'util.ArrayList util.List', types: 'class Team {\n    private final List<String> players = new ArrayList<>(List.of("Asha", "Ravi"));\n\n    List<String> players() {\n        return players;\n    }\n}' }),
      out: '0\n',
    },
    'both-counts': {
      code: java('Counter a = new Counter();\nCounter b = new Counter();\na.hit();\na.hit();\nb.hit();\nSystem.out.println(a.count + " and " + Counter.total);', { types: 'class Counter {\n    int count;\n    static int total;\n\n    void hit() {\n        count++;\n        total++;\n    }\n}' }),
      out: '2 and 3\n',
    },
  },
  breaks: {
    refill: mistake(
      java('Cup a = new Cup(5);\nrefill(a);\nSystem.out.println(a.ml);', { types: 'class Cup {\n    int ml;\n\n    Cup(int ml) {\n        this.ml = ml;\n    }\n}', helpers: 'static void refill(Cup c) {\n    c = new Cup(50);\n}' }),
      'c = new Cup(50)',
      [['c = new Cup(50)', 'c.ml = 50']],
      {
        kind: 'wrong',
        shows: '5\n',
        why: 'c is a copy of the arrow. Now it points to a new Cup, and a still points to the old one. Change the object, not the arrow.',
        out: '50\n',
      },
    ),
    'same-name': mistake(
      java('System.out.println(new Student("Asha").name);', { types: 'class Student {\n    String name;\n\n    Student(String name) {\n        name = name;\n    }\n}' }),
      '        name = name;',
      [['        name = name;', '        this.name = name;']],
      {
        kind: 'wrong',
        shows: 'null\n',
        why: 'Both names mean the parameter, which gets its own value. The field stays null. this.name is the field.',
        out: 'Asha\n',
      },
    ),
    'no-entry': mistake(
      java('Tank tank = new Tank();\ntank.level = 40;\nSystem.out.println(tank.level());', { types: 'class Tank {\n    private int level;\n\n    void fill(int x) {\n        level = Math.min(100, level + x);\n    }\n\n    int level() {\n        return level;\n    }\n}' }),
      'tank.level = 40;',
      [['tank.level = 40;', 'tank.fill(40);']],
      {
        kind: 'compile',
        shows: 'Main.java:16: error: level has private access in Tank\n        tank.level = 40;\n            ^',
        match: 'error: level has private access in Tank',
        why: 'level belongs to Tank alone. From outside, use the method it offers. fill also makes sure that the tank does not run over.',
        out: '40\n',
      },
    ),
    'from-main': mistake(
      java('greet();', { helpers: 'void greet() {\n    System.out.println("Hello");\n}' }),
      ['greet();', 'void greet()'],
      [['    void greet()', '    static void greet()']],
      {
        kind: 'compile',
        shows: 'Main.java:7: error: non-static method greet() cannot be referenced from a static context\n        greet();\n        ^',
        match: 'error: non-static method greet() cannot be referenced from a static context',
        why: 'main is static, so there is no object, and greet asks for one. Make greet static, or call it on an object: new Main().greet().',
        out: 'Hello\n',
      },
    ),
  },
  arrange: {
    'two-cups': arrange(['Cup a = new Cup(10);', 'Cup b = {{new Cup(a.ml)|a}};', 'b.drink(3);', 'System.out.println(a.ml + " " + b.ml);'], '10 7\n', { types: 'class Cup {\n    int ml;\n\n    Cup(int ml) {\n        this.ml = ml;\n    }\n\n    void drink(int x) {\n        ml -= x;\n    }\n}' }),
    setter: {
      ...arrange([], '70\n'),
      before: 'class Volume {\n    private int level;\n\n    void set(int x) {',
      lines: ['        if ({{x >= 0 && x <= 100|x >= 0}}) {', '            {{level = x|x = level}};', '        }'],
      after: '    }\n\n    int level() {\n        return level;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Volume v = new Volume();\n        v.set(70);\n        v.set(500);\n        System.out.println(v.level());\n    }\n}\n',
    },
  },
  makes: {
    lift: {
      starter: java('Scanner in = new Scanner(System.in);\nLift lift = new Lift();\nwhile (in.hasNext()) {\n    if (in.next().equals("u")) lift.up();\n    else lift.down();\n}\nSystem.out.println(lift.floor);', { uses: 'util.Scanner', types: 'class Lift {\n    int floor = 0;\n\n    void up() {\n        // your code here\n    }\n\n    void down() {\n        // and here\n    }\n}' }),
      idiom: 'Verbs for methods (`up`, `open`), nouns for classes and fields (`Lift`, `floor`).',
    },
    rectangle: {
      starter: java('Scanner in = new Scanner(System.in);\nwhile (in.hasNextLine()) {\n    String[] p = in.nextLine().split(" ");\n    int a = Integer.parseInt(p[0]);\n    Rect r = p.length == 1 ? new Rect(a) : new Rect(a, Integer.parseInt(p[1]));\n    System.out.println(r.area());\n}', { uses: 'util.Scanner', types: 'class Rect {\n    private int width;\n    private int height;\n\n    Rect(int width, int height) {\n        // your code here\n    }\n\n    Rect(int side) {\n        // and here\n    }\n\n    int area() {\n        return width * height;\n    }\n}' }),
      idiom: 'One constructor does the work. The others call it with `this(…)`.',
    },
    account: {
      starter: java('Scanner in = new Scanner(System.in);\nAccount acc = new Account(in.nextInt());\nwhile (in.hasNextInt()) System.out.println(acc.pay(in.nextInt()) ? "ok" : "no");\nSystem.out.println(acc.balance());', { uses: 'util.Scanner', types: 'class Account {\n    private int balance;\n\n    Account(int balance) {\n        this.balance = balance;\n    }\n\n    int balance() {\n        return balance;\n    }\n\n    boolean pay(int x) {\n        // your code here\n        return true;\n    }\n}' }),
      idiom: 'Send the bad cases away first. What follows can trust its values.',
    },
    tickets: {
      starter: java('Scanner in = new Scanner(System.in);\nList<Ticket> all = new ArrayList<>();\nwhile (in.hasNext()) all.add(new Ticket(in.next()));\nfor (Ticket t : all) System.out.println(t.no + " " + t.name);', { uses: 'util.ArrayList util.List util.Scanner', types: 'class Ticket {\n    int no;\n    final String name;\n    // your code here\n\n    Ticket(String name) {\n        this.name = name;\n        // and here\n    }\n}' }),
      idiom: 'With several threads, the counter has to be an `AtomicInteger`. The last chapter shows why.',
    },
  },
}
export default pack
