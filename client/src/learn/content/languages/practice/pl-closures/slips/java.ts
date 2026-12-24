import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  'two-ways': {
    same: swap(s['two-ways'], ['n * n', 'n * 2']),
    plain: swap(s['two-ways'], ['f.applyAsInt(x)', 'x']),
  },
  'two-counters': {
    shared: swap(s['two-counters'], ['two.getAsInt()', 'one.getAsInt()'], ['IntSupplier two = makeCounter();\n', '']),
    fresh: prog`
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

        for (int person : people) {
            IntSupplier counter = makeCounter();
            System.out.println(counter.getAsInt());
        }
    }
}
`,
  },
  'first-above': {
    last: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.function.IntPredicate;

public class Main {
    static void findFirst(List<Integer> xs, IntPredicate test) {
        String found = "none";
        for (int x : xs) {
            if (test.test(x)) {
                found = "" + x;
            }
        }
        System.out.println(found);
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
    equal: swap(s['first-above'], ['x > limit', 'x >= limit']),
  },
  recipe: {
    fresh: swap(s.recipe, ['x = f.applyAsInt(x);', 'result = f.applyAsInt(x);'], ['List<IntUnaryOperator> recipe = new ArrayList<>();', 'List<IntUnaryOperator> recipe = new ArrayList<>();\n        int result = x;'], ['println(x)', 'println(result)']),
    backwards: swap(s.recipe, ['for (IntUnaryOperator f : recipe) {\n            x = f.applyAsInt(x);\n        }', 'for (int i = recipe.size() - 1; i >= 0; i--) {\n            x = recipe.get(i).applyAsInt(x);\n        }']),
  },
}
export default slips
