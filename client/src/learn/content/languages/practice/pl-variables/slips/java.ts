import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  bus: {
    forgot: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads people, off and on.
        Scanner in = new Scanner(System.in);
        int people = in.nextInt();
        int off = in.nextInt();
        int on = in.nextInt();

        System.out.println(people - off);
        System.out.println(people + on);
    }
}
`,
    turned: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads people, off and on.
        Scanner in = new Scanner(System.in);
        int people = in.nextInt();
        int off = in.nextInt();
        int on = in.nextInt();

        people = people + on;
        System.out.println(people);
        people = people - off;
        System.out.println(people);
    }
}
`,
  },
  delivery: {
    once: swap(s.delivery, ['one + one', 'one + price']),
    late: swap(s.delivery, ['println(one);', 'println(price);'], ['one + one', 'one']),
  },
  six: {
    space: swap(s.six, ['"Before:\\t', '"Before: '], ['"After:\\t', '"After: ']),
    same: swap(s.six, ['runs = runs + 6;\n', '']),
  },
  'last-two': {
    same: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a and b.
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();

        System.out.println(a + b);
        System.out.println(a + b);
        System.out.println(a + b);
    }
}
`,
    early: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a and b.
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();

        a = b;
        b = a + b;
        System.out.println(b);
        a = b;
        b = a + b;
        System.out.println(b);
        a = b;
        b = a + b;
        System.out.println(b);
    }
}
`,
  },
}
export default slips
