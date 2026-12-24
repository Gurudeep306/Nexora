import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  clock: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads hour and passed.
        Scanner in = new Scanner(System.in);
        int hour = in.nextInt();
        int passed = in.nextInt();

        System.out.println((hour + passed) % 24);
    }
}
`,
  sale: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads price and percent.
        Scanner in = new Scanner(System.in);
        double price = in.nextDouble();
        double percent = in.nextDouble();

        System.out.printf("%.2f%n", price * (100 - percent) / 100);
    }
}
`,
  speed: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads km, hours and minutes.
        Scanner in = new Scanner(System.in);
        int km = in.nextInt();
        int hours = in.nextInt();
        int minutes = in.nextInt();

        double time = hours + minutes / 60.0;
        System.out.printf("%.1f%n", km / time);
    }
}
`,
  'night-train': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads h1, m1, h2 and m2.
        Scanner in = new Scanner(System.in);
        int h1 = in.nextInt();
        int m1 = in.nextInt();
        int h2 = in.nextInt();
        int m2 = in.nextInt();

        int start = h1 * 60 + m1;
        int end = h2 * 60 + m2;
        int minutes = (end - start + 1440) % 1440;
        System.out.println(minutes / 60 + " " + minutes % 60);
    }
}
`,
}
export default solutions
