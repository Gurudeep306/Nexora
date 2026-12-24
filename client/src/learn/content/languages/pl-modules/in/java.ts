import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Modules in Java: a file per class, a folder per package. Outputs and messages are recorded from real runs. */
const PRICES = prog`
package shop;

public class Prices {
    private static int tax(int amount) {
        return amount * 5 / 100;
    }

    public static int total(int price, int quantity) {
        int amount = price * quantity;
        return amount + tax(amount);
    }
}
`

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-mod-split': {
      code: prog`
// Main.java, all in one file  @start
static int tax(int amount) {
  return amount * 5 / 100;
}
static int total(
    int price, int n) {
  int amount = price * n;
  return amount + tax(amount);
}
static void show(int amount) {
  System.out.println(
      "to pay: " + amount);
}
// in main
int amount = total({=price}, 3);
show(amount);
@@ total
// Main.java
import shop.Prices;             // @join
import shop.Report;
int amount =                    // @call
  Prices.total({=price}, 3);    // @call
Report.show(amount);            // @print

// shop/Prices.java
public static int               // @total
    total(int price, int n) {   // @total
  int amount = price * n;
  return amount + tax(amount);  // @add
}
private static int              // @tax
    tax(int amount) {           // @tax
  return amount * 5 / 100;      // @later
}

// shop/Report.java
public static void              // @show
    show(int amount) {          // @show
  System.out.println(
      "to pay: " + amount);
}
`,
      words: { main: 'Main.java', prices: 'Prices.java', report: 'Report.java', start: 'main' },
    },
    'pl-mod-door': {
      code: prog`
// shop/Prices.java                   @start
private static int                 // @inner
    tax(int amount) {              // @inner
  return amount * 5 / 100;
}
public static int
    total(int amount) {
  return amount + tax(amount);
}

// Main.java
import shop.Prices;                // @open
int pay = Prices.total({=price});  // @back
int t = Prices.tax({=price});      // @closed
@@ free
// shop/Prices.java
private static int  // @free
    vat(int amount) {  // @free
  return amount * 5 / 100;
}
public static int
    total(int amount) {
  return amount + vat(amount);
}

// Main.java
import shop.Prices;
int pay = Prices.total({=price});
`,
      words: { main: 'Main.java', prices: 'Prices.java', start: 'main', tax: 'tax', newTax: 'vat' },
    },
    'pl-mod-build': {
      code: prog`
// Main.java and shop/Prices.java     @start
javac Main.java shop/Prices.java   // @one,two
java Main                          // @join

// Prices.java was changed            @change
javac shop/Prices.java             // @again
java Main                          // @done
`,
      words: { main: 'Main.java', prices: 'Prices.java', mainOut: 'Main.class', pricesOut: 'Prices.class', exe: 'JVM', total: 'total', hole: 'It only notes a name: Prices.total.', join: 'No linker: the JVM loads Prices.class when it is first used.' },
    },
    'pl-mod-circle': {
      code: prog`
// Main.java
Cart.pay();                         // @start

// Cart.java
static int pay() {                  // @there
  return price() - Offers.offer();  // @there
}
static int price() { return 200; }
@@ back
// Offers.java
static int offer() {                // @back,stuck
  return Cart.price() / 10;         // @back,stuck
}

// Cart.java
static int price() { return 200; }  // @look
@@ move
// Prices.java
static int price() { return 200; }  // @move,done

// Cart.java
static int pay() {
  return Prices.price()
    - Offers.offer();
}

// Offers.java
static int offer() {
  return Prices.price() / 10;
}
`,
      words: { main: 'Main.java', cart: 'Cart.java', offers: 'Offers.java', prices: 'Prices.java', takes: 'uses', stuck: 'It builds, but neither class can be used or tested without the other.' },
    },
  },
  syntax: {
    import: [
      ['import', 'let me write the short name in this file'],
      ' ',
      ['shop', 'the package: a folder of classes'],
      '.',
      ['Prices', 'the class, from the file Prices.java'],
      ';\n\n',
      ['Prices.', 'look inside that class'],
      ['total(40, 3)', 'and use its method'],
    ],
    public: [
      ['public', 'every file may use it'],
      ' static int total(int amount) {\n    return amount + tax(amount);\n}\n\n',
      ['private', 'only this class can use it'],
      ' static int tax(int amount) {\n    return amount * 5 / 100;\n}',
    ],
    tie: [
      ['package shop;', 'first line: this file belongs to the folder shop'],
      '\n\n',
      ['public class', 'one public class per file'],
      ' ',
      ['Prices', 'must be the file’s name: Prices.java'],
      ' {\n    // …\n}',
    ],
    folder: [
      'import ',
      ['shop', 'the folder shop'],
      ['.', 'a dot, where the disk has a slash'],
      ['Prices', 'the file Prices.java in it'],
      ';',
    ],
  },
  bridge: {
    import: {
      code: 'import shop.Prices;\nimport java.util.List;\n\nSystem.out.println(Prices.total(40, 3));',
      rows: {
        one: { code: 'import shop.Prices;', look: 'import a.B;' },
        ready: { code: 'import java.util.List;', look: 'import a.B;' },
        call: { code: 'Prices.total(40, 3)', look: 'Name.f()' },
        unused: { code: 'nothing is said', look: 'quiet' },
      },
    },
    public: {
      code: 'public static int total(int amount) {\n    return amount + tax(amount);\n}\n\nprivate static int tax(int amount) {\n    return amount * 5 / 100;\n}',
      rows: {
        open: { code: 'public static int total(…)', look: 'public' },
        closed: { code: 'private static int tax(…)', look: 'private', note: '`static` closes nothing here: it means that no object is needed.' },
        nothing: { code: 'open to its own package', look: 'package' },
        breach: { code: 'refused', look: 'refused' },
      },
    },
    build: {
      code: 'javac Main.java\njava Main',
      rows: {
        run: { code: 'javac Main.java && java Main', look: 'javac', note: 'Larger projects use Maven or Gradle.' },
        unit: { code: 'one class', look: 'class' },
        late: { code: 'when compiling', look: 'compile' },
      },
    },
    outside: {
      code: '<!-- pom.xml -->\n<dependency>\n  <groupId>com.google.code.gson</groupId>\n  <artifactId>gson</artifactId>\n  <version>2.13.1</version>\n</dependency>',
      rows: {
        list: { code: 'pom.xml', look: 'pom.xml', note: 'With Maven. Gradle uses `build.gradle`.' },
        get: { code: 'add it to pom.xml, then mvn compile', look: 'mvn' },
        shelf: { code: 'Maven Central', look: 'maven' },
        tests: { code: 'src/test/java/', look: 'src/test' },
      },
    },
  },
  labs: {
    ready: {
      code: prog`
import static java.lang.Math.hypot;    // a ready-made method

public class Main {
    public static void main(String[] args) {
        double far = hypot(3, 4);
        System.out.println("distance " + far);
    }
}
`,
      out: 'distance 5.0\n',
    },
    ids: {
      code: prog`
// ---- the module: one counter, one method ----
class Ids {
    private static int last = 0;

    static int next() {
        last++;
        return last;
    }
}

// ---- main ----
public class Main {
    public static void main(String[] args) {
        System.out.println("order " + Ids.next());
        System.out.println("user " + Ids.next());
        System.out.println("order " + Ids.next());
    }
}
`,
      out: 'order 1\nuser 2\norder 3\n',
    },
    before: {
      code: prog`
public class Main {
    static {
        System.out.println("ready");
    }

    public static void main(String[] args) {
        System.out.println("main starts");
    }
}
`,
      out: 'ready\nmain starts\n',
      ask: { why: 'The JVM loads the class first, and a static block runs at that moment. Only then is main called.' },
    },
    users: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        String[][] uses = {
            {"main", "cart"},
            {"cart", "offers"},
            {"cart", "prices"},
            {"offers", "prices"},
        };
        String changed = "prices";
        for (String[] pair : uses) {
            if (pair[1].equals(changed)) {
                System.out.println(pair[0]);
            }
        }
    }
}
`,
      out: 'cart\noffers\n',
    },
  },
  breaks: {
    missing: {
      code: prog`
