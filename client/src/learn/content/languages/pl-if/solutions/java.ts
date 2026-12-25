import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch: the tasks solved in Java. */
const solutions: PackSolutions = {
  result: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int marks = new Scanner(System.in).nextInt();
        if (marks >= 40) {
            System.out.println("pass");
        } else {
            System.out.println("needs " + (40 - marks) + " more");
        }
    }
}
`,
  fare: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int age = new Scanner(System.in).nextInt();
        if (age < 5) {
            System.out.println("0");
        } else if (age < 18) {
            System.out.println("10");
        } else if (age < 60) {
            System.out.println("20");
        } else {
            System.out.println("10");
        }
    }
}
`,
  days: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int day = new Scanner(System.in).nextInt();
        switch (day) {
            case 1, 2, 3, 4, 5 -> System.out.println("weekday");
            case 6, 7 -> System.out.println("weekend");
            default -> System.out.println("no such day");
        }
    }
}
`,
  bigger: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        int bigger = a > b ? a : b;
        System.out.println(bigger);
    }
}
`,
  door: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int ticket = in.nextInt();
        int age = in.nextInt();
        if (ticket == 1) {
            if (age >= 18) {
                System.out.println("come in");
            } else {
                System.out.println("too young");
            }
        } else {
            System.out.println("buy a ticket");
        }
    }
}
`,
}
export default solutions
