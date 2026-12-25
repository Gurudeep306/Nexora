import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const MAIN = '    public static void main(String[] args) {\n'
const MAIN_IO = '    public static void main(String[] args) throws IOException {\n'
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/ {4}}\n}\n$/, () => lines + '    }\n}\n')
const read = prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String month = in.next();
        int count = in.nextInt();
        List<String> good = new ArrayList<>();
        for (int i = 1; i <= count; i++) {
            String name = in.next();
            String text = in.next();
            try {
                int amount = Integer.parseInt(text);
                good.add(name + " " + amount);
            } catch (NumberFormatException e) {
                System.out.println("Line " + i + ": not a number");
            }
        }
        System.out.println("Good lines: " + good.size());
    }
}
`
const check = swap(
  read,
  [MAIN, `    static int toAmount(String text) {
        int amount;
        try {
            amount = Integer.parseInt(text);
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("not a number");
        }
        if (amount <= 0) throw new IllegalArgumentException("not above 0");
        return amount;
    }

${MAIN}`],
  ['int amount = Integer.parseInt(text);\n                good', 'int amount = toAmount(text);\n                good'],
  ['catch (NumberFormatException e) {\n                System.out.println("Line " + i + ": not a number");', 'catch (IllegalArgumentException e) {\n                System.out.println("Line " + i + ": " + e.getMessage());'],
)
const save = more(
  swap(
    check,
    ['import java.util.ArrayList;\n', 'import java.io.BufferedWriter;\nimport java.io.IOException;\nimport java.nio.file.Files;\nimport java.nio.file.Path;\nimport java.util.ArrayList;\n'],
    [MAIN, MAIN_IO],
  ),
  `
        Path path = Path.of(month + ".txt");
        try (BufferedWriter out = Files.newBufferedWriter(path)) {
            for (String line : good) out.write(line + "\\n");
        }

        int lines = 0;
        int total = 0;
        for (String line : Files.readAllLines(path)) {
            lines++;
            total += Integer.parseInt(line.split(" ")[1]);
        }
        System.out.println(month + ".txt: lines " + lines + ", sum " + total);
`,
)
const find = more(
  swap(
    save,
    ['import java.nio.file.Files;\n', 'import java.nio.file.Files;\nimport java.nio.file.NoSuchFileException;\n'],
    [MAIN_IO, `    static String most(String month) throws IOException {
        String bestName = "nobody";
        int best = 0;
        for (String line : Files.readAllLines(Path.of(month + ".txt"))) {
            String[] parts = line.split(" ");
            int amount = Integer.parseInt(parts[1]);
            if (amount > best) {
                bestName = parts[0];
                best = amount;
            }
        }
        return "most from " + bestName + ", " + best;
    }

${MAIN_IO}`],
  ),
  `
        String wanted = in.next();
        try {
            System.out.println(wanted + ": " + most(wanted));
        } catch (NoSuchFileException e) {
            System.out.println(wanted + ": no file");
        }
`,
)

const solutions: PackSolutions = {
  read,
  check,
  save,
  find,
  second: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int best = 0;
        int second = 0;
        while (in.hasNextInt()) {
            int mark = in.nextInt();
            if (mark > best) {
                second = best;
                best = mark;
            } else if (mark < best && mark > second) {
                second = mark;
            }
        }
        System.out.println(second);
    }
}
`,
  warmest: prog`
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        Path path = Path.of("room.txt");
        Files.write(path, System.in.readAllBytes());

        int warmest = Integer.MIN_VALUE;
        int readings = 0;
        int errors = 0;
        for (String line : Files.readAllLines(path)) {
            if (line.isEmpty()) continue;
            try {
                warmest = Math.max(warmest, Integer.parseInt(line));
                readings++;
            } catch (NumberFormatException e) {
                errors++;
            }
        }
        if (readings > 0) System.out.println(warmest + " " + errors);
        else System.out.println("no readings");
    }
}
`,
}
export default solutions