public class Main {
    public static void main(String[] args) {
        List<Integer> marks = List.of(72, 35, 90);
        System.out.println(marks.size());
    }
}
`,
      line: [3, 1],
      kind: 'compile',
      shows: 'Main.java:3: error: cannot find symbol\n        List<Integer> marks = List.of(72, 35, 90);\n        ^\n  symbol:   class List\n  location: class Main\n',
      match: 'cannot find symbol',
      why: 'List lives in the package java.util. Only java.lang, with String and Math, is imported for you.',
      fix: prog`
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> marks = List.of(72, 35, 90);
        System.out.println(marks.size());
    }
}
`,
      out: '3\n',
    },
  },
  projects: {
    shop: {
      files: [
        {
          name: 'Main.java',
          code: prog`
import shop.Prices;

public class Main {
    public static void main(String[] args) {
        System.out.println("to pay: " + Prices.total(40, 3));
    }
}
`,
        },
        { name: 'shop/Prices.java', code: PRICES },
      ],
      run: [
        { cmd: 'javac Main.java', out: '' },
        { cmd: 'java Main', out: 'to pay: 126\n' },
      ],
    },
    closed: {
      files: [
        {
          name: 'Main.java',
          code: prog`
import shop.Prices;

public class Main {
    public static void main(String[] args) {
        System.out.println(Prices.tax(200));
    }
}
`,
        },
        { name: 'shop/Prices.java', code: PRICES },
      ],
      run: [{ cmd: 'javac Main.java', fails: true, out: 'Main.java:5: error: tax(int) has private access in Prices\n        System.out.println(Prices.tax(200));\n                                 ^\n1 error\n' }],
    },
    twice: {
      files: [
        {
          name: 'Main.java',
          code: prog`
