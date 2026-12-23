import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** Booleans and conditions: the tasks solved in Java. */
const solutions: PackSolutions = {
  pass: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int marks = new Scanner(System.in).nextInt();
        boolean passed = marks >= 40;
        System.out.println(passed ? "yes" : "no");
    }
}
`,
  leap: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int year = new Scanner(System.in).nextInt();
        boolean leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
        System.out.println(leap ? "yes" : "no");
    }
}
`,
  average: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int total = in.nextInt();
        int count = in.nextInt();
        boolean good = count != 0 && total / count >= 40;
        System.out.println(good ? "yes" : "no");
    }
}
`,
  digits: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        boolean two = n >= 10 && n <= 99;
        System.out.println(two ? "yes" : "no");
    }
}
`,
  left: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int left = new Scanner(System.in).nextInt();
        boolean some = left > 0;
        System.out.println(some ? "yes" : "no");
    }
}
`,
}
export default solutions
