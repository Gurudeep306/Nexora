import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  add: prog`
import java.util.Scanner;

public class Main {
    static int total = 0;

    static void add(int n) {
        total += n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) add(in.nextInt());
        System.out.println(total);
    }
}
`,
  best: prog`
import java.util.Scanner;

public class Main {
    static int best = 0;

    static void look(int n) {
        if (n > best) best = n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) look(in.nextInt());
        System.out.println(best);
    }
}
`,
  highest: prog`
import java.util.Scanner;

public class Main {
    static int top = 0;

    static int highest(int n) {
        if (n > top) top = n;
        return top;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) System.out.println(highest(in.nextInt()));
    }
}
`,
  marks: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int pupils = in.nextInt();
        for (int p = 0; p < pupils; p++) {
            int sum = 0;
            for (int k = 0; k < 3; k++) {
                int mark = in.nextInt();
                sum += mark;
            }
            System.out.println(sum);
        }
    }
}
`,
  limit: prog`
import java.util.Scanner;

public class Main {
    static int limit = 50;

    static int above(int speed, int allowed) {
        return speed > allowed ? speed - allowed : 0;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int speed = in.nextInt();
        int school = in.nextInt();
        if (school == 1) {
            int limit = 30;
            System.out.println(above(speed, limit));
        } else {
            System.out.println(above(speed, limit));
        }
        System.out.println(limit);
    }
}
`,
}
export default solutions
