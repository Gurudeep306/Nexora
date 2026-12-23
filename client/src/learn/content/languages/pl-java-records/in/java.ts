import type { LangPack } from '../../pack'
import { arrange, java, mistake } from '../../javaProgram'
import { prog } from '../../prog'

/* Records, enums and sealed types. Outputs and messages are recorded from real runs. */

const SHAPES = `sealed interface Shape permits Square, Line {}

record Square(int side) implements Shape {}

record Line(int length) implements Shape {}`

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-java-re-value': prog`
record Point(int x, int y) {}

var p = new Point({=x}, {=y});  // @p
var q = new Point({=x}, {=z});  // @q
System.out.println(
    p.equals(q));           // @equals
System.out.println(p);      // @print
`,
    'pl-java-re-leak': prog`
record Marks(List<Integer> all) {
  Marks {
    all = {=s};
  }
}
var xs = new ArrayList<>(
    List.of(4, 7));         // @list
var m = new Marks(xs);      // @record
xs.add({=n});               // @add
m.all().size();             // @after
`,
    'pl-java-re-light': prog`
enum Light {
  RED, GREEN, YELLOW;
  Light next() {            // @next
    return values()
      [(ordinal() + 1) % 3];
  }
}
var light = Light.{=s};     // @start
for (int i = 0; i < {=k}; i++)
  light = light.next();
System.out.println(light);  // @after
`,
    'pl-java-re-sealed': prog`
sealed interface Shape
  permits {=s}
  {}                        // @start
