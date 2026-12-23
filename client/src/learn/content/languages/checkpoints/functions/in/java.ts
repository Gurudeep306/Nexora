import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'java',
  starter: prog`
import java.util.Scanner;

public class Main {
    static int energy(int units) {
        return 0;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int units = in.nextInt();

        System.out.println("Energy: " + energy(units));
    }
}
`,
  idioms: {
    energy: 'With a `return` in every case, no `else` is needed.',
    total: 'Texts are compared with `equals`: `kind.equals("shop")`.',
    late: 'Two lines are enough: the simplest case, and one month plus the rest.',
    offer: '`Main::hundredOff` hands over the function itself. `applyAsInt` calls it.',
    tiles: 'A short function like this fits on one line: `return b == 0 ? a : tile(b, a % b);`.',
    repair: 'A list that is handed over is the caller’s own list, so `set` is enough.',
  },
  tasks: {
    tiles: { starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int w = in.nextInt();
        int h = in.nextInt();

        System.out.println(w + " " + h);
    }
}
` },
    repair: { starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> readings = new ArrayList<>();
        while (in.hasNextInt()) readings.add(in.nextInt());

        for (int x : readings) System.out.print(x + " ");
        System.out.println();
    }
}
` },
  },
  questions: {
    inner: { top: 'static int twice(int n) { return n * 2; }\nstatic int more(int n) { return n + 1; }', code: 'System.out.println({=f}({=g}({=n})));' },
    fresh: { top: 'static int add(int n) {\n    int total = 0;\n    total += n;\n    return total;\n}', code: 'add({=a});\nSystem.out.println(add({=b}));' },
    steps: { top: 'static int f(int n) {\n    if (n == 0) return 0;\n    return n + f(n - 2);\n}', code: 'System.out.println(f({=n}));' },
    lost: { top: 'static int addTax(int p) { return p + 18; }', code: 'int price = {=p};\naddTax(price);\nSystem.out.println(price);', line: 4, fix: 'price = addTax(price);', why: 'The function hands the new price back, but nobody keeps it. `price` is still {=p}.' },
    twice: { top: 'static int doubleIt(int n) { return n * 2; }\nstatic int again(IntUnaryOperator f, int n) {\n    return f.applyAsInt(f.applyAsInt(n));\n}', code: 'System.out.println(again(Main::doubleIt, {=n}));' },
    leave: { top: 'static int size(int n) {\n    if (n > 10) return 1;\n    if (n > 5) return 2;\n    return 3;\n}', code: 'System.out.println(size({=a}) + size({=b}));' },
    shared: { top: 'static void fix(int[] xs) { xs[0] = {=k}; }', code: 'int[] nums = {{=a}, {=b}};\nfix(nums);\nSystem.out.println(nums[0] + nums[1]);' },
    end: { top: 'static int upTo(int n) {\n    if (n == 0) return 1;\n    return n + upTo(n - 1);\n}', code: 'System.out.println(upTo({=n}));', line: 2, fix: '    if (n == 0) return 0;', why: 'The last call adds a 1 that belongs to nobody. The sum of no numbers is 0.' },
    'same-name': { top: 'static int twice(int x) { return x * 2; }', code: 'int x = {=x};\nSystem.out.println(twice({=a}) + x);' },
    counters: { top: 'static IntSupplier make() {\n    int[] count = {0};\n    return () -> count[0] += {=k};\n}', code: 'IntSupplier a = make();\nIntSupplier b = make();\na.getAsInt();\na.getAsInt();\nSystem.out.println(a.getAsInt() + " " + b.getAsInt());' },
  },
}
export default pack
