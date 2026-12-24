import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'number-rows': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads n.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= r; c++) {
                System.out.print(r);
            }
            System.out.println();
        }
    }
}
`,
  cross: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads n.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n; c++) {
                if (r == c || r + c == n + 1) {
                    System.out.print("*");
                } else {
                    System.out.print(".");
                }
            }
            System.out.println();
        }
    }
}
`,
  bars: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads sold.
        Scanner in = new Scanner(System.in);
        List<Integer> sold = new ArrayList<>();
        while (in.hasNextInt()) sold.add(in.nextInt());

        for (int books : sold) {
            System.out.print(books + " ");
            for (int k = 0; k < books; k++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
  calendar: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads first and days.
        Scanner in = new Scanner(System.in);
        int first = in.nextInt();
        int days = in.nextInt();

        for (int blank = 1; blank < first; blank++) {
            System.out.print("   ");
        }
        for (int day = 1; day <= days; day++) {
            System.out.printf("%3d", day);
            if ((day + first - 1) % 7 == 0 || day == days) {
                System.out.println();
            }
        }
    }
}
`,
}
export default solutions
