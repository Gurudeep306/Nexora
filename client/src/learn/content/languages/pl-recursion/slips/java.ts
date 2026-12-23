import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/java'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  power: {
    'one-b': prog`
import java.util.Scanner;

public class Main {
    static int power(int b, int e) {
        if (e == 0) return 1;
        return b;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(power(in.nextInt(), in.nextInt()));
    }
}
`,
    adds: prog`
import java.util.Scanner;

public class Main {
    static int power(int b, int e) {
        if (e == 0) return 1;
        return b + power(b, e - 1);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(power(in.nextInt(), in.nextInt()));
    }
}
`,
    times: swap(solutions.power, ['b * power(b, e - 1)', 'b * e']),
    zero: swap(solutions.power, ['(e == 0) return 1', '(e == 0) return 0']),
    'never-smaller': swap(solutions.power, ['b, e - 1', 'b, e']),
  },
  digits: {
    ones: prog`
import java.util.Scanner;

public class Main {
    static int digits(int n) {
        if (n < 10) return 1;
        return digits(n / 10);
    }

    public static void main(String[] args) {
        System.out.println(digits(new Scanner(System.in).nextInt()));
    }
}
`,
    'digit-values': prog`
import java.util.Scanner;

public class Main {
    static int digits(int n) {
        if (n < 10) return 1;
        return n % 10 + digits(n / 10);
    }

    public static void main(String[] args) {
        System.out.println(digits(new Scanner(System.in).nextInt()));
    }
}
`,
    'one-short': swap(solutions.digits, ['(n < 10) return 1', '(n < 10) return 0']),
  },
  there: {
    'way-down': prog`
import java.util.Scanner;

public class Main {
    static void thereAndBack(int n) {
        System.out.println(n);
        if (n == 1) return;
        thereAndBack(n - 1);
    }

    public static void main(String[] args) {
        thereAndBack(new Scanner(System.in).nextInt());
    }
}
`,
    'ones-twice': prog`
import java.util.Scanner;

public class Main {
    static void thereAndBack(int n) {
        if (n == 0) return;
        System.out.println(n);
        thereAndBack(n - 1);
        System.out.println(n);
    }

    public static void main(String[] args) {
        thereAndBack(new Scanner(System.in).nextInt());
    }
}
`,
    'side-by-side': swap(solutions.there, ['thereAndBack(n - 1);\n        System.out.println(n);', 'System.out.println(n);\n        thereAndBack(n - 1);']),
    'one-behind': swap(solutions.there, ['thereAndBack(n - 1);\n        System.out.println(n);', 'thereAndBack(n - 1);\n        System.out.println(n - 1);']),
  },
  climb: {
    'one-way': prog`
import java.util.Scanner;

public class Main {
    static int climb(int n) {
        if (n <= 1) return 1;
        return climb(n - 1);
    }

    public static void main(String[] args) {
        System.out.println(climb(new Scanner(System.in).nextInt()));
    }
}
`,
    'none-left': prog`
import java.util.Scanner;

public class Main {
    static int climb(int n) {
        if (n <= 1) return n;
        return climb(n - 1) + climb(n - 2);
    }

    public static void main(String[] args) {
        System.out.println(climb(new Scanner(System.in).nextInt()));
    }
}
`,
    'plus-one': swap(solutions.climb, ['climb(n - 1) + climb(n - 2)', 'climb(n - 1) + 1']),
  },
  loop: {
    'only-n': prog`
import java.util.Scanner;

public class Main {
    // if n is 0: 0, else n + upTo(n - 1)
    static long upTo(long n) {
        long total = 0;
        total += n;
        return total;
    }

    public static void main(String[] args) {
        System.out.println(upTo(new Scanner(System.in).nextLong()));
    }
}
`,
    'before-n': prog`
import java.util.Scanner;

public class Main {
    // if n is 0: 0, else n + upTo(n - 1)
    static long upTo(long n) {
        long total = 0;
        for (long k = 1; k < n; k++) total += k;
        return total;
    }

    public static void main(String[] args) {
        System.out.println(upTo(new Scanner(System.in).nextLong()));
    }
}
`,
    'n-each-time': swap(solutions.loop, ['total += k', 'total += n']),
    'first-round': swap(solutions.loop, ['k++) total += k;', 'k++) { total += k; return total; }']),
  },
}
export default slips
