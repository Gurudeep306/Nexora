import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/java'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  thrice: {
    dropped: prog`
import java.util.Scanner;

public class Main {
    static int grow(int n) {
        return n + 10;
    }

    public static void main(String[] args) {
        int x = new Scanner(System.in).nextInt();
        grow(x);
        grow(x);
        grow(x);
        System.out.println(x);
    }
}
`,
    once: prog`
import java.util.Scanner;

public class Main {
    static int grow(int n) {
        return n + 10;
    }

    public static void main(String[] args) {
        int x = new Scanner(System.in).nextInt();
        x = grow(x);
        grow(x);
        grow(x);
        System.out.println(x);
    }
}
`,
    twice: swap(solutions.thrice, ['        x = grow(x);\n        x = grow(x);\n        x = grow(x);', '        x = grow(x);\n        x = grow(x);']),
  },
  swap: {
    'second-twice': prog`
import java.util.Scanner;

public class Main {
    static void swap(int[] xs) {
        xs[0] = xs[1];
        xs[1] = xs[0];
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int[] pair = {in.nextInt(), in.nextInt()};
        swap(pair);
        System.out.println(pair[0] + " " + pair[1]);
    }
}
`,
    'first-twice': prog`
import java.util.Scanner;

public class Main {
    static void swap(int[] xs) {
        xs[1] = xs[0];
        xs[0] = xs[1];
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int[] pair = {in.nextInt(), in.nextInt()};
        swap(pair);
        System.out.println(pair[0] + " " + pair[1]);
    }
}
`,
    unchanged: swap(solutions.swap, ['        swap(pair);\n', '        swap(pair.clone());\n']),
  },
  raise: {
    copies: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static void raiseAll(int[] xs, int k) {
        for (int x : xs) x += k;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int k = in.nextInt();
        in.nextLine();
        String[] words = in.nextLine().split(" ");
        int[] xs = new int[words.length];
        for (int i = 0; i < xs.length; i++) xs[i] = Integer.parseInt(words[i]);
        raiseAll(xs, k);
        List<String> out = new ArrayList<>();
        for (int x : xs) out.add("" + x);
        System.out.println(String.join(" ", out));
    }
}
`,
    sets: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static void raiseAll(int[] xs, int k) {
        for (int i = 0; i < xs.length; i++) xs[i] = k;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int k = in.nextInt();
        in.nextLine();
        String[] words = in.nextLine().split(" ");
        int[] xs = new int[words.length];
        for (int i = 0; i < xs.length; i++) xs[i] = Integer.parseInt(words[i]);
        raiseAll(xs, k);
        List<String> out = new ArrayList<>();
        for (int x : xs) out.add("" + x);
        System.out.println(String.join(" ", out));
    }
}
`,
    'not-last': swap(solutions.raise, ['i < xs.length; i++) xs[i] += k', 'i < xs.length - 1; i++) xs[i] += k']),
  },
  middle: {
    sorted: prog`
import java.util.Arrays;
import java.util.Scanner;

public class Main {
    static int middle(int[] xs) {
        Arrays.sort(xs);
        return xs[xs.length / 2];
    }

    public static void main(String[] args) {
        String[] words = new Scanner(System.in).nextLine().split(" ");
        int[] xs = new int[words.length];
        for (int i = 0; i < xs.length; i++) xs[i] = Integer.parseInt(words[i]);
        System.out.println(middle(xs));
        String line = "";
        for (int x : xs) line += x + " ";
        System.out.println(line.trim());
    }
}
`,
    unsorted: prog`
import java.util.Arrays;
import java.util.Scanner;

public class Main {
    static int middle(int[] xs) {
        int[] own = xs.clone();
        return own[own.length / 2];
    }

    public static void main(String[] args) {
        String[] words = new Scanner(System.in).nextLine().split(" ");
        int[] xs = new int[words.length];
        for (int i = 0; i < xs.length; i++) xs[i] = Integer.parseInt(words[i]);
        System.out.println(middle(xs));
        String line = "";
        for (int x : xs) line += x + " ";
        System.out.println(line.trim());
    }
}
`,
  },
  cheer: {
    same: prog`
import java.util.Scanner;

public class Main {
    static String shout(String s) {
        return s + "!";
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String word = in.next();
        int n = in.nextInt();
        for (int i = 0; i < n; i++) shout(word);
        System.out.println(word);
    }
}
`,
    one: prog`
import java.util.Scanner;

public class Main {
    static String shout(String s) {
        return s + "!";
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String word = in.next();
        int n = in.nextInt();
        word = shout(word);
        System.out.println(word);
    }
}
`,
    'one-more': swap(solutions.cheer, ['i < n', 'i <= n']),
  },
}
export default slips
