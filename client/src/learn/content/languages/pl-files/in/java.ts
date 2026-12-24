import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-file-write': prog`
// list.txt holds old text       // @start
var out = newBufferedWriter(path); // @open
for (String word : words)
    out.write(word + "\n");      // @put
out.close();                     // @close
// the end                       // @done`,
    'pl-file-lines': prog`
int total = 0;                   // @start
String line = in.readLine();
while (line != null) {           // @end
    total += parseInt(line);     // @read
    line = in.readLine();
}
out.println(total);              // @done`,
    'pl-file-close': prog`
try (var in = open(name)) {      // @open,close
    for (var s : linesOf(in))
        check(parseInt(s));      // @read,fail
    out.println("all read");     // @done
} catch (BadNumber e) {
    out.println("bad line");     // @tell
}`,
    'pl-file-missing': prog`
String best;                     // @start
try {
    best = readString(path);     // @look,found
} catch (NoSuchFile e) {         // @fail
    best = "0";                  // @plan
}
out.println(best);               // @done`,
  },
  syntax: {
    write: [
      'try (BufferedWriter out =\n        ',
      ['Files.newBufferedWriter(', 'opens for writing, from empty'],
      ['Path.of("list.txt")', 'the name, as a path'],
      ')) {\n    ',
      ['out.write', 'puts text into the file'],
      '("tea',
      ['\\n', 'ends the line; write adds none itself'],
      '");\n',
      ['}', 'the file is closed here'],
    ],
    lines: [
      'String ',
      ['line', 'a text, without its newline'],
      ';\nwhile ((line = ',
      ['in.readLine()', 'reads the next line'],
      ') ',
      ['!= null', 'null means: the end of the file'],
      ') {\n    System.out.println(line);\n}',
    ],
    close: [
      ['try (', 'what stands in here is closed at the end'],
      'BufferedReader in = Files.newBufferedReader(path)) {\n    ',
      ['work(in);', 'may fail; the file is closed anyway'],
      '\n} ',
      ['catch', 'by now the file is closed'],
      ' (NumberFormatException e) {\n    System.out.println("bad line");\n}',
    ],
    missing: [
      'int best;\ntry {\n    best = Integer.parseInt(',
      ['Files.readString', 'throws if there is no such file'],
      '(path).trim());\n} catch (',
      ['NoSuchFileException', 'only this reason, no other'],
      ' e) {\n    ',
      ['best = 0;', 'the plan for the first run'],
      '\n}',
    ],
  },
  bridge: {
    write: {
      code: prog`
Path path = Path.of("list.txt");
Files.writeString(path, "tea\n");`,
      rows: {
        write: { code: 'Files.writeString(path, text)', look: 'write in one call' },
        add: { code: 'Files.writeString(path, text, APPEND)', look: 'append', note: 'APPEND is in `StandardOpenOption`.' },
        all: { code: 'Files.readString(path)', look: 'read in one call' },
      },
    },
    lines: {
      code: prog`
String line;
while ((line = in.readLine()) != null) {
    System.out.println(line);
}`,
      rows: {
        loop: { code: 'while ((line = in.readLine()) != null)', look: 'while read' },
        mark: { code: 'cut off by readLine', look: 'cut off' },
        stop: { code: 'null', look: 'null' },
      },
    },
    close: {
      code: prog`
try (BufferedReader in = Files.newBufferedReader(path)) {
    use(in);
}`,
      rows: {
        how: { code: 'try (…) { … }', look: 'try ( )' },
        when: { code: 'at the end of the block', look: 'block' },
        forget: { code: 'text may be missing', look: 'text may be missing' },
      },
    },
    missing: {
      code: prog`
try {
    text = Files.readString(path);
} catch (NoSuchFileException e) {
    System.out.println("no such file");
}`,
      rows: {
        says: { code: 'NoSuchFileException', look: 'an exception', note: 'It is checked: the compiler makes you catch or declare IOException.' },
        only: { code: 'catch (NoSuchFileException e)', look: 'by its kind' },
        ask: { code: 'Files.exists(path)', look: 'exists' },
      },
    },
  },
  labs: {
    write: {
      code: prog`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        Path path = Path.of("list.txt");
        Files.writeString(path, "tea\nmilk\n");
        Files.writeString(path, "rice\n");
        System.out.print(Files.readString(path));
    }
}
`,
      out: 'rice\n',
    },
    lines: {
      code: prog`
import java.io.BufferedReader;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        Path path = Path.of("list.txt");
        Files.writeString(path, "tea\n\nmilk\n");

        int count = 0;
        try (BufferedReader in = Files.newBufferedReader(path)) {
            String line;
            while ((line = in.readLine()) != null) {
                count++;
                System.out.println(count + " " + line);
            }
        }
        System.out.println(count + " lines");
    }
}
`,
      out: '1 tea\n2 \n3 milk\n3 lines\n',
    },
    close: {
      code: prog`
import java.io.BufferedReader;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    static void readMarks(Path path) throws IOException {
        BufferedReader in = Files.newBufferedReader(path);
        try {
            String line;
            while ((line = in.readLine()) != null) {
                System.out.println(Integer.parseInt(line));
            }
        } finally {             // what try (…) does for you
            in.close();
            System.out.println("closed");
        }
    }

    public static void main(String[] args) throws IOException {
        Path path = Path.of("marks.txt");
        Files.writeString(path, "80\nx\n");
        try {
            readMarks(path);
        } catch (NumberFormatException e) {
            System.out.println("bad line");
        }
    }
}
`,
      out: '80\nclosed\nbad line\n',
    },
    missing: {
      code: prog`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;

public class Main {
    static final Path PATH = Path.of("visits.txt");

    static void visit() throws IOException {
        int n;
        try {
            n = Integer.parseInt(Files.readString(PATH));
        } catch (NoSuchFileException e) {
            n = 0;
        }
        n++;
        Files.writeString(PATH, String.valueOf(n));
        System.out.println("visit " + n);
    }

    public static void main(String[] args) throws IOException {
        Files.deleteIfExists(PATH);     // so that this is the first run
        visit();
        visit();
    }
}
`,
      out: 'visit 1\nvisit 2\n',
    },
  },
  breaks: {
    write: {
      code: prog`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

public class Main {
    public static void main(String[] args) throws IOException {
        Path path = Path.of("list.txt");
        Files.writeString(path, "tea\n");
        Files.writeString(path, "milk\n");
        System.out.print(Files.readString(path));
    }
}
`,
      kind: 'wrong',
      line: 10,
      shows: 'milk\n',
      why: 'The second `writeString` starts from empty again, and tea is gone. To add at the end, say so with `APPEND`.',
      fix: prog`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

public class Main {
    public static void main(String[] args) throws IOException {
        Path path = Path.of("list.txt");
        Files.writeString(path, "tea\n");
        Files.writeString(path, "milk\n", StandardOpenOption.APPEND);
        System.out.print(Files.readString(path));
    }
}
`,
      out: 'tea\nmilk\n',
    },
    lines: {
      code: prog`
import java.io.BufferedReader;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        Path path = Path.of("list.txt");
        Files.writeString(path, "tea\nmilk\ntea\n");
        int lines = 0, tea = 0;
        try (BufferedReader in = Files.newBufferedReader(path)) {
            while (in.readLine() != null) {
                String line = in.readLine();
                lines++;
                if ("tea".equals(line)) tea++;
            }
        }
        System.out.println(lines + " lines, " + tea + " tea");
    }
}
`,
      kind: 'wrong',
      line: [12, 13],
      shows: '2 lines, 0 tea\n',
      why: 'Every `readLine` takes a line out. The condition takes one and forgets it, so the body only sees every second line.',
      fix: prog`
import java.io.BufferedReader;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        Path path = Path.of("list.txt");
        Files.writeString(path, "tea\nmilk\ntea\n");
        int lines = 0, tea = 0;
        try (BufferedReader in = Files.newBufferedReader(path)) {
            String line;
            while ((line = in.readLine()) != null) {
                lines++;
                if (line.equals("tea")) tea++;
            }
        }
        System.out.println(lines + " lines, " + tea + " tea");
    }
}
`,
      out: '3 lines, 2 tea\n',
    },
    close: {
      code: prog`
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        Path path = Path.of("list.txt");
        BufferedWriter out = Files.newBufferedWriter(path);
        out.write("tea\n");
        out.write("milk\n");
        System.out.println(Files.readAllLines(path).size() + " lines");
    }
}
`,
      kind: 'wrong',
      line: [11, 9, 10],
      shows: '0 lines\n',
      why: 'out was never closed. Both words still wait in memory, and the file on the disk is empty.',
      fix: prog`
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        Path path = Path.of("list.txt");
        try (BufferedWriter out = Files.newBufferedWriter(path)) {
            out.write("tea\n");
            out.write("milk\n");
        }
        System.out.println(Files.readAllLines(path).size() + " lines");
    }
}
`,
      out: '2 lines\n',
    },
    missing: {
      code: prog`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        String best = Files.readString(Path.of("best.txt"));
        System.out.println("best: " + best);
    }
}
`,
      kind: 'runtime',
      line: 8,
      shows: 'Exception in thread "main" java.nio.file.NoSuchFileException: best.txt\n\tat java.base/java.nio.file.Files.readString(Files.java)\n\tat Main.main(Main.java:8)',
      match: 'NoSuchFileException: best.txt',
      why: 'The name of the exception says what is wrong, and behind it stands the file. On the first run that is normal, so plan for it.',
      fix: prog`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        String best;
        try {
            best = Files.readString(Path.of("best.txt"));
        } catch (NoSuchFileException e) {
            best = "0";
        }
        System.out.println("best: " + best);
    }
}
`,
      out: 'best: 0\n',
    },
  },
  arrange: {
    add: {
      before: prog`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import static java.nio.file.StandardOpenOption.APPEND;

public class Main {
    public static void main(String[] args) throws IOException {
        Files.writeString(Path.of("list.txt"), "old\n");
`,
      lines: [
        '        Path path = Path.of("list.txt");',
        '        Files.writeString(path, {{"tea\\n"|"tea\\n", APPEND}});',
        '        Files.writeString(path, {{"milk\\n", APPEND|"milk\\n"}});',
        '        System.out.print({{Files.readString(path)|path}});',
      ],
      after: prog`
    }
}
`,
      out: 'tea\nmilk\n',
    },
    safe: {
      before: prog`
import java.io.BufferedReader;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    static void close(BufferedReader in) throws IOException {
        in.close();
        System.out.println("closed");
    }

    static void show(Path path) throws IOException {`,
      lines: [
        '        BufferedReader in = Files.newBufferedReader(path);',
        '        try {',
        '            System.out.println({{Integer.parseInt(in.readLine())|in.readLine()}});',
        '        } catch ({{NumberFormatException|ArithmeticException}} e) {',
        '            System.out.println("no number");',
        '        } finally {',
        '            close(in);',
      ],
      after: prog`
        }
    }

    public static void main(String[] args) throws IOException {
        Path path = Path.of("mark.txt");
        for (String text : new String[] {"7", "x"}) {
            Files.writeString(path, text);
            show(path);
        }
    }
}
`,
      out: '7\nclosed\nno number\nclosed\n',
    },
  },
  makes: {
    save: {
      idiom: '`Files.write(path, words)` takes a list and writes one item on each line.',
      starter: prog`
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(System.in);
        int count = in.nextInt();
        Path path = Path.of("list.txt");

        try (BufferedWriter out = Files.newBufferedWriter(path)) {
            for (int i = 0; i < count; i++) {
                String word = in.next();
                // write the word, on a line of its own
            }
        }

        int number = 0;
        for (String line : Files.readAllLines(path)) {
            number++;
            System.out.println(number + " " + line);
        }
    }
}
`,
    },
    total: {
      idiom: '`line.isBlank()` also finds lines that hold only spaces.',
      starter: prog`
import java.io.BufferedReader;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        Path path = Path.of("prices.txt");
        Files.write(path, System.in.readAllBytes());

        int items = 0;
        int total = 0;
        try (BufferedReader in = Files.newBufferedReader(path)) {
            String line;
            while ((line = in.readLine()) != null) {
                // an empty line, or an item such as "tea 20"
                items += line.length();
            }
        }
        System.out.println(items + " " + total);
    }
}
`,
    },
    sum: {
      idiom: '`try (BufferedReader in = …)` does all of this in its first line.',
      starter: prog`
import java.io.BufferedReader;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    static void close(BufferedReader in) throws IOException {
        in.close();
        System.out.println("closed");
    }

    static int totalOf(BufferedReader in) throws IOException {
        int total = 0;
        String line;
        while ((line = in.readLine()) != null) total += Integer.parseInt(line);
        return total;
    }

    public static void main(String[] args) throws IOException {
        Path path = Path.of("marks.txt");
        Files.write(path, System.in.readAllBytes());

        BufferedReader in = Files.newBufferedReader(path);
        // what if totalOf fails?
        System.out.println(totalOf(in));
        close(in);
    }
}
`,
    },
    best: {
      idiom: '`Files.writeString` replaces the whole file in one call.',
      starter: prog`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(System.in);
        String old = in.next();             // "none", or what best.txt holds
        int score = in.nextInt();
        Path path = Path.of("best.txt");
        if (old.equals("none")) Files.deleteIfExists(path);
        else Files.writeString(path, old + "\n");

        // read best.txt if it exists, and save score if it is better


        System.out.print(Files.exists(path) ? Files.readString(path) : "no file\n");
    }
}
`,
    },
  },
}
export default pack
