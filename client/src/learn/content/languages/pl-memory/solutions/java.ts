import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  digits: prog`
import java.util.Scanner;

public class Main {
    static int digitSum(int n) {
        int total = 0;
        while (n > 0) {
            total += n % 10;
            n /= 10;
        }
        return total;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int count = in.nextInt();
        for (int i = 0; i < count; i++) System.out.println(digitSum(in.nextInt()));
    }
}
`,
  remember: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static final List<int[]> held = new ArrayList<>();

    static void remember(int number) {
        int[] page = new int[1000];
        page[0] = number;
        held.add(page);
        if (held.size() > 3) held.remove(0);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int count = in.nextInt();
        for (int i = 0; i < count; i++) remember(in.nextInt());
        for (int[] page : held) System.out.print(page[0] + " ");
        System.out.println();
    }
}
`,
  countdown: prog`
import java.util.Scanner;

public class Main {
    static int[] countdown(int n) {
        int[] xs = new int[n];
        for (int i = 0; i < n; i++) xs[i] = n - i;
        return xs;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        for (int x : countdown(in.nextInt())) System.out.print(x + " ");
        System.out.println();
    }
}
`,
  raised: prog`
import java.util.Scanner;

public class Main {
    static int[] raised(int[] marks) {
        int[] fresh = new int[marks.length];
        for (int i = 0; i < marks.length; i++) fresh[i] = marks[i] + 10;
        return fresh;
    }

    static void show(int[] xs) {
        for (int x : xs) System.out.print(x + " ");
        System.out.println();
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int[] marks = new int[in.nextInt()];
        for (int i = 0; i < marks.length; i++) marks[i] = in.nextInt();
        int[] fresh = raised(marks);
        show(marks);
        show(fresh);
    }
}
`,
  fits: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int stack = in.nextInt(), frame = in.nextInt(), calls = in.nextInt();
        int fit = stack / frame;
        System.out.println(fit);
        System.out.println(calls <= fit ? "fits" : "too deep");
    }
}
`,
}
export default solutions
