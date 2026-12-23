import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** Nested loops and patterns: the tasks solved in Java. */
const solutions: PackSolutions = {
  rect: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        int cols = in.nextInt();
        for (int r = 1; r <= rows; r++) {
            for (int c = 1; c <= cols; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
  down: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n - r + 1; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
  pyramid: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n - r; c++) {
                System.out.print(" ");
            }
            for (int c = 1; c <= 2 * r - 1; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
  table: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n; c++) {
                System.out.printf("%4d", r * c);
            }
            System.out.println();
        }
    }
}
`,
  frame: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n; c++) {
                if (r == 1 || r == n || c == 1 || c == n) {
                    System.out.print("*");
                } else {
                    System.out.print(" ");
                }
            }
            System.out.println();
        }
    }
}
`,
}
export default solutions
