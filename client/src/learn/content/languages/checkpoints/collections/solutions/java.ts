import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/    }\n}\n$/, () => lines + '    }\n}\n')
const sum = prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        int total = 0;
        for (int i = 0; i < n; i++) {
            String item = in.next();
            int pieces = in.nextInt();
            int price = in.nextInt();
            int money = pieces * price;
            total += money;
        }
        System.out.println(n + " sales, " + total + " rupees");
    }
}
`
const biggest = more(
  swap(sum, ['        int total = 0;\n', '        int total = 0;\n        int best = 0;\n        String bestItem = "";\n'], ['            total += money;\n', `            total += money;
            if (money > best) {
                best = money;
                bestItem = item;
            }
`]),
  `        System.out.println("Biggest: " + bestItem + ", " + best);
`,
)
const items = more(
  swap(
    biggest,
    ['import java.util.Scanner;\n', 'import java.util.LinkedHashMap;\nimport java.util.Map;\nimport java.util.Scanner;\n'],
    ['bestItem = "";\n', 'bestItem = "";\n        Map<String, Integer> sold = new LinkedHashMap<>();\n'],
    ['            total += money;\n', '            total += money;\n            sold.put(item, sold.getOrDefault(item, 0) + money);\n'],
  ),
  `        for (String name : sold.keySet()) {
            System.out.println(name + " " + sold.get(name));
        }
`,
)
const top = more(
  swap(items, ['import java.util.LinkedHashMap;\n', 'import java.util.ArrayList;\nimport java.util.LinkedHashMap;\nimport java.util.List;\n']),
  `
        List<String> names = new ArrayList<>(sold.keySet());
        names.sort((a, b) -> sold.get(b) - sold.get(a));
        for (int i = 0; i < names.size() && i < 3; i++) {
            System.out.println((i + 1) + ". " + names.get(i) + " " + sold.get(names.get(i)));
        }
`,
)

const solutions: PackSolutions = {
  sum,
  biggest,
  items,
  top,
  seats: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        int k = in.nextInt();

        for (int r = 1; r <= rows; r++) {
            String row = in.next();
            if (row.contains(".".repeat(k))) {
                System.out.println(r);
                return;
            }
        }
        System.out.println("none");
    }
}
`,
  both: prog`
import java.util.List;
import java.util.Scanner;
import java.util.TreeSet;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String> first = List.of(in.nextLine().split(" "));
        List<String> second = List.of(in.nextLine().split(" "));

        for (String thing : new TreeSet<>(first)) {
            if (second.contains(thing)) System.out.println(thing);
        }
    }
}
`,
}
export default solutions
