import type { LangPack } from '../../pack'
import { arrange, java, mistake } from '../../javaProgram'
import { prog } from '../../prog'

/* Exceptions in Java. Outputs and messages are recorded from real runs. */

const TOO_LITTLE = `class TooLittle extends Exception {
    private static final long serialVersionUID = 1L;
    final int missing;

    TooLittle(int missing) {
        super(missing + " missing");
        this.missing = missing;
    }
}`

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-java-ex-family': prog`
// {=s}
boolean mustHandle(Class<?> c) {  // @start
  while (c != null) {
    if (isRuntimeException(c)
        || isError(c))
      return false;         // @free
    c = c.getSuperclass();  // @up
  }
  return true;              // @after
}
`,
    'pl-java-ex-travel': prog`
// without a catch, main needs throws too
void main() throws IOException { // @start,main
  load();                   // @start,main
}
void load() throws IOException {  // @after
  read();                   // @load
}
void read() throws IOException {
  throw new IOException();  // @throw
}
// the catch is in: {=s}
`,
    'pl-java-ex-closing': prog`
try (var in = open("a");    // @in
     var out = open("b")) {  // @out
  copy(in, out);            // @copy
}                           // @close
// here, copy {=s}
// next line                @after
`,
    'pl-java-ex-finally': prog`
