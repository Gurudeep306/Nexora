import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'two-ways': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.function.IntUnaryOperator;

public class Main {
    static void showAll(List<Integer> xs, IntUnaryOperator f) {
        for (int x : xs) {
            System.out.println(f.applyAsInt(x));
        }
    }

    public static void main(String[] args) {
        // This part reads xs.
        Scanner in = new Scanner(System.in);
        List<Integer> xs = new ArrayList<>();
        while (in.hasNextInt()) xs.add(in.nextInt());

        showAll(xs, n -> n * 2);
        showAll(xs, n -> n * n);
    }
}
`,
  'two-counters': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.function.IntSupplier;

public class Main {
    static IntSupplier makeCounter() {
        int[] last = {0};
        return () -> {
            last[0]++;
            return last[0];
        };
    }

    public static void main(String[] args) {
        // This part reads people.
        Scanner in = new Scanner(System.in);
        List<Integer> people = new ArrayList<>();
        while (in.hasNextInt()) people.add(in.nextInt());

        IntSupplier one = makeCounter();
        IntSupplier two = makeCounter();
        for (int person : people) {
            if (person == 1) {
                System.out.println(one.getAsInt());
            } else {
                System.out.println(two.getAsInt());
            }
        }
    }
}
`,
  'first-above': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.function.IntPredicate;

public class Main {
    static void findFirst(List<Integer> xs, IntPredicate test) {
        for (int x : xs) {
            if (test.test(x)) {
                System.out.println(x);
                return;
            }
        }
        System.out.println("none");
    }

    public static void main(String[] args) {
        // This part reads limit and xs.
        Scanner in = new Scanner(System.in);
        int limit = in.nextInt();
        List<Integer> xs = new ArrayList<>();
        while (in.hasNextInt()) xs.add(in.nextInt());

        findFirst(xs, x -> x > limit);
    }
}
`,
  recipe: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.function.IntUnaryOperator;

public class Main {
    public static void main(String[] args) {
        // This part reads x and steps.
        Scanner in = new Scanner(System.in);
        int x = in.nextInt();
        List<Integer> steps = new ArrayList<>();
        while (in.hasNextInt()) steps.add(in.nextInt());

        List<IntUnaryOperator> recipe = new ArrayList<>();
        for (int step : steps) {
            if (step == 1) {
                recipe.add(n -> n + 3);
            } else if (step == 2) {
                recipe.add(n -> n * 2);
            } else {
                recipe.add(n -> n * n);
            }
        }
        for (IntUnaryOperator f : recipe) {
            x = f.applyAsInt(x);
        }
        System.out.println(x);
    }
}
`,
}
export default solutions