import shop.Prices;
import shop.Report;

public class Main {
    public static void main(String[] args) {
        System.out.println("one: " + Prices.total(40, 1));
        Report.show(40, 3);
    }
}
`,
        },
        {
          name: 'shop/Report.java',
          code: prog`
package shop;

public class Report {
    public static void show(int price, int quantity) {
        System.out.println("all: " + Prices.total(price, quantity));
    }
}
`,
        },
        { name: 'shop/Prices.java', code: PRICES.replace('public class Prices {\n', 'public class Prices {\n    static {\n        System.out.println("prices ready");\n    }\n\n') },
      ],
      run: [
        { cmd: 'javac Main.java', out: '' },
        { cmd: 'java Main', out: 'prices ready\none: 42\nall: 126\n' },
      ],
    },
    circle: {
      files: [
        { name: 'Main.java', code: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println(Cart.pay());\n    }\n}\n' },
        {
          name: 'Cart.java',
          code: prog`
class Cart {
    static int price() { return 200; }

    static int pay() { return price() - Offers.offer(); }
}
`,
        },
        {
          name: 'Offers.java',
          code: prog`
class Offers {
    static int offer() { return Cart.price() / 10; }
}
`,
        },
      ],
      run: [
        { cmd: 'javac Main.java', out: '' },
        { cmd: 'java Main', out: '180\n' },
      ],
    },
    folders: {
      files: [
        {
          name: 'Main.java',
          code: prog`
import shop.ui.Report;

public class Main {
    public static void main(String[] args) {
        Report.show(40, 3);
    }
}
`,
        },
        { name: 'shop/Prices.java', code: PRICES },
        {
          name: 'shop/ui/Report.java',
          code: prog`
