import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  times: prog`
import java.util.Scanner;
import java.util.function.IntUnaryOperator;

public class Main {
    static int addThree(int n) { return n + 3; }

    static int applyTimes(IntUnaryOperator f, int n, int x) {
        for (int i = 0; i < n; i++) x = f.applyAsInt(x);
        return x;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(applyTimes(Main::addThree, in.nextInt(), in.nextInt()));
    }
}
`,
  big: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(in.tokens()
            .map(word -> Integer.parseInt(word))
            .filter(k -> k > 10)
            .count());
    }
}
`,
  running: prog`
import java.util.Scanner;
import java.util.function.IntUnaryOperator;

public class Main {
    static IntUnaryOperator makeTotal() {
        int[] sum = {0};
        return x -> sum[0] += x;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        IntUnaryOperator add = makeTotal();
        while (in.hasNextInt()) System.out.println(add.applyAsInt(in.nextInt()));
    }
}
`,
  table: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.function.IntUnaryOperator;

public class Main {
    public static void main(String[] args) {
        int x = new Scanner(System.in).nextInt();
        List<IntUnaryOperator> all = new ArrayList<>();
        for (int k = 1; k <= 3; k++) {
            int mine = k;
            all.add(n -> n * mine);
        }
        for (IntUnaryOperator times : all) System.out.println(times.applyAsInt(x));
    }
}
`,
  evens: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int total = new Scanner(System.in).tokens()
            .mapToInt(word -> Integer.parseInt(word))
            .filter(x -> x % 2 == 0)
            .map(x -> x * x)
            .sum();
        System.out.println(total);
    }
}
`,
}
export default solutions
