import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    knob: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int clamp(int x, int low, int high) {
        return x;   // not always
    }

    public static void main(String[] args) {
        // This part reads x, low and high.
        Scanner in = new Scanner(System.in);
        int x = in.nextInt();
        int low = in.nextInt();
        int high = in.nextInt();

        System.out.println(clamp(x, low, high));
    }
}
`,
      idiom: 'It comes with Java 21: `Math.clamp(x, low, high)`.',
    },
    milestones: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int distance(int x, int y) {
        return 0;   // your code here
    }

    public static void main(String[] args) {
        // This part reads a, b and c.
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        int c = in.nextInt();

        System.out.println(distance(a, b));
    }
}
`,
      idiom: '`Math.abs(a - b)` does the same.',
    },
    primes: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static boolean isPrime(int k) {
        return true;   // your code here
    }

    public static void main(String[] args) {
        // This part reads n.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        // your code here
        System.out.println(n);
    }
}
`,
      idiom: 'It is enough to try while `d * d <= k`. For a million that is 1,000 steps, not a million.',
    },
    'day-number': {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int daysIn(int month, int year) {
        return 30;   // your code here
    }

    public static void main(String[] args) {
        // This part reads day, month and year.
        Scanner in = new Scanner(System.in);
        int day = in.nextInt();
        int month = in.nextInt();
        int year = in.nextInt();

        // your code here
        System.out.println(day + daysIn(month, year));
    }
}
`,
      idiom: 'Java knows it already: `LocalDate.of(2024, 3, 1).getDayOfYear()`.',
    },
  },
}
export default pack
