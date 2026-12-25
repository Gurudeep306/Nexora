import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    'catch-them': {
      starter: prog`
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
        // your tests here

        boolean caught = false;
        for (Test test : tests) {
            if (price(version, test.age()) != test.want()) caught = true;
        }
        System.out.println(caught ? "caught" : "all tests pass");
    }
}
`,
      idiom: 'In JUnit such a table is a `@ParameterizedTest` with a `@CsvSource`: one line for each case.',
    },
    close: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNext()) {
            double want = Double.parseDouble(in.next());
            double got = Double.parseDouble(in.next());
            System.out.println(want + " " + got); // your code here
        }
    }
}
`,
      idiom: 'In JUnit the third number says how far apart they may be: `assertEquals(want, got, 0.01)`.',
    },
    'should-fail': {
      starter: prog`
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
            // your code here
            System.out.println(share(sweets, children) + ", wanted " + want);
        }
    }
}
`,
      idiom: 'In JUnit it is one line: `assertThrows(IllegalArgumentException.class, () -> share(5, 0))`.',
    },
    culprit: {
      starter: prog`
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

        int culprit = works(1) ? n : 1; // your code here

        System.out.println(asked > 10 ? "too many tests" : culprit);
    }
}
`,
      idiom: 'Git does this for you: `git bisect` takes you to the middle again and again, until one change is left.',
    },
  },
}
export default pack
