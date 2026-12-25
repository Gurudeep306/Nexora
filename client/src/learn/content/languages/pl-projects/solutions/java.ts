import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  total: prog`
import java.util.*;

public class Main {
    static int total(List<Integer> amounts) {
        int sum = 0;
        for (int amount : amounts) sum += amount;
        return sum;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> amounts = new ArrayList<>();
        while (in.hasNext()) {
            String command = in.next();
            String name = in.next();
            int amount = in.nextInt();
            amounts.add(amount);
        }
        System.out.println("total " + total(amounts));
    }
}
`,
  refuse: prog`
import java.util.*;

public class Main {
    static int total(List<Integer> amounts) {
        int sum = 0;
        for (int amount : amounts) sum += amount;
        return sum;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> amounts = new ArrayList<>();
        while (in.hasNext()) {
            String command = in.next();
            String name = in.next();
            int amount = in.nextInt();
            if (amount < 1) {
                System.out.println("refused " + amount);
                continue;
            }
            amounts.add(amount);
        }
        System.out.println("total " + total(amounts));
    }
}
`,
  undo: prog`
import java.util.*;

public class Main {
    static int total(List<Integer> amounts) {
        int sum = 0;
        for (int amount : amounts) sum += amount;
        return sum;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> amounts = new ArrayList<>();
        while (in.hasNext()) {
            String command = in.next();
            if (command.equals("undo")) {
                if (!amounts.isEmpty()) amounts.remove(amounts.size() - 1);
                continue;
            }
            String name = in.next();
            int amount = in.nextInt();
            if (amount < 1) {
                System.out.println("refused " + amount);
                continue;
            }
            amounts.add(amount);
        }
        System.out.println("total " + total(amounts));
    }
}
`,
  groups: prog`
import java.util.*;

public class Main {
    static int total(List<Integer> amounts) {
        int sum = 0;
        for (int amount : amounts) sum += amount;
        return sum;
    }

    static Map<String, Integer> byCategory(List<String> names, List<Integer> amounts) {
        Map<String, Integer> sums = new LinkedHashMap<>();
        for (int i = 0; i < names.size(); i++) {
            sums.merge(names.get(i), amounts.get(i), Integer::sum);
        }
        return sums;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String> names = new ArrayList<>();
        List<Integer> amounts = new ArrayList<>();
        while (in.hasNext()) {
            String command = in.next();
            if (command.equals("undo")) {
                if (!names.isEmpty()) names.remove(names.size() - 1);
                if (!amounts.isEmpty()) amounts.remove(amounts.size() - 1);
                continue;
            }
            String name = in.next();
            int amount = in.nextInt();
            if (amount < 1) {
                System.out.println("refused " + amount);
                continue;
            }
            names.add(name);
            amounts.add(amount);
        }

        byCategory(names, amounts).forEach((category, sum) -> System.out.println(category + " " + sum));
        System.out.println("total " + total(amounts));
    }
}
`,
  order: prog`
import java.util.*;

public class Main {
    static int total(List<Integer> amounts) {
        int sum = 0;
        for (int amount : amounts) sum += amount;
        return sum;
    }

    static Map<String, Integer> byCategory(List<String> names, List<Integer> amounts) {
        Map<String, Integer> sums = new LinkedHashMap<>();
        for (int i = 0; i < names.size(); i++) {
            sums.merge(names.get(i), amounts.get(i), Integer::sum);
        }
        return sums;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String> names = new ArrayList<>();
        List<Integer> amounts = new ArrayList<>();
        while (in.hasNext()) {
            String command = in.next();
            if (command.equals("undo")) {
                if (!names.isEmpty()) names.remove(names.size() - 1);
                if (!amounts.isEmpty()) amounts.remove(amounts.size() - 1);
                continue;
            }
            String name = in.next();
            int amount = in.nextInt();
            if (amount < 1) {
                System.out.println("refused " + amount);
                continue;
            }
            names.add(name);
            amounts.add(amount);
        }

        List<Map.Entry<String, Integer>> ranked = new ArrayList<>(byCategory(names, amounts).entrySet());
        ranked.sort((a, b) -> b.getValue() - a.getValue());
        for (Map.Entry<String, Integer> entry : ranked) {
            System.out.println(entry.getKey() + " " + entry.getValue());
        }
        System.out.println("total " + total(amounts));
    }
}
`,
  limits: prog`
import java.util.*;

public class Main {
    static int total(List<Integer> amounts) {
        int sum = 0;
        for (int amount : amounts) sum += amount;
        return sum;
    }

    static Map<String, Integer> byCategory(List<String> names, List<Integer> amounts) {
        Map<String, Integer> sums = new LinkedHashMap<>();
        for (int i = 0; i < names.size(); i++) {
            sums.merge(names.get(i), amounts.get(i), Integer::sum);
        }
        return sums;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String> names = new ArrayList<>();
        List<Integer> amounts = new ArrayList<>();
        Map<String, Integer> limits = new HashMap<>();
        while (in.hasNext()) {
            String command = in.next();
            if (command.equals("undo")) {
                if (!names.isEmpty()) names.remove(names.size() - 1);
                if (!amounts.isEmpty()) amounts.remove(amounts.size() - 1);
                continue;
            }
            String name = in.next();
            int amount = in.nextInt();
            if (command.equals("limit")) {
                limits.put(name, amount);
                continue;
            }
            if (amount < 1) {
                System.out.println("refused " + amount);
                continue;
            }
            names.add(name);
            amounts.add(amount);
        }

        List<Map.Entry<String, Integer>> ranked = new ArrayList<>(byCategory(names, amounts).entrySet());
        ranked.sort((a, b) -> b.getValue() - a.getValue());
        for (Map.Entry<String, Integer> entry : ranked) {
            int over = entry.getValue() - limits.getOrDefault(entry.getKey(), entry.getValue());
            String line = entry.getKey() + " " + entry.getValue();
            if (over > 0) line += " over by " + over;
            System.out.println(line);
        }
        System.out.println("total " + total(amounts));
    }
}
`,
  count: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int lines = 0;
        int words = 0;
        while (in.hasNextLine()) {
            String line = in.nextLine();
            lines++;
            words += new StringTokenizer(line).countTokens();
        }

        System.out.println("lines " + lines);
        System.out.println("words " + words);
    }
}
`,
  clean: prog`
