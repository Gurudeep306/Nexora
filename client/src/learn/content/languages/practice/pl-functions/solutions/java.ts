import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  knob: prog`
import java.util.Scanner;

public class Main {
    static int clamp(int x, int low, int high) {
        if (x < low) {
            return low;
        }
        if (x > high) {
            return high;
        }
        return x;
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
  milestones: prog`
import java.util.Scanner;

public class Main {
    static int distance(int x, int y) {
        if (x > y) {
            return x - y;
        }
        return y - x;
    }

    public static void main(String[] args) {
        // This part reads a, b and c.
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        int c = in.nextInt();

        System.out.println(distance(a, b) + distance(b, c));
    }
}
`,
  primes: prog`
import java.util.Scanner;

public class Main {
    static boolean isPrime(int k) {
        if (k < 2) {
            return false;
        }
        for (int d = 2; d < k; d++) {
            if (k % d == 0) {
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        // This part reads n.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        int count = 0;
        for (int k = 1; k <= n; k++) {
            if (isPrime(k)) {
                count++;
            }
        }
        System.out.println(count);
    }
}
`,
  'day-number': prog`
import java.util.Scanner;

public class Main {
    static boolean isLeap(int year) {
        return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
    }

    static int daysIn(int month, int year) {
        if (month == 2) {
            if (isLeap(year)) {
                return 29;
            }
            return 28;
        }
        if (month == 4 || month == 6 || month == 9 || month == 11) {
            return 30;
        }
        return 31;
    }

    public static void main(String[] args) {
        // This part reads day, month and year.
        Scanner in = new Scanner(System.in);
        int day = in.nextInt();
        int month = in.nextInt();
        int year = in.nextInt();

        int total = day;
        for (int m = 1; m < month; m++) {
            total += daysIn(m, year);
        }
        System.out.println(total);
    }
}
`,
}
export default solutions