int area = switch (shape) {
  case Circle c -> …;
  case Square q -> …;       // @case
};
// does it compile?         @after
`,
  },
  syntax: {
    record: [
      'record Point(',
      ['int x, int y', 'its parts: private and final'],
      ') {\n    ',
      ['double length()', 'methods as in any class'],
      ' {\n        return Math.sqrt(x * x + y * y);\n    }\n}\n\nvar p = new Point(3, 4);\n',
      ['p.x()', 'reads a part; not getX'],
      ';\n',
      ['p.equals(new Point(3, 4))', 'true: compared by value'],
      ';\n',
      ['new Point(9, p.y())', 'to change a part, make a new one'],
      ';',
    ],
    compact: [
      'record Person(String name, int age, List<String> tags) {\n    ',
      ['Person', 'no brackets: a compact constructor'],
      ' {\n        ',
      ['if (age < 0) throw new IllegalArgumentException("age: " + age);', 'refuse'],
      '\n        ',
      ['name = name.strip();', 'or repair the parameter'],
      '\n        ',
      ['tags = List.copyOf(tags);', 'a copy that nobody can change'],
      '\n    }\n}',
    ],
    enum: [
      'enum Size {\n    ',
      ['SMALL(10), LARGE(25)', 'the only two objects, made once'],
      ';\n\n    private final int price;\n\n    ',
      ['Size(int price)', 'always private: nobody else makes one'],
      ' {\n        this.price = price;\n    }\n}\n\n',
      ['Size.valueOf("SMALL")', 'from text; throws if there is none'],
      ';\n',
      ['Size.values()', 'all of them, in order'],
      ';\nint p = switch (size) {\n    ',
      ['case SMALL -> 10;', 'without Size. in front'],
      '\n    case LARGE -> 25;\n};',
    ],
    sealed: [
      ['sealed interface Shape permits Circle, Rect {}', 'these two, and no others'],
      '\nrecord Circle(int r) implements Shape {}\nrecord Rect(int w, int h) implements Shape {}\n\nint area = switch (shape) {\n    ',
      ['case Circle c -> 3 * c.r() * c.r();', 'is it a Circle? Then call it c'],
      '\n    ',
      ['case Rect(int w, int h)', 'takes it apart at once'],
      ' ',
      ['when w == h', 'only if this holds as well'],
      ' -> w * w;\n    case Rect(int w, int h) -> w * h;\n};',
    ],
  },
  bridge: {},
  labs: {
    'as-key': { code: java('Set<Point> seen = new HashSet<>();\nseen.add(new Point(1, 2));\nseen.add(new Point(1, 2));\nseen.add(new Point(2, 1));\nSystem.out.println(seen.size());', { uses: 'util.HashSet util.Set', types: 'record Point(int x, int y) {}' }), out: '2\n' },
    range: { code: java('System.out.println(new Range(9, 2));', { types: 'record Range(int from, int to) {\n    Range {\n        if (from > to) {\n            int t = from;\n            from = to;\n            to = t;\n        }\n    }\n}' }), out: 'Range[from=2, to=9]\n' },
    sizes: { code: java('List<Size> xs = new ArrayList<>(List.of(Size.L, Size.S, Size.M));\nxs.sort(null);\nSystem.out.println(xs);', { uses: 'util.ArrayList util.List', types: 'enum Size { S, M, L }' }), out: '[S, M, L]\n' },
    guard: {
      code: java('for (Shape s : new Shape[] {new Circle(10), new Circle(11), new Square(3)}) {\n    System.out.println(switch (s) {\n        case Circle(int r) when r > 10 -> "big";\n        case Circle c -> "small";\n        case Square q -> "square";\n    });\n}', { types: 'sealed interface Shape permits Circle, Square {}\n\nrecord Circle(int r) implements Shape {}\n\nrecord Square(int side) implements Shape {}' }),
      out: 'small\nbig\nsquare\n',
    },
  },
  breaks: {
    assign: mistake(java('Point p = new Point(3, 4);\np.x = 5;\nSystem.out.println(p);', { types: 'record Point(int x, int y) {}' }), 'p.x = 5;', [['p.x = 5;', 'p = new Point(5, p.y());']], {
      kind: 'compile',
      shows: 'Main.java:6: error: x has private access in Point\n        p.x = 5;\n         ^',
      match: 'error: x has private access in Point',
      why: 'The parts are private, and final as well: they never change. Make a new point, and take over what stays the same.',
      out: 'Point[x=5, y=4]\n',
    }),
    'shared-list': mistake(
      java('var xs = new ArrayList<>(List.of(4, 7));\nvar m = new Marks(xs);\nxs.clear();\nSystem.out.println(m.all());', { uses: 'util.ArrayList util.List', types: 'record Marks(List<Integer> all) {\n}' }),
      'record Marks(List<Integer> all) {',
      [['all) {\n', 'all) {\n    Marks {\n        all = List.copyOf(all);\n    }\n']],
      {
        kind: 'wrong',
        missing: true,
        shows: '[]\n',
        why: 'The record and xs share one list. A compact constructor with List.copyOf gives the record a list of its own.',
        out: '[4, 7]\n',
      },
    ),
    'value-of': mistake(java('String typed = "small";\nSize s = Size.valueOf(typed);\nSystem.out.println(s);', { types: 'enum Size { SMALL, LARGE }' }), 'Size.valueOf(typed)', [['valueOf(typed)', 'valueOf(typed.toUpperCase())']], {
      kind: 'runtime',
      shows: 'Exception in thread "main" java.lang.IllegalArgumentException: No enum constant Size.small',
      match: 'java.lang.IllegalArgumentException: No enum constant Size.small',
      why: 'valueOf wants the name exactly as it is written in the enum. For text from outside, make it upper case first.',
      out: 'SMALL\n',
    }),
    gap: mistake(
      java('for (Shape s : new Shape[] {new Square(3), new Line(5)}) {\n    int area = switch (s) {\n        case Square q -> q.side() * q.side();\n    };\n    System.out.println(area);\n}', { types: SHAPES }),
      ['int area = switch (s) {', 'case Square q'],
      [['q.side() * q.side();\n', 'q.side() * q.side();\n                case Line l -> 0;\n']],
      {
        kind: 'compile',
        missing: true,
        shows: 'Main.java:10: error: the switch expression does not cover all possible input values\n            int area = switch (s) {\n                       ^',
        match: 'error: the switch expression does not cover all possible input values',
        why: 'Shape permits a Line, and nobody said what its area is. Because Shape is sealed, the compiler can tell.',
        out: '9\n0\n',
      },
    ),
  },
  arrange: {
    days: arrange(['for (Day d : Day.{{values()|valueOf("SAT")}}) {', '    if (d{{.weekend| == Day.FRI}}) {', '        System.out.println(d);', '    }'], 'SAT\nSUN\n', { types: 'enum Day {\n    FRI(false), SAT(true), SUN(true);\n\n    final boolean weekend;\n\n    Day(boolean weekend) {\n        this.weekend = weekend;\n    }\n}', last: '}' }),
    payment: arrange(['String how = {{switch (p)|if (p)}} {', '    case Cash c -> "cash";', '    case Card({{int end|c.end()}}) -> "card " + end;', '};', 'System.out.println(how);'], 'card 1234\n', { types: 'sealed interface Payment permits Cash, Card {}\n\nrecord Cash() implements Payment {}\n\nrecord Card(int end) implements Payment {}', first: 'Payment p = new Card(1234);', free: [[1, 2]] }),
  },
  makes: {
    money: {
      starter: java('Scanner in = new Scanner(System.in);\nMoney sum = new Money(0, 0);\nwhile (in.hasNextInt()) sum = sum.plus(new Money(in.nextInt(), in.nextInt()));\nSystem.out.println("%d.%02d".formatted(sum.rupees(), sum.paise()));', { uses: 'util.Scanner', types: 'record Money(int rupees, int paise) {\n    Money plus(Money other) {\n        // your code here\n        return this;\n    }\n}' }),
      idiom: 'Methods that return a new object are named plus or withName, not add or setName.',
    },
    fractions: {
      starter: java('Scanner in = new Scanner(System.in);\nSet<Fraction> seen = new HashSet<>();\nwhile (in.hasNextInt()) seen.add(new Fraction(in.nextInt(), in.nextInt()));\nSystem.out.println(seen.size());', { uses: 'util.HashSet util.Scanner util.Set', types: 'record Fraction(int top, int bottom) {\n    // your code here\n\n    static int gcd(int a, int b) {\n        return b == 0 ? a : gcd(b, a % b);\n    }\n}' }),
      idiom: 'Bring values into one standard form in the constructor. Then equals is right for free.',
    },
    operators: {
      starter: java('Scanner in = new Scanner(System.in);\nwhile (in.hasNextInt()) {\n    int a = in.nextInt();\n    Op op = Op.of(in.next());\n    System.out.println(op.apply(a, in.nextInt()));\n}', { uses: 'util.Scanner', types: 'enum Op {\n    PLUS, MINUS, TIMES;\n\n    static Op of(String sign) {\n        return values()["+-*".indexOf(sign)];\n    }\n\n    int apply(int a, int b) {\n        // your code here\n        return 0;\n    }\n}' }),
      idiom: 'With more operators, each value can carry its own lambda: `PLUS("+", (a, b) -> a + b)`.',
    },
    evaluate: {
      starter: java('Scanner in = new Scanner(System.in);\nDeque<Expr> parts = new ArrayDeque<>();\nwhile (in.hasNext()) {\n    if (in.hasNextInt()) {\n        parts.push(new Num(in.nextInt()));\n        continue;\n    }\n    String sign = in.next();\n    Expr right = parts.pop();\n    Expr left = parts.pop();\n    parts.push(sign.equals("+") ? new Add(left, right) : new Mul(left, right));\n}\nSystem.out.println(eval(parts.pop()));', {
        uses: 'util.ArrayDeque util.Deque util.Scanner',
        types: 'sealed interface Expr permits Num, Add, Mul {}\n\nrecord Num(int value) implements Expr {}\n\nrecord Add(Expr left, Expr right) implements Expr {}\n\nrecord Mul(Expr left, Expr right) implements Expr {}',
        helpers: 'static int eval(Expr e) {\n    // your code here\n    return 0;\n}',
      }),
      idiom: 'Data in records, what you do with it in a switch: this is how small languages are built.',
    },
  },
}
export default pack
