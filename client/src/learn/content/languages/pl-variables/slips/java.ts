import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/java'

const slips: PackSlips = {
  apples: {
    replace: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads apples.
        Scanner in = new Scanner(System.in);
        int apples = in.nextInt();

        System.out.println(apples);
        apples = 5;
        System.out.println(apples);
    }
}
`,
    early: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads apples.
        Scanner in = new Scanner(System.in);
        int apples = in.nextInt();

        apples = apples + 5;
        System.out.println(apples);
        System.out.println(apples);
    }
}
`,
    'one-line': swap(solutions.apples, ['        System.out.println(apples);\n        apples = ', '        apples = ']),
  },
  rotate: {
    lost: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a, b and c.
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        int c = in.nextInt();

        a = b;
        b = c;
        c = a;
        System.out.println(a + " " + b + " " + c);
    }
}
`,
    right: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a, b and c.
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        int c = in.nextInt();

        int temp = c;
        c = b;
        b = a;
        a = temp;
        System.out.println(a + " " + b + " " + c);
    }
}
`,
    ends: swap(solutions.rotate, ['        a = b;\n        b = c;\n', '        a = c;\n']),
  },
  'half-rupee': {
    half: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads price.
        Scanner in = new Scanner(System.in);
        double price = in.nextDouble();

        double higher = price / 2;
        System.out.println(higher);
    }
}
`,
    alone: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads price.
        Scanner in = new Scanner(System.in);
        double price = in.nextDouble();

        double higher = 0.5;
        System.out.println(higher);
    }
}
`,
    whole: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads price.
        Scanner in = new Scanner(System.in);
        double price = in.nextDouble();

        int higher = (int) (price + 0.5);
        System.out.println(higher);
    }
}
`,
  },
  'bigger-bus': {
    first: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        final int SEATS = 40;
        // This part reads buses.
        Scanner in = new Scanner(System.in);
        int buses = in.nextInt();

        System.out.println(50);
        System.out.println(SEATS * 2);
        System.out.println(SEATS * buses);
    }
}
`,
    last: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        final int SEATS = 40;
        // This part reads buses.
        Scanner in = new Scanner(System.in);
        int buses = in.nextInt();

        System.out.println(SEATS);
        System.out.println(SEATS * 2);
        System.out.println(50 * buses);
    }
}
`,
  },
  room: {
    length: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads length and width.
        Scanner in = new Scanner(System.in);
        int length = in.nextInt();
        int width = in.nextInt();

        System.out.println(length * width);
        System.out.println(2 * length + width);
    }
}
`,
    two: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads length and width.
        Scanner in = new Scanner(System.in);
        int length = in.nextInt();
        int width = in.nextInt();

        System.out.println(length * width);
        System.out.println(length + width);
    }
}
`,
  },
}
export default slips
