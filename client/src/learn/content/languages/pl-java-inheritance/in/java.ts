import type { LangPack } from '../../pack'
import { arrange, java, mistake } from '../../javaProgram'
import { prog } from '../../prog'

/* Inheritance in Java. Outputs and messages are recorded from real runs. */

const DOG = `class Animal {
    String speak() {
        return "...";
    }
}

class Dog extends Animal {
    @Override
    String speak() {
        return "Woof";
    }
}`

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-java-in-build': prog`
class Dog extends Animal {
  Dog(String name, int tricks) {
    super(name);            // @super
    this.tricks = tricks;   // @body
  }
}
new Dog("{=s}", {=k});      // @dog,after
`,
    'pl-java-in-climb': prog`
Animal a = new {=s}();      // @start
a.{=m}();
// the class of the object:
//   is it there?           @look
//   if not, one class up
// run it                   @run,after
`,
    'pl-java-in-overload': prog`
class Point {               // @start
  boolean equals({=s} o)
    { ... }                 // @look
}
points.contains(p);
// calls o.equals(p),
//   with (Object)          @compile
//   on this object         @run,after
`,
    'pl-java-in-down': prog`
// {=s}                     @start
for (Animal a : animals)
  if (a instanceof Dog d)   // @ask
    d.fetch();              // @fetch
