import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  century: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads days.
        Scanner in = new Scanner(System.in);
        int days = in.nextInt();

        long seconds = (long) days * 24 * 60 * 60;
        System.out.println(seconds);
    }
}
`,
  hours: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads minutes.
        Scanner in = new Scanner(System.in);
        int minutes = in.nextInt();

        System.out.println(minutes / 60 + " " + minutes % 60);
    }
}
`,
  average: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a, b and c.
        Scanner in = new Scanner(System.in);
        double a = in.nextDouble();
        double b = in.nextDouble();
        double c = in.nextDouble();

        System.out.printf("%.1f%n", (a + b + c) / 3);
    }
}
`,
  'two-orders': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads price and delivery.
        Scanner in = new Scanner(System.in);
        int price = in.nextInt();
        int delivery = in.nextInt();

        System.out.println((price * 3 + delivery) * 2);
    }
}
`,
  percent: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads right and total.
        Scanner in = new Scanner(System.in);
        int right = in.nextInt();
        int total = in.nextInt();

        System.out.println(right * 100 / total);
    }
}
`,
}
export default solutions
