import type { LangPack } from '../../pack'
import { arrange, java, mistake } from '../../javaProgram'
import { prog } from '../../prog'

/* Interfaces and abstract classes. Outputs and messages are recorded from real runs. */

const PAGE = `abstract class Page {
    void print() {
        System.out.println(body());
    }

    abstract String body();
}

class Bill extends Page {
    @Override
    String body() {
        return "Total: 90";
    }
}`

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-java-if-promise': prog`
interface Switch {
  void on();
  void off();
}                           // @start
class Lamp
    implements Switch {     // @check
  // it has: {=s}
}                           // @after
`,
    'pl-java-if-default': prog`
interface Switch {          // @start
  void on();
  void off();
  // {=s}:
  void toggle() …           // @add
}
// does it compile?         @after
`,
    'pl-java-if-plan': prog`
abstract class Page {
  void print() {            // @start
    head();                 // @head
    body();                 // @body
    foot();                 // @foot
  }
  abstract void body();
}
new {=s}().print();         // @after
`,
    'pl-java-if-row': prog`
Function<Integer, Integer>
  f = x -> x * 2,
  g = x -> x + 3;           // @start
f.andThen(g).apply({=x});   // @one
f.compose(g).apply({=x});   // @two
// left to right            @after
`,
  },
  syntax: {
    implements: [
      ['interface Switch', 'a list of promises'],
      ' {\n    ',
      ['void on();', 'no body: only the promise, always public'],
      '\n    void off();\n}\n\nclass Lamp ',
      ['implements Switch', 'I keep them all'],
      ' {\n    @Override\n    ',
      ['public', 'must be written here'],
      ' void on() { … }\n\n    @Override\n    public void off() { … }\n}\n\n',
      ['Switch s = new Lamp();', 'use it by its promise'],
    ],
    default: [
      'interface Switch {\n    void on();\n    void off();\n\n    ',
      ['default void blink()', 'has a body; classes may override it'],
      ' {\n        ',
      ['on();', 'may use what is promised'],
      '\n        off();\n    }\n\n    ',
      ['static Switch none()', 'called as Switch.none()'],
      ' { … }\n}\n\n',
      ['Polite.super.hi();', 'picks one of two defaults by name'],
    ],
    abstract: [
      ['abstract class Page', 'you can’t make one with new'],
      ' {\n    ',
      ['private String title;', 'fields are allowed'],
      '\n\n    ',
      ['final void print()', 'the plan, for good'],
      ' {\n        head();\n        body();\n    }\n\n    void head() { … }\n\n    ',
      ['abstract void body();', 'the gap: each class below fills it'],
      '\n}\n\nclass Bill extends Page {\n    @Override\n    void body() { … }\n}',
    ],
    lambda: [
      ['@FunctionalInterface', 'compiler, watch that it stays one method'],
      '\ninterface Rule {\n    ',
      ['boolean ok(int x);', 'the one abstract method'],
      '\n}\n\nRule even = ',
      ['x -> x % 2 == 0', 'the body of ok'],
      ';\n',
      ['even.ok(4)', 'call it by its method'],
      ';\n\nFunction<String, Integer> f = ',
      ['String::length', 'the same as s -> s.length()'],
      ';\n',
      ['f.apply("tea")', 'Function’s method is called apply'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    'two-hats': {
      code: java('Phone p = new Phone();\nshoot(p);\nlisten(p);', { types: 'interface Camera {\n    String photo();\n}\n\ninterface Player {\n    String play();\n}\n\nclass Phone implements Camera, Player {\n    @Override\n    public String photo() {\n        return "click";\n    }\n\n    @Override\n    public String play() {\n        return "la la";\n    }\n}', helpers: 'static void shoot(Camera c) {\n    System.out.println(c.photo());\n}\n\nstatic void listen(Player p) {\n    System.out.println(p.play());\n}' }),
      out: 'click\nla la\n',
    },
    'who-wins': {
      code: java('new Guest().hi();', { types: 'interface Polite {\n    default void hi() {\n        System.out.println("Polite");\n    }\n}\n\nclass Base {\n    public void hi() {\n        System.out.println("Base");\n    }\n}\n\nclass Guest extends Base implements Polite {}' }),
      out: 'Base\n',
    },
    'constructor-runs': {
      code: java('new Bill();\nnew Bill();', { types: 'abstract class Page {\n    Page() {\n        System.out.println("a new page");\n    }\n}\n\nclass Bill extends Page {}' }),
      out: 'a new page\na new page\n',
    },
    'own-type': {
      code: java('Rule even = x -> x % 2 == 0;\nSystem.out.println(even.ok(7));\nSystem.out.println(even.ok(8));', { types: '@FunctionalInterface\ninterface Rule {\n    boolean ok(int x);\n}' }),
      out: 'false\ntrue\n',
    },
  },
  breaks: {
    'not-public': mistake(java('Switch s = new Lamp();\ns.on();', { types: 'interface Switch {\n    void on();\n}\n\nclass Lamp implements Switch {\n    void on() {\n        System.out.println("on");\n    }\n}' }), '    void on() {', [['    void on() {', '    public void on() {']], {
      kind: 'compile',
      shows: 'Main.java:6: error: on() in Lamp cannot implement on() in Switch\n    void on() {\n         ^\n  attempting to assign weaker access privileges; was public',
      match: 'attempting to assign weaker access privileges; was public',
      why: 'All that an interface promises is public. Lamp may not offer it to fewer people.',
      out: 'on\n',
    }),
    'two-defaults': mistake(
      java('new Host().hi();', { types: 'interface Hindi {\n    default void hi() {\n        System.out.println("Namaste");\n    }\n}\n\ninterface English {\n    default void hi() {\n        System.out.println("Hello");\n    }\n}\n\nclass Host implements Hindi, English {\n}' }),
      'class Host implements Hindi, English {',
      [['Hindi, English {\n', 'Hindi, English {\n    @Override\n    public void hi() {\n        Hindi.super.hi();\n    }\n']],
      {
        kind: 'compile',
        missing: true,
        shows: 'Main.java:13: error: types Hindi and English are incompatible;\nclass Host implements Hindi, English {\n^\n  class Host inherits unrelated defaults for hi() from types Hindi and English',
        match: 'class Host inherits unrelated defaults for hi() from types Hindi and English',
        why: 'Two bodies for the same method, and Java will not choose. Host has to write its own hi, and may hand over to one of the two.',
        out: 'Namaste\n',
      },
    ),
    'new-abstract': mistake(java('Page p = new Page();\np.print();', { types: PAGE }), 'new Page()', [['new Page()', 'new Bill()']], {
      kind: 'compile',
      shows: 'Main.java:18: error: Page is abstract; cannot be instantiated\n        Page p = new Page();\n                 ^',
      match: 'error: Page is abstract; cannot be instantiated',
      why: 'A Page alone has a gap: what would body() do? The variable may be a Page, but the object has to be a Bill.',
      out: 'Total: 90\n',
    }),
    captured: mistake(
      java('List<Supplier<Integer>> later = new ArrayList<>();\nfor (int i = 0; i < 3; i++) {\n    later.add(() -> i);\n}\nfor (var s : later) System.out.println(s.get());', { uses: 'util.ArrayList util.List util.function.Supplier' }),
      ['later.add(() -> i);', 'for (int i = 0'],
      [['    later.add(() -> i);', '    int now = i;\n            later.add(() -> now);']],
      {
        kind: 'compile',
        shows: 'Main.java:9: error: local variables referenced from a lambda expression must be final or effectively final\n            later.add(() -> i);\n                            ^',
        match: 'error: local variables referenced from a lambda expression must be final or effectively final',
        why: 'A lambda takes a copy of the variable. i goes on changing, so which value should it take? Give it one that never changes.',
        out: '0\n1\n2\n',
      },
    ),
  },
  arrange: {
    'both-hands': {
      ...arrange([], 'true\n'),
      before: 'interface Bag {\n    int size();\n',
      lines: ['    {{default|abstract}} boolean isEmpty() {', '        return {{size() == 0|size() > 0}};', '    }'],
      after: '}\n\npublic class Main {\n    public static void main(String[] args) {\n        Bag none = () -> 0;\n        System.out.println(none.isEmpty());\n    }\n}\n',
    },
    negate: arrange(['Predicate<String> isShort = s -> s.length() {{<|>}} 4;', 'List<String> rest = words.stream()', '        .filter(isShort.{{negate()|and(isShort)}})', '        .toList();', 'System.out.println(rest);'], '[apple, mango]\n', { uses: 'util.List util.function.Predicate', first: 'List<String> words = List.of("fig", "apple", "tea", "mango");' }),
  },
  makes: {
    shapes: {
      starter: java('Scanner in = new Scanner(System.in);\nList<Shape> shapes = new ArrayList<>();\nwhile (in.hasNext()) {\n    if (in.next().equals("square")) shapes.add(new Square(in.nextInt()));\n    else shapes.add(new Rect(in.nextInt(), in.nextInt()));\n}\nint sum = 0;\nfor (Shape s : shapes) sum += s.area();\nSystem.out.println(sum);', { uses: 'util.ArrayList util.List util.Scanner', types: 'interface Shape {\n    int area();\n}\n\nrecord Square(int side) implements Shape {\n    @Override\n    public int area() {\n        return 0;    // your code here\n    }\n}\n\nrecord Rect(int width, int height) implements Shape {\n    @Override\n    public int area() {\n        return 0;    // and here\n    }\n}' }),
      idiom: 'Declare by the interface: `List<Shape>`, never `List<Square>`, unless you need more.',
    },
    'price-list': {
      starter: java('Scanner in = new Scanner(System.in);\nShop shop = in.next().equals("flat") ? item -> 10 : item -> item.length();\nList<String> items = new ArrayList<>();\nwhile (in.hasNext()) items.add(in.next());\nSystem.out.println(shop.total(items));', { uses: 'util.ArrayList util.List util.Scanner', types: 'interface Shop {\n    int price(String item);\n\n    default int total(List<String> items) {\n        // your code here\n        return 0;\n    }\n}' }),
      idiom: 'Or in one line: `items.stream().mapToInt(this::price).sum()`.',
    },
    drinks: {
      starter: java('Scanner in = new Scanner(System.in);\nwhile (in.hasNext()) {\n    Drink d = in.next().equals("tea") ? new Tea() : new Coffee();\n    d.make();\n}', { uses: 'util.Scanner', types: 'abstract class Drink {\n    void make() {\n        System.out.println("boil");\n        add();\n        System.out.println("pour");\n    }\n\n    abstract void add();\n}\n\nclass Tea extends Drink {\n    @Override\n    void add() {\n        // your code here\n    }\n}\n\nclass Coffee extends Drink {\n    @Override\n    void add() {\n        // and here\n    }\n}' }),
      idiom: 'If the gap is only one method, many now pass a lambda instead: `make(() -> …)`.',
    },
    rules: {
      starter: java('Scanner in = new Scanner(System.in);\nint a = in.nextInt();\nint b = in.nextInt();\nRule above = x -> x > a;\nRule below = x -> x < b;\nRule both = above.and(below);\nwhile (in.hasNextInt()) {\n    int x = in.nextInt();\n    if (both.ok(x)) System.out.println(x);\n}', { uses: 'util.Scanner', types: 'interface Rule {\n    boolean ok(int x);\n\n    default Rule and(Rule other) {\n        // your code here\n        return this;\n    }\n}' }),
      idiom: '`Predicate` and `IntPredicate` have and, or and negate built in.',
    },
  },
}
export default pack
