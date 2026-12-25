import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const MAIN = '    public static void main('
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/    }\n}\n$/, () => lines + '    }\n}\n')
const energy = prog`
import java.util.Scanner;

public class Main {
    static int energy(int units) {
        if (units <= 100) return units * 3;
        if (units <= 300) return 300 + (units - 100) * 5;
        return 1300 + (units - 300) * 8;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int units = in.nextInt();

        System.out.println("Energy: " + energy(units));
    }
}
`
const total = more(
  swap(energy, [MAIN, `    static int fixed(String kind) {
        if (kind.equals("shop")) return 120;
        return 50;
    }

${MAIN}`], ['int units = in.nextInt();\n', 'int units = in.nextInt();\n        String kind = in.next();\n']),
  `        int total = energy(units) + fixed(kind);
        System.out.println("Fixed: " + fixed(kind));
        System.out.println("Total: " + total);
`,
)
const late = more(
  swap(total, [MAIN, `    static int late(int amount, int months) {
        if (months == 0) return amount;
        return late(amount + amount * 2 / 100, months - 1);
    }

${MAIN}`], ['String kind = in.next();\n', 'String kind = in.next();\n        int months = in.nextInt();\n']),
  `        int amount = late(total, months);
        System.out.println("After " + months + " months: " + amount);
`,
)
const offer = more(
  swap(late, ['import java.util.Scanner;\n', 'import java.util.Scanner;\nimport java.util.function.IntUnaryOperator;\n'], [MAIN, `    static int hundredOff(int amount) { return amount - 100; }

    static int tenthOff(int amount) { return amount - amount / 10; }

    static int cheaper(int amount, IntUnaryOperator first, IntUnaryOperator second) {
        return Math.min(first.applyAsInt(amount), second.applyAsInt(amount));
    }

${MAIN}`]),
  `        System.out.println("To pay: " + cheaper(amount, Main::hundredOff, Main::tenthOff));
`,
)

const solutions: PackSolutions = {
  energy,
  total,
  late,
  offer,
  tiles: prog`
import java.util.Scanner;

public class Main {
    static int tile(int a, int b) {
        if (b == 0) return a;
        return tile(b, a % b);
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int w = in.nextInt();
        int h = in.nextInt();

        System.out.println(tile(w, h));
    }
}
`,
  repair: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static void repair(List<Integer> xs) {
        for (int i = 1; i < xs.size(); i++) {
            if (xs.get(i) == -1) xs.set(i, xs.get(i - 1));
        }
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> readings = new ArrayList<>();
        while (in.hasNextInt()) readings.add(in.nextInt());

        repair(readings);
        for (int x : readings) System.out.print(x + " ");
        System.out.println();
    }
}
`,
}
export default solutions