import java.util.*;

public class Main {
    static String clean(String word) {
        return word.toLowerCase().replaceAll("[^a-z]", "");
    }

    static List<String> wordsOf(String line) {
        List<String> words = new ArrayList<>();
        for (String word : line.split("\\s+")) {
            if (!clean(word).isEmpty()) words.add(clean(word));
        }
        return words;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int lines = 0;
        int words = 0;
        Map<String, Integer> counts = new TreeMap<>();
        while (in.hasNextLine()) {
            String line = in.nextLine();
            lines++;
            for (String word : wordsOf(line)) {
                words++;
                counts.merge(word, 1, Integer::sum);
            }
        }

        System.out.println("lines " + lines);
        System.out.println("words " + words);
        System.out.println("different " + counts.size());
    }
}
`,
  top: prog`
import java.util.*;

public class Main {
    static final int TOP = 3;

    static String clean(String word) {
        return word.toLowerCase().replaceAll("[^a-z]", "");
    }

    static List<String> wordsOf(String line) {
        List<String> words = new ArrayList<>();
        for (String word : line.split("\\s+")) {
            if (!clean(word).isEmpty()) words.add(clean(word));
        }
        return words;
    }

    static List<String> mostUsed(Map<String, Integer> counts) {
        // The map is in alphabetical order, and sort keeps it where counts are equal.
        List<String> names = new ArrayList<>(counts.keySet());
        names.sort((a, b) -> counts.get(b) - counts.get(a));
        return names.subList(0, Math.min(TOP, names.size()));
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int lines = 0;
        int words = 0;
        Map<String, Integer> counts = new TreeMap<>();
        while (in.hasNextLine()) {
            String line = in.nextLine();
            lines++;
            for (String word : wordsOf(line)) {
                words++;
                counts.merge(word, 1, Integer::sum);
            }
        }

        System.out.println("lines " + lines);
        System.out.println("words " + words);
        System.out.println("different " + counts.size());
        for (String word : mostUsed(counts)) {
            System.out.println(word + " " + counts.get(word));
        }
    }
}
`,
  ignore: prog`
