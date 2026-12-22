import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  add: prog`
import java.util.Scanner;

public class Main {
    static int total = 0;

    static void add(int n) {
        total += n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) add(in.nextInt());
        System.out.println(total);
    }
}
`,
  best: prog`
import java.util.Scanner;

public class Main {
    static int best = 0;

    static void look(int n) {
        if (n > best) best = n;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) look(in.nextInt());
        System.out.println(best);
    }
}
`,
  highest: prog`
import java.util.Scanner;

public class Main {
    static int top = 0;

    static int highest(int n) {
        if (n > top) top = n;
        return top;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) System.out.println(highest(in.nextInt()));
    }
}
`,
}
export default solutions
