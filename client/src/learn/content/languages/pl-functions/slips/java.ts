import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/java'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  cube: {
    square: prog`
import java.util.Scanner;

public class Main {
    static int cube(int n) {
        return n * n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(cube(in.nextInt()));
    }
}
`,
    'times-three': prog`
import java.util.Scanner;

public class Main {
    static int cube(int n) {
        return n * 3;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(cube(in.nextInt()));
    }
}
`,
  },
  order: {
    'as-given': prog`
import java.util.Scanner;

public class Main {
    record Pair(int low, int high) {}

    static Pair order(int a, int b) {
        // give back the smaller, then the larger
        return new Pair(a, b);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Pair p = order(in.nextInt(), in.nextInt());
        System.out.println(p.low() + " " + p.high());
    }
}
`,
    'always-swaps': prog`
import java.util.Scanner;

public class Main {
    record Pair(int low, int high) {}

    static Pair order(int a, int b) {
        // give back the smaller, then the larger
        return new Pair(b, a);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Pair p = order(in.nextInt(), in.nextInt());
        System.out.println(p.low() + " " + p.high());
    }
}
`,
    sign: swap(solutions.order, ['a < b', 'a * a < b * b']),
  },
  four: {
    'first-two': prog`
import java.util.Scanner;

public class Main {
    static int max2(int a, int b) {
        return a > b ? a : b;
    }

    static int max4(int a, int b, int c, int d) {
        // only call max2 in here
        return max2(a, b);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(max4(in.nextInt(), in.nextInt(), in.nextInt(), in.nextInt()));
    }
}
`,
    'first-three': prog`
import java.util.Scanner;

public class Main {
    static int max2(int a, int b) {
        return a > b ? a : b;
    }

    static int max4(int a, int b, int c, int d) {
        return max2(max2(a, b), c);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(max4(in.nextInt(), in.nextInt(), in.nextInt(), in.nextInt()));
    }
}
`,
    'last-two': swap(solutions.four, ['max2(max2(a, b), max2(c, d))', 'max2(c, d)']),
  },
  area: {
    side: prog`
import java.util.Scanner;

public class Main {
    static int area(int w, int h) {
        return w * h;
    }

    static int area(int side) {
        return side;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int w = in.nextInt();
        if (in.hasNextInt()) System.out.println(area(w, in.nextInt()));
        else System.out.println(area(w));
    }
}
`,
    around: prog`
import java.util.Scanner;

public class Main {
    static int area(int w, int h) {
        return w * h;
    }

    static int area(int side) {
        return 4 * side;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int w = in.nextInt();
        if (in.hasNextInt()) System.out.println(area(w, in.nextInt()));
        else System.out.println(area(w));
    }
}
`,
    twice: swap(solutions.area, ['area(side, side)', '2 * side']),
  },
  total: {
    rupees: prog`
import java.util.Scanner;

public class Main {
    static int total(int price, int percent) {
        return price + percent;
    }

    static int total(int price) {
        return total(price, 18);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int price = in.nextInt();
        if (in.hasNextInt()) System.out.println(total(price, in.nextInt()));
        else System.out.println(total(price));
    }
}
`,
    'tax-only': prog`
import java.util.Scanner;

public class Main {
    static int total(int price, int percent) {
        return price * percent / 100;
    }

    static int total(int price) {
        return total(price, 18);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int price = in.nextInt();
        if (in.hasNextInt()) System.out.println(total(price, in.nextInt()));
        else System.out.println(total(price));
    }
}
`,
    early: swap(solutions.total, ['price * percent / 100', 'price / 100 * percent']),
  },
}
export default slips