import java.util.*;

public class Main {
    static final int TOP = 3;

    static String clean(String word) {
        return word.toLowerCase().replaceAll("[^a-z]", "");
    }

    static List<String> wordsOf(String line) {
        List<String> words = new ArrayList<>();
        for (String word : line.split("\\s+")) {
            if (!clean(word).isEmpty()) words.add(clean(word));
        }
        return words;
    }

    static List<String> mostUsed(Map<String, Integer> counts, List<String> ignored) {
        // The map is in alphabetical order, and sort keeps it where counts are equal.
        List<String> names = new ArrayList<>(counts.keySet());
        names.removeAll(ignored);
        names.sort((a, b) -> counts.get(b) - counts.get(a));
        return names.subList(0, Math.min(TOP, names.size()));
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String> ignored = wordsOf(in.nextLine());
        int lines = 0;
        int words = 0;
        Map<String, Integer> counts = new TreeMap<>();
        while (in.hasNextLine()) {
            String line = in.nextLine();
            lines++;
            for (String word : wordsOf(line)) {
                words++;
                counts.merge(word, 1, Integer::sum);
            }
        }

        System.out.println("lines " + lines);
        System.out.println("words " + words);
        System.out.println("different " + counts.size());
        for (String word : mostUsed(counts, ignored)) {
            System.out.println(word + " " + counts.get(word));
        }
    }
}
`,
  where: prog`
import java.util.*;

public class Main {
    static final int TOP = 3;

    static String clean(String word) {
        return word.toLowerCase().replaceAll("[^a-z]", "");
    }

    static List<String> wordsOf(String line) {
        List<String> words = new ArrayList<>();
        for (String word : line.split("\\s+")) {
            if (!clean(word).isEmpty()) words.add(clean(word));
        }
        return words;
    }

    static List<String> mostUsed(Map<String, Integer> counts, List<String> ignored) {
        // The map is in alphabetical order, and sort keeps it where counts are equal.
        List<String> names = new ArrayList<>(counts.keySet());
        names.removeAll(ignored);
        names.sort((a, b) -> counts.get(b) - counts.get(a));
        return names.subList(0, Math.min(TOP, names.size()));
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String> ignored = wordsOf(in.nextLine());
        int lines = 0;
        int words = 0;
        Map<String, Integer> counts = new TreeMap<>();
        Map<String, Set<Integer>> foundOn = new HashMap<>();
        while (in.hasNextLine()) {
            String line = in.nextLine();
            lines++;
            for (String word : wordsOf(line)) {
                words++;
                counts.merge(word, 1, Integer::sum);
                foundOn.computeIfAbsent(word, w -> new LinkedHashSet<>()).add(lines);
            }
        }

        System.out.println("lines " + lines);
        System.out.println("words " + words);
        System.out.println("different " + counts.size());
        for (String word : mostUsed(counts, ignored)) {
            StringBuilder line = new StringBuilder(word + " " + counts.get(word) + ":");
            for (int number : foundOn.get(word)) line.append(" ").append(number);
            System.out.println(line);
        }
    }
}
`,
  lengths: prog`
import java.util.*;

public class Main {
    static final int TOP = 3;

    static String clean(String word) {
        return word.toLowerCase().replaceAll("[^a-z]", "");
    }

    static List<String> wordsOf(String line) {
        List<String> words = new ArrayList<>();
        for (String word : line.split("\\s+")) {
            if (!clean(word).isEmpty()) words.add(clean(word));
        }
        return words;
    }

