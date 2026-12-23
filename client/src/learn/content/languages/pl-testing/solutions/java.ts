import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  changed: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int changed = 0;
        while (in.hasNextInt()) {
            int was = in.nextInt();
            int now = in.nextInt();
            if (was != now) changed++;
        }
        System.out.println(changed == 0 ? "safe" : changed + " changed");
    }
}
`,
  differ: prog`
import java.util.Scanner;

public class Main {
    static int slow(int n) {
        int digits = 1;
        while (n >= 10) {
            n /= 10;
            digits++;
        }
        return digits;
    }

    static int quick(int n) {
        if (n < 10) return 1;
        if (n < 100) return 2;
        if (n <= 1000) return 3;
        return 4;
    }

    public static void main(String[] args) {
        int top = new Scanner(System.in).nextInt();
        for (int n = 0; n <= top; n++) {
            if (slow(n) != quick(n)) {
                System.out.println(n);
                return;
            }
        }
        System.out.println("same");
    }
}
`,
  ago: prog`
import java.util.Scanner;

public class Main {
    static String ago(int minutes) {
        if (minutes == 0) return "just now";
        boolean underHour = minutes < 60;
        int number = underHour ? minutes : minutes / 60;
        String unit = underHour ? "minute" : "hour";
        String ending = number == 1 ? "" : "s";
        return number + " " + unit + ending + " ago";
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) {
            System.out.println(ago(in.nextInt()));
        }
    }
}
`,
  carts: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int total = 0;
        while (in.hasNext()) {
            String word = in.next();
            if (word.equals("new")) {
                total = 0;
            } else if (word.equals("end")) {
                System.out.println(total);
            } else {
                total += Integer.parseInt(word);
            }
        }
    }
}
`,
  report: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int passed = 0;
        int tests = 0;
        while (in.hasNext()) {
            String name = in.next();
            int got = in.nextInt();
            int want = in.nextInt();
            tests++;
            if (got == want) {
                passed++;
                System.out.println("ok " + name);
            } else {
                System.out.println("FAIL " + name + ": " + got + ", not " + want);
            }
        }
        System.out.println(passed + " of " + tests + " passed");
    }
}
`,
}
export default solutions
