import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/java'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  times: {
    once: prog`
import java.util.Scanner;
import java.util.function.IntUnaryOperator;

public class Main {
    static int addThree(int n) { return n + 3; }

    static int applyTimes(IntUnaryOperator f, int n, int x) {
        if (n > 0) x = f.applyAsInt(x);
        return x;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(applyTimes(Main::addThree, in.nextInt(), in.nextInt()));
    }
}
`,
    'one-more': prog`
import java.util.Scanner;
import java.util.function.IntUnaryOperator;

public class Main {
    static int addThree(int n) { return n + 3; }

    static int applyTimes(IntUnaryOperator f, int n, int x) {
        for (int i = 0; i <= n; i++) x = f.applyAsInt(x);
        return x;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(applyTimes(Main::addThree, in.nextInt(), in.nextInt()));
    }
}
`,
    lost: swap(solutions.times, ['x = f.applyAsInt(x)', 'f.applyAsInt(x)']),
  },
  big: {
    zero: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(in.tokens()
            .map(word -> Integer.parseInt(word))
            .filter(k -> k > 0)
            .count());
    }
}
`,
    'ten-too': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(in.tokens()
            .map(word -> Integer.parseInt(word))
            .filter(k -> k >= 10)
            .count());
    }
}
`,
    small: swap(solutions.big, ['k > 10', 'k < 10']),
  },
  running: {
    echo: prog`
import java.util.Scanner;
import java.util.function.IntUnaryOperator;

public class Main {
    static IntUnaryOperator makeTotal() {
        int[] sum = {0};
        return x -> sum[0] + x;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        IntUnaryOperator add = makeTotal();
        while (in.hasNextInt()) System.out.println(add.applyAsInt(in.nextInt()));
    }
}
`,
    behind: prog`
import java.util.Scanner;
import java.util.function.IntUnaryOperator;

public class Main {
    static IntUnaryOperator makeTotal() {
        int[] sum = {0};
        return x -> { int was = sum[0]; sum[0] += x; return was; };
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        IntUnaryOperator add = makeTotal();
        while (in.hasNextInt()) System.out.println(add.applyAsInt(in.nextInt()));
    }
}
`,
  },
  table: {
    last: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.function.IntUnaryOperator;

public class Main {
    public static void main(String[] args) {
        int x = new Scanner(System.in).nextInt();
        List<IntUnaryOperator> all = new ArrayList<>();
        int[] shared = {0};
        for (int k = 1; k <= 3; k++) {
            shared[0] = k;
            all.add(n -> n * shared[0]);
        }
        for (IntUnaryOperator times : all) System.out.println(times.applyAsInt(x));
    }
}
`,
    'from-zero': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.function.IntUnaryOperator;

public class Main {
    public static void main(String[] args) {
        int x = new Scanner(System.in).nextInt();
        List<IntUnaryOperator> all = new ArrayList<>();
        for (int k = 0; k < 3; k++) {
            int mine = k;
            all.add(n -> n * mine);
        }
        for (IntUnaryOperator times : all) System.out.println(times.applyAsInt(x));
    }
}
`,
    'two-only': swap(solutions.table, ['k <= 3', 'k < 3']),
    plus: swap(solutions.table, ['n * mine', 'n + mine']),
  },
  evens: {
    all: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int total = new Scanner(System.in).tokens()
            .mapToInt(word -> Integer.parseInt(word))
            .map(x -> x * x)
            .sum();
        System.out.println(total);
    }
}
`,
    plain: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int total = new Scanner(System.in).tokens()
            .mapToInt(word -> Integer.parseInt(word))
            .filter(x -> x % 2 == 0)
            .map(x -> x)
            .sum();
        System.out.println(total);
    }
}
`,
    odd: swap(solutions.evens, ['x % 2 == 0', 'x % 2 != 0']),
    'how-many': swap(solutions.evens, ['.map(x -> x * x)', '.map(x -> 1)']),
  },
}
export default slips
