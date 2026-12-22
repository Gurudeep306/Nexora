import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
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
  total: prog`
import java.util.Scanner;

public class Main {
    static long total(int n) {
        long sum = 0;
        for (int i = 1; i <= n; i++) sum += i;
        return sum;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(total(in.nextInt()));
    }
}
`,
}
export default solutions
