import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/java'

const slips: PackSlips = {
  century: {
    late: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads days.
        Scanner in = new Scanner(System.in);
        int days = in.nextInt();

        long seconds = days * 24 * 60 * 60;
        System.out.println(seconds);
    }
}
`,
    minutes: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads days.
        Scanner in = new Scanner(System.in);
        int days = in.nextInt();

        long seconds = (long) days * 24 * 60;
        System.out.println(seconds);
    }
}
`,
    hours: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads days.
        Scanner in = new Scanner(System.in);
        int days = in.nextInt();

        System.out.println(days * 24);
    }
}
`,
  },
  hours: {
    swapped: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads minutes.
        Scanner in = new Scanner(System.in);
        int minutes = in.nextInt();

        System.out.println(minutes % 60 + " " + minutes / 60);
    }
}
`,
    all: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads minutes.
        Scanner in = new Scanner(System.in);
        int minutes = in.nextInt();

        System.out.println(minutes / 60 + " " + minutes);
    }
}
`,
  },
  average: {
    part: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a, b and c.
        Scanner in = new Scanner(System.in);
        double a = in.nextDouble();
        double b = in.nextDouble();
        double c = in.nextDouble();

        System.out.printf("%.1f%n", a + b + c / 3);
    }
}
`,
    two: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a, b and c.
        Scanner in = new Scanner(System.in);
        double a = in.nextDouble();
        double b = in.nextDouble();
        double c = in.nextDouble();

        System.out.printf("%.2f%n", (a + b + c) / 3);
    }
}
`,
    digits: swap(solutions.average, ['System.out.printf("%.1f%n", (a + b + c) / 3)', 'System.out.println((a + b + c) / 3)']),
    whole: swap(solutions.average, ['%.1f', '%.0f']),
  },
  'two-orders': {
    books: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads price and delivery.
        Scanner in = new Scanner(System.in);
        int price = in.nextInt();
        int delivery = in.nextInt();

        System.out.println(price * 3 * 2 + delivery);
    }
}
`,
    one: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads price and delivery.
        Scanner in = new Scanner(System.in);
        int price = in.nextInt();
        int delivery = in.nextInt();

        System.out.println(price * 3 + delivery);
    }
}
`,
  },
  percent: {
    early: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads right and total.
        Scanner in = new Scanner(System.in);
        int right = in.nextInt();
        int total = in.nextInt();

        System.out.println(right / total * 100);
    }
}
`,
    upside: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads right and total.
        Scanner in = new Scanner(System.in);
        int right = in.nextInt();
        int total = in.nextInt();

        System.out.println(total * 100 / right);
    }
}
`,
  },
}
export default slips
