import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  marks: {
    keeps: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int pupils = in.nextInt();
        int sum = 0;
        for (int p = 0; p < pupils; p++) {
            for (int k = 0; k < 3; k++) {
                int mark = in.nextInt();
                sum += mark;
            }
            System.out.println(sum);
        }
    }
}
`,
    last: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int pupils = in.nextInt();
        for (int p = 0; p < pupils; p++) {
            int sum = 0;
            for (int k = 0; k < 3; k++) {
                int mark = in.nextInt();
                sum = mark;
            }
            System.out.println(sum);
        }
    }
}
`,
  },
  add: {
    last: prog`
import java.util.Scanner;

public class Main {
    static int total = 0;

    static void add(int n) {
        // make the shared total grow by n
        total = n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) add(in.nextInt());
        System.out.println(total);
    }
}
`,
    counts: prog`
import java.util.Scanner;

public class Main {
    static int total = 0;

    static void add(int n) {
        total += 1;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) add(in.nextInt());
        System.out.println(total);
    }
}
`,
    own: prog`
import java.util.Scanner;

public class Main {
    static int total = 0;

    static void add(int n) {
        int total = 0;
        total += n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) add(in.nextInt());
        System.out.println(total);
    }
}
`,
  },
  best: {
    zero: prog`
import java.util.Scanner;

public class Main {
    static int best = 0;

    static void look(int n) {
        int best = 0;
        if (n > best) best = n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) look(in.nextInt());
        System.out.println(best);
    }
}
`,
    last: prog`
import java.util.Scanner;

public class Main {
    static int best = 0;

    static void look(int n) {
        best = n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) look(in.nextInt());
        System.out.println(best);
    }
}
`,
  },
  highest: {
    own: prog`
import java.util.Scanner;

public class Main {
    static int highest(int n) {
        // hand back the largest n of all calls so far
        return n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) System.out.println(highest(in.nextInt()));
    }
}
`,
    late: prog`
import java.util.Scanner;

public class Main {
    static int top = 0;

    static int highest(int n) {
        int before = top;
        if (n > top) top = n;
        return before;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) System.out.println(highest(in.nextInt()));
    }
}
`,
  },
  limit: {
    fifty: prog`
import java.util.Scanner;

public class Main {
    static int limit = 50;

    static int above(int speed, int allowed) {
        return speed > allowed ? speed - allowed : 0;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int speed = in.nextInt();
        int school = in.nextInt();
        if (school == 1) {
            // in this room the limit is 30
            System.out.println(above(speed, limit));
        } else {
            System.out.println(above(speed, limit));
        }
    }
}
`,
    everywhere: prog`
import java.util.Scanner;

public class Main {
    static int limit = 30;

    static int above(int speed, int allowed) {
        return speed > allowed ? speed - allowed : 0;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int speed = in.nextInt();
        int school = in.nextInt();
        if (school == 1) {
            System.out.println(above(speed, limit));
        } else {
            System.out.println(above(speed, limit));
        }
    }
}
`,
  },
}
export default slips