    static List<String> mostUsed(Map<String, Integer> counts, List<String> ignored) {
        // The map is in alphabetical order, and sort keeps it where counts are equal.
        List<String> names = new ArrayList<>(counts.keySet());
        names.removeAll(ignored);
        names.sort((a, b) -> counts.get(b) - counts.get(a));
        return names.subList(0, Math.min(TOP, names.size()));
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String> ignored = wordsOf(in.nextLine());
        int lines = 0;
        int words = 0;
        Map<String, Integer> counts = new TreeMap<>();
        Map<String, Set<Integer>> foundOn = new HashMap<>();
        Map<Integer, Integer> lengths = new TreeMap<>();
        while (in.hasNextLine()) {
            String line = in.nextLine();
            lines++;
            for (String word : wordsOf(line)) {
                words++;
                counts.merge(word, 1, Integer::sum);
                foundOn.computeIfAbsent(word, w -> new LinkedHashSet<>()).add(lines);
                lengths.merge(word.length(), 1, Integer::sum);
            }
        }

        System.out.println("lines " + lines);
        System.out.println("words " + words);
        System.out.println("different " + counts.size());
        for (String word : mostUsed(counts, ignored)) {
            StringBuilder line = new StringBuilder(word + " " + counts.get(word) + ":");
            for (int number : foundOn.get(word)) line.append(" ").append(number);
            System.out.println(line);
        }
        lengths.forEach((length, count) -> System.out.println(length + " " + "#".repeat(count)));
    }
}
`,
  place: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        char[][] grid = new char[rows][];
        int r = 0;
        int c = 0;
        for (int i = 0; i < rows; i++) {
            String row = in.next();
            grid[i] = row.toCharArray();
            if (row.contains("@")) {
                r = i;
                c = row.indexOf('@');
            }
        }
        System.out.println("at " + (r + 1) + " " + (c + 1));
    }
}
`,
  walk: prog`
import java.util.*;

public class Main {
    static final Map<Character, int[]> STEPS =
            Map.of('n', new int[] {-1, 0}, 'e', new int[] {0, 1}, 's', new int[] {1, 0}, 'w', new int[] {0, -1});

    static boolean canEnter(char[][] grid, int r, int c) {
        if (r < 0 || r == grid.length || c < 0 || c == grid[0].length) return false;
        return grid[r][c] != '#';
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        char[][] grid = new char[rows][];
        int r = 0;
        int c = 0;
        for (int i = 0; i < rows; i++) {
            String row = in.next();
            grid[i] = row.toCharArray();
            if (row.contains("@")) {
                r = i;
                c = row.indexOf('@');
            }
        }
        String moves = in.next();
        for (char move : moves.toCharArray()) {
            int down = STEPS.get(move)[0];
            int right = STEPS.get(move)[1];
            if (!canEnter(grid, r + down, c + right)) continue;
            r += down;
            c += right;
        }
        System.out.println("at " + (r + 1) + " " + (c + 1));
    }
}
`,
  coins: prog`
import java.util.*;

public class Main {
    static final Map<Character, int[]> STEPS =
            Map.of('n', new int[] {-1, 0}, 'e', new int[] {0, 1}, 's', new int[] {1, 0}, 'w', new int[] {0, -1});

    static boolean canEnter(char[][] grid, int r, int c) {
        if (r < 0 || r == grid.length || c < 0 || c == grid[0].length) return false;
        return grid[r][c] != '#';
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        char[][] grid = new char[rows][];
        int r = 0;
        int c = 0;
        for (int i = 0; i < rows; i++) {
            String row = in.next();
            grid[i] = row.toCharArray();
            if (row.contains("@")) {
                r = i;
                c = row.indexOf('@');
            }
        }
        String moves = in.next();
        int coins = 0;
        for (char move : moves.toCharArray()) {
            int down = STEPS.get(move)[0];
            int right = STEPS.get(move)[1];
            if (!canEnter(grid, r + down, c + right)) continue;
            r += down;
            c += right;
            if (grid[r][c] == 'o') coins++;
            grid[r][c] = '.';
        }
        System.out.println("at " + (r + 1) + " " + (c + 1));
        System.out.println("coins " + coins);
    }
}
`,
  door: prog`
import java.util.*;

public class Main {
    static final Map<Character, int[]> STEPS =
            Map.of('n', new int[] {-1, 0}, 'e', new int[] {0, 1}, 's', new int[] {1, 0}, 'w', new int[] {0, -1});

    static boolean canEnter(char[][] grid, int r, int c, boolean hasKey) {
        if (r < 0 || r == grid.length || c < 0 || c == grid[0].length) return false;
        if (grid[r][c] == 'D') return hasKey;
        return grid[r][c] != '#';
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        char[][] grid = new char[rows][];
        int r = 0;
        int c = 0;
        for (int i = 0; i < rows; i++) {
            String row = in.next();
            grid[i] = row.toCharArray();
            if (row.contains("@")) {
                r = i;
                c = row.indexOf('@');
            }
        }
        String moves = in.next();
        int coins = 0;
        boolean hasKey = false;
        for (char move : moves.toCharArray()) {
            int down = STEPS.get(move)[0];
            int right = STEPS.get(move)[1];
            if (!canEnter(grid, r + down, c + right, hasKey)) continue;
            r += down;
            c += right;
            if (grid[r][c] == 'o') coins++;
            if (grid[r][c] == 'k') hasKey = true;
            grid[r][c] = '.';
        }
        System.out.println("at " + (r + 1) + " " + (c + 1));
        System.out.println("coins " + coins);
    }
}
`,
  lamp: prog`
import java.util.*;

public class Main {
    static final Map<Character, int[]> STEPS =
            Map.of('n', new int[] {-1, 0}, 'e', new int[] {0, 1}, 's', new int[] {1, 0}, 'w', new int[] {0, -1});

    static boolean canEnter(char[][] grid, int r, int c, boolean hasKey) {
        if (r < 0 || r == grid.length || c < 0 || c == grid[0].length) return false;
        if (grid[r][c] == 'D') return hasKey;
        return grid[r][c] != '#';
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        char[][] grid = new char[rows][];
        int r = 0;
        int c = 0;
        for (int i = 0; i < rows; i++) {
            String row = in.next();
            grid[i] = row.toCharArray();
            if (row.contains("@")) {
                r = i;
                c = row.indexOf('@');
            }
        }
        String moves = in.next();
        int oil = in.nextInt();
        int coins = 0;
        boolean hasKey = false;
        int steps = 0;
        String end = "inside";
        for (char move : moves.toCharArray()) {
            int down = STEPS.get(move)[0];
            int right = STEPS.get(move)[1];
            if (!canEnter(grid, r + down, c + right, hasKey)) continue;
            r += down;
            c += right;
            steps++;
            if (grid[r][c] == 'o') coins++;
            if (grid[r][c] == 'k') hasKey = true;
            if (grid[r][c] == 'X') {
                end = "out";
                break;
            }
            grid[r][c] = '.';
            if (steps == oil) {
                end = "dark";
                break;
            }
        }
        System.out.println("at " + (r + 1) + " " + (c + 1));
        System.out.println("coins " + coins);
        System.out.println(end + ", steps " + steps);
    }
}
`,
  draw: prog`
import java.util.*;

public class Main {
    static final Map<Character, int[]> STEPS =
            Map.of('n', new int[] {-1, 0}, 'e', new int[] {0, 1}, 's', new int[] {1, 0}, 'w', new int[] {0, -1});

    static boolean canEnter(char[][] grid, int r, int c, boolean hasKey) {
        if (r < 0 || r == grid.length || c < 0 || c == grid[0].length) return false;
        if (grid[r][c] == 'D') return hasKey;
        return grid[r][c] != '#';
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        char[][] grid = new char[rows][];
        int r = 0;
        int c = 0;
        for (int i = 0; i < rows; i++) {
            String row = in.next();
            grid[i] = row.toCharArray();
            if (row.contains("@")) {
                r = i;
                c = row.indexOf('@');
            }
        }
        String moves = in.next();
        int oil = in.nextInt();
        grid[r][c] = '.';
        int coins = 0;
        boolean hasKey = false;
        int steps = 0;
        String end = "inside";
        for (char move : moves.toCharArray()) {
            int down = STEPS.get(move)[0];
            int right = STEPS.get(move)[1];
            if (!canEnter(grid, r + down, c + right, hasKey)) continue;
            r += down;
            c += right;
            steps++;
            if (grid[r][c] == 'o') coins++;
            if (grid[r][c] == 'k') hasKey = true;
            if (grid[r][c] == 'X') {
                end = "out";
                break;
            }
            grid[r][c] = '.';
            if (steps == oil) {
                end = "dark";
                break;
            }
        }
        System.out.println("at " + (r + 1) + " " + (c + 1));
        System.out.println("coins " + coins);
        System.out.println(end + ", steps " + steps);
        grid[r][c] = '@';
        for (char[] row : grid) System.out.println(row);
    }
}
`,
}
export default solutions
