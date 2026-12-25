import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'java',
  starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String month = in.next();
        int count = in.nextInt();
        int good = 0;
        for (int i = 1; i <= count; i++) {
            String name = in.next();
            String text = in.next();
        }
        System.out.println("Good lines: " + good);
    }
}
`,
  idioms: {
    read: 'Name the error: `catch (NumberFormatException e)`. A plain `Exception` would hide your own mistakes too.',
    check: '`throw new IllegalArgumentException("…")` fails with a reason. `e.getMessage()` has it.',
    save: '`try (…)` closes the file by itself, also after an error.',
    find: 'Just try to read it. `NoSuchFileException` says that it is not there.',
    second: 'Sorting would do it too. Finding a mistake is another skill.',
    warmest: '`Integer.MIN_VALUE` is below every reading, so it is a safe start.',
  },
  tasks: {
    second: { starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int best = 0;
        int second = 0;
        while (in.hasNextInt()) {
            int mark = in.nextInt();
            if (mark > best) {
                best = mark;
            } else if (mark > second) {
                second = mark;
            }
        }
        System.out.println(second);
    }
}
` },
    warmest: { starter: prog`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        Path path = Path.of("room.txt");
        Files.write(path, System.in.readAllBytes());

        for (String line : Files.readAllLines(path)) {
            System.out.println(line);
        }
    }
}
` },
  },
  questions: {
    way: { top: 'static void work(int n) {\n    System.out.print("1 ");\n    if (n < 0) throw new IllegalArgumentException();\n    System.out.print("2 ");\n}', code: 'try {\n    work({=n});\n} catch (IllegalArgumentException e) {\n    System.out.print("3 ");\n}\nSystem.out.println("4");' },
    modes: { code: 'Path path = Path.of("list.txt");\nFiles.writeString(path, "{=a}\\n");\nFiles.writeString(path, "{=b}\\n");\nFiles.writeString(path, "{=c}\\n", StandardOpenOption.APPEND);\nSystem.out.println(Files.readString(path));' },
    trace: { code: 'int[] xs = {{=a}, {=b}, {=c}, {=d}};\nint best = xs[0];\nfor (int x : xs) {\n    if (x > best) best = x;\n    System.out.print(best + " ");\n}' },
    menu: { top: 'static final Map<String, Integer> MENU = Map.of("tea", 20, "milk", 30);\n\nstatic int total(String... items) {\n    int result = 0;\n    for (String item : items) {\n        if (!MENU.containsKey(item)) throw new IllegalArgumentException();\n        result += MENU.get(item);\n    }\n    return result;\n}', code: 'try {\n    System.out.println(total("tea", "{=x}", "milk"));\n} catch (IllegalArgumentException e) {\n    System.out.println("no bill");\n}' },
    warmer: { code: 'int[] xs = {{=a}, {=b}, {=c}, {=d}};\nint warmer = 0;\nfor (int i = 1; i < xs.length; i++) {\n    if (xs[i] > xs[0]) warmer++;\n}\nSystem.out.println(warmer);', line: 4, fix: '    if (xs[i] > xs[i - 1]) warmer++;', why: 'Every day is compared with the first one. The day before it is at place `i - 1`.' },
    blank: { code: 'Path path = Path.of("list.txt");\nFiles.writeString(path, "{=text}");\n\nint number = 0;\nfor (String line : Files.readAllLines(path)) {\n    number++;\n    if (line.isEmpty()) continue;\n    System.out.print(number + " ");\n}' },
    refuse: { top: 'static int balance = {=b};\n\nstatic void take(int n) {\n    if (n > balance) throw new IllegalArgumentException("refused");\n    balance -= n;\n}', code: 'try {\n    take(-5);\n} catch (IllegalArgumentException e) {\n    System.out.print(e.getMessage() + " ");\n}\nSystem.out.println(balance);', line: 4, fix: '    if (n <= 0 || n > balance) throw new IllegalArgumentException("refused");', why: '−5 is not more than the balance, so it gets through. Taking −5 away even adds 5.' },
    missing: { code: 'Files.writeString(Path.of("best.txt"), "70");\n\nint best;\ntry {\n    best = Integer.parseInt(Files.readString(Path.of("{=f}")));\n} catch (NoSuchFileException e) {\n    best = 5;\n}\nSystem.out.println(best);' },
    hidden: { top: 'static int toNumber(String word) {\n    try {\n        return Integer.parseInt(word);\n    } catch (NumberFormatException e) {\n        return 0;\n    }\n}', code: 'String[] words = {"{=a}", "x", "{=b}"};\nint total = 0;\nfor (String word : words) total += toNumber(word);\nSystem.out.println(total / words.length);' },
  },
}
export default pack