// all asked                @after
`,
  },
  syntax: {
    extends: [
      'class Dog ',
      ['extends Animal', 'has all that Animal has'],
      ' {\n    private int tricks;\n\n    Dog(String name, int tricks) {\n        ',
      ['super(name);', 'first build the Animal part'],
      '\n        this.tricks = tricks;\n    }\n}\n\n',
      ['Animal a = new Dog("Rex", 3);', 'a Dog can stand wherever an Animal is wanted'],
    ],
    override: [
      'class Dog extends Animal {\n    ',
      ['@Override', 'compiler, check that I replace one'],
      '\n    ',
      ['String speak()', 'same name, same parameters'],
      ' {\n        return "Woof, not " + ',
      ['super.speak()', 'the one from Animal'],
      ';\n    }\n}\n\nfor (Animal a : animals)\n    ',
      ['a.speak()', 'each object answers for itself'],
      ';',
    ],
    both: [
      ['boolean equals(Object o)', 'overrides the one of Object'],
      ' { … }\n',
      ['boolean equals(Point p)', 'one more method: an overload'],
      ' { … }\n\nvoid ',
      ['show(int x)', 'overloads differ in their parameters'],
      ' { … }\nvoid show(String s) { … }\n\n',
      ['a.name', 'a field goes by the type of a'],
      ';\n',
      ['a.name()', 'a method goes by the object'],
      ';',
    ],
    pattern: [
      'if (a ',
      ['instanceof Dog d', 'is it one? Then call it d'],
      ')\n    d.fetch();\n\nif (x instanceof String s ',
      ['&& s.length() > 3', 's can be used right away'],
      ') …\n\nif (',
      ['!(x instanceof String)', 'and if it is not'],
      ') return;\n\nDog d = ',
      ['(Dog) a', 'a cast: throws if it is no Dog'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    order: {
      code: java('new Puppy();', { types: 'class Animal {\n    Animal() {\n        System.out.println("Animal");\n    }\n}\n\nclass Dog extends Animal {\n    Dog() {\n        System.out.println("Dog");\n    }\n}\n\nclass Puppy extends Dog {\n    Puppy() {\n        System.out.println("Puppy");\n    }\n}' }),
      out: 'Animal\nDog\nPuppy\n',
    },
    inside: {
      code: java('new Dog().hello();', { types: 'class Animal {\n    void hello() {\n        System.out.println("Hello, " + speak());\n    }\n\n    String speak() {\n        return "...";\n    }\n}\n\nclass Dog extends Animal {\n    @Override\n    String speak() {\n        return "Woof";\n    }\n}' }),
      out: 'Hello, Woof\n',
    },
    declared: {
      code: java('Object o = "hi";\nshow(o);\nshow("hi");', { helpers: 'static void show(Object x) {\n    System.out.println("Object");\n}\n\nstatic void show(String x) {\n    System.out.println("String");\n}' }),
      out: 'Object\nString\n',
    },
    'null-check': { code: java('String s = null;\nSystem.out.println(s instanceof String);\nSystem.out.println("x" instanceof String);'), out: 'false\ntrue\n' },
  },
  breaks: {
    'no-super': mistake(
      java('System.out.println(new Dog("Rex").name);', { types: 'class Animal {\n    final String name;\n\n    Animal(String name) {\n        this.name = name;\n    }\n}\n\nclass Dog extends Animal {\n    Dog(String name) {\n        System.out.print("");\n    }\n}' }),
      ['Dog(String name) {', 'System.out.print("");'],
      [['System.out.print("");', 'super(name);']],
      {
        kind: 'compile',
        shows: 'Main.java:10: error: constructor Animal in class Animal cannot be applied to given types;\n    Dog(String name) {\n                     ^\n  required: String\n  found:    no arguments',
        match: 'error: constructor Animal in class Animal cannot be applied to given types;',
        why: 'Without super(…), Java writes super() into the first line. But Animal wants a name. Hand it on: super(name).',
        out: 'Rex\n',
      },
    ),
    typo: mistake(
      java('Animal a = new Dog();\nSystem.out.println(a.speak());', { types: DOG.replace('    @Override\n    String speak()', '    String speek()') }),
      'String speek()',
      [['    String speek()', '    String speak()']],
      {
        kind: 'wrong',
        shows: '...\n',
        why: 'speek is a new method that nobody calls, and speak still comes from Animal. With @Override above it, this would not compile.',
        out: 'Woof\n',
      },
    ),
    field: mistake(
      java('Animal a = new Dog();\nSystem.out.println(a.sound);', { types: 'class Animal {\n    String sound = "...";\n\n    String sound() {\n        return "...";\n    }\n}\n\nclass Dog extends Animal {\n    String sound = "Woof";\n\n    @Override\n    String sound() {\n        return "Woof";\n    }\n}' }),
      ['println(a.sound)', 'Animal a = new Dog()'],
      [['a.sound)', 'a.sound())']],
      {
        kind: 'wrong',
        shows: '...\n',
        why: 'The object has two fields called sound. Which one you get goes by the type of a: Animal. Only methods ask the object.',
        out: 'Woof\n',
      },
    ),
    cast: mistake(
      java('for (Animal a : List.of(new Dog("Rex"), new Cat())) {\n    Dog d = (Dog) a;\n    System.out.println(d.name() + " fetches");\n}', { uses: 'util.List', types: 'interface Animal {}\n\nrecord Dog(String name) implements Animal {}\n\nrecord Cat() implements Animal {}' }),
      'Dog d = (Dog) a;',
      [['Dog d = (Dog) a;\n            System', 'if (a instanceof Dog d) System']],
      {
        kind: 'runtime',
        shows: 'Rex fetches\nException in thread "main" java.lang.ClassCastException: class Cat cannot be cast to class Dog',
        match: 'java.lang.ClassCastException: class Cat cannot be cast to class Dog',
        why: 'A cast changes nothing. It only claims that a is a Dog, and Java checks the claim. Ask with instanceof first.',
        out: 'Rex fetches\n',
      },
    ),
  },
  arrange: {
    bonus: {
      ...arrange([], '1500\n'),
      before: 'class Employee {\n    int pay() {\n        return 1000;\n    }\n}\n',
      lines: ['class Manager {{extends|implements}} Employee {', '    @Override', '    int pay() {', '        return {{super.pay()|pay()}} + 500;', '    }'],
      after: '}\n\npublic class Main {\n    public static void main(String[] args) {\n        Employee e = new Manager();\n        System.out.println(e.pay());\n    }\n}\n',
    },
    'long-words': arrange(['for (Object x : things) {', '    if (x instanceof {{String s|Integer s}}', '            && {{s.length() > 3|s.length() < 3}}) {', '        System.out.println(s);', '    }'], 'milk\n', { uses: 'util.List', last: '}', first: 'List<Object> things = List.of("tea", 12345, "milk");' }),
  },
  makes: {
    savings: {
      starter: java('Scanner in = new Scanner(System.in);\nSavings s = new Savings(in.nextInt(), in.nextInt());\nint years = in.nextInt();\nfor (int i = 0; i < years; i++) s.year();\nSystem.out.println(s.balance());', { uses: 'util.Scanner', types: 'class Account {\n    private int balance;\n\n    Account(int balance) {\n        this.balance = balance;\n    }\n\n    int balance() {\n        return balance;\n    }\n\n    void add(int x) {\n        balance += x;\n    }\n}\n\nclass Savings extends Account {\n    private final int percent;\n\n    Savings(int start, int percent) {\n        super(0);\n        this.percent = percent;\n        // your code here\n    }\n\n    void year() {\n        // and here\n    }\n}' }),
      idiom: 'The class below uses the methods of its base, not its fields. Then the rules of the base still hold.',
    },
    tickets: {
      starter: java('Scanner in = new Scanner(System.in);\nint sum = 0;\nwhile (in.hasNext()) {\n    String kind = in.next();\n    int full = in.nextInt();\n    Ticket t = switch (kind) {\n        case "child" -> new Child(full);\n        case "senior" -> new Senior(full);\n        default -> new Ticket(full);\n    };\n    sum += t.price();\n}\nSystem.out.println(sum);', { uses: 'util.Scanner', types: 'class Ticket {\n    private final int full;\n\n    Ticket(int full) {\n        this.full = full;\n    }\n\n    int price() {\n        return full;\n    }\n}\n\nclass Child extends Ticket {\n    Child(int full) {\n        super(full);\n    }\n    // your code here\n}\n\nclass Senior extends Ticket {\n    Senior(int full) {\n        super(full);\n    }\n    // and here\n}' }),
      idiom: '`@Override` on every method that replaces one, always.',
    },
    different: {
      starter: java('Scanner in = new Scanner(System.in);\nList<Point> seen = new ArrayList<>();\nwhile (in.hasNextInt()) {\n    Point p = new Point(in.nextInt(), in.nextInt());\n    if (!seen.contains(p)) seen.add(p);\n}\nSystem.out.println(seen.size());', { uses: 'util.ArrayList util.List util.Objects util.Scanner', types: 'class Point {\n    final int x, y;\n\n    Point(int x, int y) {\n        this.x = x;\n        this.y = y;\n    }\n\n    @Override\n    public int hashCode() {\n        return Objects.hash(x, y);\n    }\n\n    // your code here\n}' }),
      idiom: 'A `record Point(int x, int y) {}` would bring all of this along.',
    },
    mixed: {
      starter: java('Scanner in = new Scanner(System.in);\nList<Object> bag = new ArrayList<>();\nwhile (in.hasNext()) bag.add(in.hasNextInt() ? (Object) in.nextInt() : in.next());\nint sum = 0;\nint letters = 0;\nfor (Object x : bag) {\n    // your code here\n}\nSystem.out.println(sum + " " + letters);', { uses: 'util.ArrayList util.List util.Scanner' }),
      idiom: 'Since Java 21, a `switch` can do this too: `case Integer n -> …`. See the chapter on sealed types.',
    },
  },
}
export default pack
