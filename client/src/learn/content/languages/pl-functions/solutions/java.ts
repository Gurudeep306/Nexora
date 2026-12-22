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
  four: prog`
import java.util.Scanner;

public class Main {
    static int max2(int a, int b) {
        return a > b ? a : b;
    }

    static int max4(int a, int b, int c, int d) {
        return max2(max2(a, b), max2(c, d));
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(max4(in.nextInt(), in.nextInt(), in.nextInt(), in.nextInt()));
    }
}
`,
  area: prog`
import java.util.Scanner;

public class Main {
    static int area(int w, int h) {
        return w * h;
    }

    static int area(int side) {
        return area(side, side);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int w = in.nextInt();
        if (in.hasNextInt()) System.out.println(area(w, in.nextInt()));
        else System.out.println(area(w));
    }
}
`,
}
export default solutions
