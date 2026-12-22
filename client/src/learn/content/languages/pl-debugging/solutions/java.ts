import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  message: prog`
import java.util.Scanner;

public class Main {
    record Student(String name, int mark) {}

    static Student[] students = { new Student("Asha", 82), new Student("Ravi", 74), new Student("Meena", 91) };

    static Student find(String name) {
        for (Student s : students) if (s.name().equals(name)) return s;
        return null;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        for (int i = 0; i < n; i++) {
            Student s = find(in.next());
            if (s == null) System.out.println("unknown");
            else System.out.println(s.mark());
        }
    }
}
`,
  repeat: prog`
import java.util.Scanner;

public class Main {
    static int smallest(int[] xs) {
        int best = xs[0];
        for (int x : xs) {
            if (x < best) best = x;
        }
        return best;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int[] xs = new int[in.nextInt()];
        for (int i = 0; i < xs.length; i++) xs[i] = in.nextInt();
        System.out.println(smallest(xs));
    }
}
`,
  look: prog`
import java.util.Scanner;

public class Main {
    static int streak(int[] marks) {
        int run = 0;
        int best = 0;
        for (int m : marks) {
            if (m >= 40) {
                run++;
                if (run > best) best = run;
            } else {
                run = 0;
            }
        }
        return best;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int[] marks = new int[in.nextInt()];
        for (int i = 0; i < marks.length; i++) marks[i] = in.nextInt();
        System.out.println(streak(marks));
    }
}
`,
  halve: prog`
import java.util.Scanner;

public class Main {
    static int subtotal(int count, int price) {
        return count * price;
    }

    static int discount(int amount) {
        if (amount >= 100) return amount - amount / 10;
        return amount;
    }

    static int delivery(int amount) {
        if (amount >= 200) return amount;
        return amount + 20;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(delivery(discount(subtotal(in.nextInt(), in.nextInt()))));
    }
}
`,
  tests: prog`
import java.util.Scanner;

public class Main {
    static int price(int age) {
        if (age < 5) return 0;
        if (age < 18) return 50;
        if (age < 65) return 100;
        return 70;
    }

    public static void main(String[] args) {
        System.out.println(price(new Scanner(System.in).nextInt()));
    }
}
`,
}
export default solutions
