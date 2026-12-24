import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    'two-ways': {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.function.IntUnaryOperator;

public class Main {
    static void showAll(List<Integer> xs, IntUnaryOperator f) {
        // your code here: f.applyAsInt(x) calls the function
    }

    public static void main(String[] args) {
        // This part reads xs.
        Scanner in = new Scanner(System.in);
        List<Integer> xs = new ArrayList<>();
        while (in.hasNextInt()) xs.add(in.nextInt());

        showAll(xs, n -> n * 2);
        // and once more, with a function that squares
    }
}
`,
      idiom: 'A stream does it too: `xs.stream().map(n -> n * 2).forEach(System.out::println)`.',
    },
    'two-counters': {
      starter: prog`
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
        for (int person : people) {
            // everybody asks the same counter
            System.out.println(one.getAsInt());
        }
    }
}
`,
      idiom: "A lambda can't change a variable outside it, so the number sits in an array of one.",
    },
    'first-above': {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import java.util.function.IntPredicate;

public class Main {
    static void findFirst(List<Integer> xs, IntPredicate test) {
        // your code here: test.test(x) asks the function
        System.out.println("none");
    }

    public static void main(String[] args) {
        // This part reads limit and xs.
        Scanner in = new Scanner(System.in);
        int limit = in.nextInt();
        List<Integer> xs = new ArrayList<>();
        while (in.hasNextInt()) xs.add(in.nextInt());

        findFirst(xs, x -> true); // not always
    }
}
`,
      idiom: 'A stream does it too: `xs.stream().filter(x -> x > limit).findFirst()`.',
    },
    recipe: {
      starter: prog`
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
        // your code here
        System.out.println(x);
    }
}
`,
      idiom: '`f.andThen(g)` glues two functions into one: first f, then g.',
    },
  },
}
export default pack
