import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'catch-them': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static int price(int version, int age) {
        if (version == 2) return age <= 12 || age >= 60 ? 10 : 20;
        if (version == 3) return age < 12 || age > 60 ? 10 : 20;
        if (version == 4) return age < 11 || age >= 60 ? 10 : 20;
        if (version == 5) return age < 12 || age >= 59 ? 10 : 20;
        return age < 12 || age >= 60 ? 10 : 20;
    }

    record Test(int age, int want) {}

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int version = in.nextInt();

        List<Test> tests = new ArrayList<>();
        tests.add(new Test(5, 10));
        tests.add(new Test(30, 20));
        tests.add(new Test(75, 10));
        tests.add(new Test(11, 10));
        tests.add(new Test(12, 20));
        tests.add(new Test(59, 20));
        tests.add(new Test(60, 10));

        boolean caught = false;
        for (Test test : tests) {
            if (price(version, test.age()) != test.want()) caught = true;
        }
        System.out.println(caught ? "caught" : "all tests pass");
    }
}
`,
  close: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNext()) {
            double want = Double.parseDouble(in.next());
            double got = Double.parseDouble(in.next());
            double apart = want - got;
            if (apart < 0) {
                apart = -apart;
            }
            System.out.println(apart < 0.01 ? "ok" : "FAIL");
        }
    }
}
`,
  'should-fail': prog`
import java.util.Scanner;

public class Main {
    static int share(int sweets, int children) {
        if (children == 0) throw new IllegalArgumentException("no children");
        return sweets / children;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNext()) {
            int sweets = in.nextInt();
            int children = in.nextInt();
            String want = in.next();
            boolean passed;
            try {
                int each = share(sweets, children);
                passed = want.equals(String.valueOf(each));
            } catch (IllegalArgumentException e) {
                passed = want.equals("error");
            }
            System.out.println(passed ? "ok" : "FAIL");
        }
    }
}
`,
  culprit: prog`
import java.util.Scanner;

public class Main {
    // This part plays the test. The culprit is secret: use only works().
    static int secret;
    static int asked = 0;

    static boolean works(int i) {
        asked++;
        return i < secret;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        secret = in.nextInt();

        int from = 1;
        int to = n;
        while (from < to) {
            int middle = (from + to) / 2;
            if (works(middle)) {
                from = middle + 1;
            } else {
                to = middle;
            }
        }
        int culprit = from;

        System.out.println(asked > 10 ? "too many tests" : culprit);
    }
}
`,
}
export default solutions
