import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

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
  },
}
export default slips