try {
  work();                   // @work
} catch (IOException e) {
  sorry();                  // @catch
} finally {
  tidyUp();                 // @finally
}
next();                     // @next
// work {=s}
`,
  },
  syntax: {
    catches: [
      'try {\n    return Files.readString(path);\n} catch (',
      ['NoSuchFileException e', 'the special one first'],
      ') {\n    return "";\n} catch (',
      ['IOException | IllegalStateException e', 'one answer for two kinds'],
      ') {\n    log.println(',
      ['e.getMessage()', 'what was wrong, as a text'],
      ');\n    ',
      ['throw e;', 'send it on up'],
      '\n}',
    ],
    throwing: [
      'String load(String name) ',
      ['throws IOException', 'says: this may come out of me'],
      ' {\n    if (name.isEmpty())\n        ',
      ['throw new IllegalArgumentException("no name");', 'do it now; unchecked, so not declared'],
      '\n    return Files.readString(Path.of(name));\n}\n\nclass TooLittle ',
      ['extends Exception', 'your own, checked'],
      ' {\n    TooLittle(int missing) {\n        ',
      ['super(missing + " missing");', 'the message'],
      '\n    }\n}',
    ],
    with: [
      'try (',
      ['var in = Files.newBufferedReader(a);', 'opened first, closed last'],
      '\n     ',
      ['var out = Files.newBufferedWriter(b)', 'more than one: put ; between'],
      ') {\n    in.transferTo(out);\n}\n\nclass Timer ',
      ['implements AutoCloseable', 'now it may go in there, too'],
      ' {\n    @Override\n    public void ',
      ['close()', 'called for you at the end'],
      ' { … }\n}',
    ],
    cause: [
      'try {\n    save(user);\n} catch (SQLException e) {\n    throw new StoreException("can’t save " + user.id(), ',
      ['e', 'the cause: never leave it out'],
      ');\n} finally {\n    ',
      ['lock.unlock();', 'runs whatever happened'],
      '\n}\n\n',
      ['e.getCause()', 'the one inside, or null'],
      ';\n',
      ['e.printStackTrace()', 'all of it, with every Caused by'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    'first-fits': { code: java('try {\n    Integer.parseInt("x");\n} catch (NumberFormatException e) {\n    System.out.println("first");\n} catch (RuntimeException e) {\n    System.out.println("second");\n}'), out: 'first\n' },
    trace: { code: java('try {\n    load();\n} catch (IllegalStateException e) {\n    for (var line : e.getStackTrace()) System.out.println(line.getMethodName());\n}', { helpers: 'static void load() {\n    read();\n}\n\nstatic void read() {\n    throw new IllegalStateException("nothing to read");\n}' }), out: 'read\nload\nmain\n' },
    suppressed: {
      code: java('try (Door d = new Door()) {\n    d.work();\n} catch (IllegalStateException e) {\n    System.out.println(e.getMessage());\n    System.out.println("and " + e.getSuppressed()[0].getMessage());\n}', { types: 'class Door implements AutoCloseable {\n    void work() {\n        throw new IllegalStateException("work");\n    }\n\n    @Override\n    public void close() {\n        throw new IllegalStateException("close");\n    }\n}' }),
      out: 'work\nand close\n',
    },
    'return-first': { code: java('System.out.println(f());', { helpers: 'static int f() {\n    try {\n        return 1;\n    } finally {\n        System.out.println("bye");\n    }\n}' }), out: 'bye\n1\n' },
  },
  breaks: {
    'too-general': mistake(
      java('try {\n    Integer.parseInt("x");\n} catch (RuntimeException e) {\n    System.out.println("something else");\n} catch (NumberFormatException e) {\n    System.out.println("not a number");\n}'),
      ['catch (RuntimeException e)', 'catch (NumberFormatException e)'],
      [['catch (RuntimeException e) {\n            System.out.println("something else");\n        } catch (NumberFormatException e) {\n            System.out.println("not a number");', 'catch (NumberFormatException e) {\n            System.out.println("not a number");\n        } catch (RuntimeException e) {\n            System.out.println("something else");']],
      {
        kind: 'compile',
        shows: 'Main.java:7: error: exception NumberFormatException has already been caught\n        } catch (NumberFormatException e) {\n          ^',
        match: 'error: exception NumberFormatException has already been caught',
        why: 'A NumberFormatException is a RuntimeException, so the first catch takes it. Put the special one first.',
        out: 'not a number\n',
      },
    ),
    unreported: mistake(java('String text = Files.readString(Path.of("missing.txt"));\nSystem.out.println(text);', { uses: 'io.IOException nio.file.Files nio.file.Path' }).replace('import java.io.IOException;\n', ''), 'Files.readString', [['import java.nio.file.Files;', 'import java.io.IOException;\nimport java.nio.file.Files;'], ['        String text = Files.readString(Path.of("missing.txt"));\n        System.out.println(text);\n', '        try {\n            String text = Files.readString(Path.of("missing.txt"));\n            System.out.println(text);\n        } catch (IOException e) {\n            System.out.println("no file");\n        }\n']], {
      kind: 'compile',
      shows: 'Main.java:6: error: unreported exception IOException; must be caught or declared to be thrown\n        String text = Files.readString(Path.of("missing.txt"));\n                                      ^',
      match: 'error: unreported exception IOException; must be caught or declared to be thrown',
      why: 'readString says that it throws an IOException, and that is a checked one. So decide: catch it here, or pass it on with throws.',
      out: 'no file\n',
    }),
    unflushed: mistake(java('PrintWriter out = new PrintWriter(System.out);\nout.println("done");', { uses: 'io.PrintWriter' }), ['PrintWriter out = new', 'out.println("done");'], [['        PrintWriter out = new PrintWriter(System.out);\n        out.println("done");\n', '        try (PrintWriter out = new PrintWriter(System.out)) {\n            out.println("done");\n        }\n']], {
      kind: 'wrong',
      shows: '',
      why: 'The writer collects the text first, and sends it off when it is full or closed. Nobody closed it. In the brackets of try, that can’t be forgotten.',
      out: 'done\n',
    }),
    'no-cause': mistake(java('try {\n    seats("x");\n} catch (IllegalStateException e) {\n    System.out.println(e.getCause().getMessage());\n}', { helpers: 'static int seats(String s) {\n    try {\n        return Integer.parseInt(s);\n    } catch (NumberFormatException e) {\n        throw new IllegalStateException("bad settings");\n    }\n}' }), 'throw new IllegalStateException("bad settings");', [['"bad settings"', '"bad settings", e']], {
      kind: 'runtime',
      shows: 'Exception in thread "main" java.lang.NullPointerException: Cannot invoke "java.lang.Throwable.getMessage()" because the return value of "java.lang.IllegalStateException.getCause()" is null',
      match: 'java.lang.NullPointerException',
      why: 'The new exception knows nothing of the old one. Hand e over as the second argument, and it becomes the cause.',
      out: 'For input string: "x"\n',
    }),
  },
  arrange: {
    'check-age': {
      ...arrange([], 'age: -5\n'),
      before: 'public class Main {\n    static int age(String s) {',
      lines: ['        int n = Integer.parseInt(s);', '        if (n < 0) {', '            {{throw|throws}} new IllegalArgumentException({{"age: " + n|"age: "}});', '        }', '        return n;'],
      after: '    }\n\n    public static void main(String[] args) {\n        if (age("41") != 41) System.out.println("wrong");\n        try {\n            age("-5");\n        } catch (IllegalArgumentException e) {\n            System.out.println(e.getMessage());\n        }\n    }\n}\n',
    },
    cleanup: {
      ...arrange([], 'clean\nfailed\n'),
      before: 'public class Main {\n    static void work(int n) {',
      lines: ['        try {', '            System.out.println(10 / n);', '        } {{finally|catch (ArithmeticException e)}} {', '            System.out.println("clean");'],
      after: '        }\n    }\n\n    public static void main(String[] args) {\n        try {\n            work(0);\n        } catch (ArithmeticException e) {\n            System.out.println("failed");\n        }\n    }\n}\n',
    },
  },
  makes: {
    divide: {
      starter: java('Scanner in = new Scanner(System.in);\nwhile (in.hasNext()) {\n    String a = in.next();\n    String b = in.next();\n    // your code here\n    System.out.println(a + b);\n}', { uses: 'util.Scanner' }),
      idiom: 'For something you expect often, test it with an if. Keep exceptions for exceptions.',
    },
    account: {
      starter: java('Scanner in = new Scanner(System.in);\nAccount a = new Account(in.nextInt());\nwhile (in.hasNextInt()) {\n    try {\n        a.withdraw(in.nextInt());\n        System.out.println("left " + a.balance);\n    } catch (TooLittle e) {\n        System.out.println(e.getMessage());\n    }\n}', { uses: 'util.Scanner', types: `${TOO_LITTLE}\n\nclass Account {\n    int balance;\n\n    Account(int balance) {\n        this.balance = balance;\n    }\n\n    void withdraw(int amount) throws TooLittle {\n        // your code here\n        if (amount < 0) throw new TooLittle(0);\n    }\n}` }),
      idiom: 'Check first, change after: if it fails, the object is just as it was.',
    },
    tags: {
      starter: java('Scanner in = new Scanner(System.in);\ntry (Tag outer = new Tag(in.next()); Tag inner = new Tag(in.next())) {\n    System.out.print(outer.name.isEmpty() || inner.name.isEmpty() ? "" : in.next());\n}\nSystem.out.println();', { uses: 'util.Scanner', types: 'class Tag implements AutoCloseable {\n    final String name;\n\n    Tag(String name) {\n        this.name = name;\n        // your code here\n    }\n\n    @Override\n    public void close() {\n        // and here\n    }\n}' }),
      idiom: 'The same trick gives you timers, locks and database transactions that end by themselves.',
    },
    retry: {
      starter: java('Scanner in = new Scanner(System.in);\nSystem.out.println(retry(in, in.nextInt()));', { uses: 'util.Scanner', helpers: 'static void call(Scanner in) {\n    if (in.next().equals("fail")) throw new IllegalStateException("no answer");\n}\n\nstatic String retry(Scanner in, int k) {\n    // your code here\n    return "";\n}' }),
      idiom: 'In real programs, wait a little longer before each new try.',
    },
  },
}
export default pack
