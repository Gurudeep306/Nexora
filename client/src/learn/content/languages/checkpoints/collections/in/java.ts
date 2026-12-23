import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'java',
  starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        for (int i = 0; i < n; i++) {
            String item = in.next();
            int pieces = in.nextInt();
            int price = in.nextInt();
            System.out.println(item + " " + pieces + " " + price);
        }
    }
}
`,
  idioms: {
    sum: 'Work out `money` once per sale. The next steps need it too.',
    biggest: 'Keep the money and the name side by side, and change both in one `if`.',
    items: 'A `LinkedHashMap` remembers the order in which things were added.',
    top: '`sort` on a list leaves equal ones in their order.',
    seats: '`row.contains(".".repeat(k))` asks the whole question at once.',
    both: 'A `TreeSet` keeps every thing once, and in order.',
  },
  tasks: {
    seats: { starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        int k = in.nextInt();
        String[] hall = new String[rows];
        for (int r = 0; r < rows; r++) hall[r] = in.next();

        System.out.println(hall[0] + " " + k);
    }
}
` },
    both: { starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String[] first = in.nextLine().split(" ");
        String[] second = in.nextLine().split(" ");

        System.out.println(first.length + " " + second.length);
    }
}
` },
  },
  questions: {
    places: { code: 'int[] xs = {{=a}, {=b}, {=c}, {=d}};\nxs[1] = xs[2];\nSystem.out.println(xs[1] + xs[3]);' },
    fields: { code: 'String line = "{=s}";\nString[] pieces = line.split(",");\nSystem.out.println(pieces.length);' },
    all: { code: 'int[] xs = {{=a}, {=b}, {=c}};\nint total = 0;\nfor (int i = 1; i < xs.length; i++) {\n    total += xs[i];\n}\nSystem.out.println(total);', line: 3, fix: 'for (int i = 0; i < xs.length; i++) {', why: 'The first number is at place 0. Starting at 1 leaves it out.' },
    column: { code: 'int[][] grid = {{1, 2, 3}, {4, 5, 6}};\nint total = 0;\nfor (int[] row : grid) {\n    total += row[{=c}];\n}\nSystem.out.println(total);' },
    letters: { code: 'Map<Character, Integer> count = new HashMap<>();\nfor (char ch : "{=w}".toCharArray()) {\n    count.merge(ch, 1, Integer::sum);\n}\nSystem.out.println(count.get(\'{=x}\') + " " + count.size());' },
    cheaper: { code: 'int total = 0;\nfor (int p : List.of({=a}, {=b}, {=c})) {\n    if (p < 100) continue;\n    total += p - 10;\n}\nSystem.out.println(total);' },
    tea: { code: 'String[] items = {"tea", "pen", "tea"};\nint[] pieces = {{=a}, {=b}, {=c}};\nMap<String, Integer> sold = new HashMap<>(Map.of("tea", 0, "pen", 0));\nfor (int i = 0; i < 3; i++) {\n    sold.put(items[i], pieces[i]);\n}\nSystem.out.println(sold.get("tea"));', line: 5, fix: '    sold.put(items[i], sold.get(items[i]) + pieces[i]);', why: 'The second tea replaces the first one. The new pieces have to be added to the old.' },
    around: { code: 'String word = "{=w}";\nString out = "";\nfor (char ch : word.toCharArray()) {\n    out = ch + out;\n}\nSystem.out.println(out);' },
    marks: { code: 'List<Integer> marks = new ArrayList<>(List.of({=a}, {=b}, {=c}));\nmarks.sort(Comparator.naturalOrder());\nfor (int m : marks) System.out.print(m + " ");', line: 2, fix: 'marks.sort(Comparator.reverseOrder());', why: 'The natural order goes from small to large. The best mark should come first.' },
    different: { code: 'Set<Integer> seen = new HashSet<>();\nfor (int x : new int[] {{=a}, {=b}, {=c}, {=d}, {=e}}) {\n    seen.add(x);\n}\nSystem.out.println(seen.size());' },
  },
}
export default pack
