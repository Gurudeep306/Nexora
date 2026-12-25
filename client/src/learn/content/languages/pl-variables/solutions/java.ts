import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  apples: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads apples.
        Scanner in = new Scanner(System.in);
        int apples = in.nextInt();

        System.out.println(apples);
        apples = apples + 5;
        System.out.println(apples);
    }
}
`,
  rotate: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a, b and c.
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        int c = in.nextInt();

        int temp = a;
        a = b;
        b = c;
        c = temp;
        System.out.println(a + " " + b + " " + c);
    }
}
`,
  'half-rupee': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads price.
        Scanner in = new Scanner(System.in);
        double price = in.nextDouble();

        double higher = price + 0.5;
        System.out.println(higher);
    }
}
`,
  'bigger-bus': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        final int SEATS = 50;
        // This part reads buses.
        Scanner in = new Scanner(System.in);
        int buses = in.nextInt();

        System.out.println(SEATS);
        System.out.println(SEATS * 2);
        System.out.println(SEATS * buses);
    }
}
`,
  room: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads length and width.
        Scanner in = new Scanner(System.in);
        int length = in.nextInt();
        int width = in.nextInt();

        System.out.println(length * width);
        System.out.println(2 * (length + width));
    }
}
`,
}
export default solutions
