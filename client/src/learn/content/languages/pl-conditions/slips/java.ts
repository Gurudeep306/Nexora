import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Conditions: the wrong programs each task has a reply for, in Java. Only the checker reads them. */
const slips: PackSlips = {
  pass: {
    edge: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int marks = new Scanner(System.in).nextInt();
        boolean passed = marks > 40;
        System.out.println(passed ? "yes" : "no");
    }
}
`,
    reversed: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int marks = new Scanner(System.in).nextInt();
        boolean passed = marks < 40;
        System.out.println(passed ? "yes" : "no");
    }
}
`,
  },
  digits: {
    ends: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        boolean two = n > 10 && n < 99;
        System.out.println(two ? "yes" : "no");
    }
}
`,
    or: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        boolean two = n >= 10 || n <= 99;
        System.out.println(two ? "yes" : "no");
    }
}
`,
  },
  leap: {
    four: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int year = new Scanner(System.in).nextInt();
        boolean leap = year % 4 == 0;
        System.out.println(leap ? "yes" : "no");
    }
}
`,
    century: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int year = new Scanner(System.in).nextInt();
        boolean leap = year % 4 == 0 && year % 100 != 0;
        System.out.println(leap ? "yes" : "no");
    }
}
`,
  },
  average: {
    above: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int total = in.nextInt();
        int count = in.nextInt();
        boolean good = count != 0 && total / count > 40;
        System.out.println(good ? "yes" : "no");
    }
}
`,
    zero: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int total = in.nextInt();
        int count = in.nextInt();
        boolean good = count == 0 || total / count >= 40;
        System.out.println(good ? "yes" : "no");
    }
}
`,
    late: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int total = in.nextInt();
        int count = in.nextInt();
        boolean good = total / count >= 40 && count != 0;
        System.out.println(good ? "yes" : "no");
    }
}
`,
  },
  left: {
    none: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int left = new Scanner(System.in).nextInt();
        boolean some = left >= 0;
        System.out.println(some ? "yes" : "no");
    }
}
`,
    two: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int left = new Scanner(System.in).nextInt();
        boolean some = left > 1;
        System.out.println(some ? "yes" : "no");
    }
}
`,
    minus: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int left = new Scanner(System.in).nextInt();
        boolean some = left != 0;
        System.out.println(some ? "yes" : "no");
    }
}
`,
  },
}
export default slips