package shop.ui;

import shop.Prices;

public class Report {
    public static void show(int price, int quantity) {
        System.out.println("to pay: " + Prices.total(price, quantity));
    }
}
`,
        },
      ],
      run: [
        { cmd: 'javac Main.java', out: '' },
        { cmd: 'java Main', out: 'to pay: 126\n' },
      ],
    },
  },
  arrange: {
    first: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        String[] files = {"cart", "main", "prices"};\n        String[] used = {"cart", "prices", "prices"};',
      lines: ['        for (String f : files) {', '            boolean found = {{false|true}};', '            for (String u : used) {', '                if (u.equals(f)) found = true;', '            }', '            if ({{!found|found}}) System.out.println(f);'],
      after: '        }\n    }\n}',
      out: 'main\n',
    },
    rebuild: {
      before: 'public class Main {\n    public static void main(String[] args) {\n        int[] times = {5, 9, 8, 7};\n        int[] built = {6, 8, 4, 7};',
      lines: ['        int count = {{0|1}};', '        for (int i = 0; i < times.length; i++) {', '            if (times[i] {{>|>=|<}} built[i]) {', '                count++;', '            }'],
      after: '        }\n        System.out.println(count);\n    }\n}',
      out: '2\n',
    },
  },
  makes: {
    bulk: { starter: 'import java.util.Scanner;\n\n// ---- prices ----\nclass Prices {\n    static int total(int price, int quantity) {\n        return 0;    // your code here\n    }\n}\n\n// ---- main ----\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        int price = in.nextInt();\n        int quantity = in.nextInt();\n        System.out.println(Prices.total(price, quantity));\n    }\n}\n', idiom: 'The 10 and the 5 become `private static final int` constants at the top of the class.' },
    wallet: { starter: 'import java.util.Scanner;\n\n// ---- the module ----\nclass Wallet {\n    private static int balance = 100;\n\n    static int take(int amount) {\n        return balance;    // your code here\n    }\n}\n\n// ---- main ----\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        while (in.hasNextInt()) {\n            System.out.println(Wallet.take(in.nextInt()));\n        }\n    }\n}\n', idiom: 'A private field with one method that guards it: Java programmers call this encapsulation.' },
    once: { starter: 'import java.util.HashSet;\nimport java.util.Scanner;\nimport java.util.Set;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        Set<String> loaded = new HashSet<>();\n        while (in.hasNext()) {\n            String name = in.next();\n            // your code here\n        }\n    }\n}\n', idiom: '`Set.add` already answers true for a new name, so no separate `contains` is needed.' },
    pairs: { starter: 'import java.util.ArrayList;\nimport java.util.List;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        List<String[]> pairs = new ArrayList<>();\n        while (in.hasNext()) pairs.add(new String[] {in.next(), in.next()});\n\n        // your code here\n    }\n}\n', idiom: 'A small `record Pair(String user, String used)` reads better than `a[0]` and `a[1]`.' },
  },
  questions: {
    'md-names-default': { answer: 1, miss: ['That needs the word `public`.', '', 'That needs the word `private`.'], explain: 'Without a word, a Java method is open to its own package, the classes in the same folder. `public` opens it to all, `private` closes it.' },
    'md-build-late': { explain: 'javac checks every name in the class, whether its line ever runs or not.' },
    'md-build-once': { explain: 'The JVM loads a class once, when it is first used, and its `static` block runs then.' },
    'md-build-link': { code: 'error: package shop does not exist\nimport shop.Prices;', explain: 'javac looked for a folder called shop, with Prices in it, from the folder you are in. It was not there.' },
    'md-lay-list': { prompt: 'You open a Java project that uses Maven. Which file tells you which outside packages it uses?', options: ['pom.xml', 'Main.java', 'README.md', '.gitignore'], explain: 'pom.xml names the project and its dependencies. A project with Gradle has build.gradle instead.' },
  },
}
export default pack
