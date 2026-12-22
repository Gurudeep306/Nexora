import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  cube: prog`
import java.util.Scanner;

public class Main {
    static int cube(int n) {
        return n * n * n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(cube(in.nextInt()));
    }
}
`,
  order: prog`
import java.util.Scanner;

public class Main {
    record Pair(int low, int high) {}

    static Pair order(int a, int b) {
        if (a < b) return new Pair(a, b);
        return new Pair(b, a);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Pair p = order(in.nextInt(), in.nextInt());
        System.out.println(p.low() + " " + p.high());
    }
}
`,
  total: prog`
import java.util.Scanner;

public class Main {
    static int total(int price, int percent) {
        return price + price * percent / 100;
    }

    static int total(int price) {
        return total(price, 18);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int price = in.nextInt();
        if (in.hasNextInt()) System.out.println(total(price, in.nextInt()));
        else System.out.println(total(price));
    }
}
`,
}
export default solutions
