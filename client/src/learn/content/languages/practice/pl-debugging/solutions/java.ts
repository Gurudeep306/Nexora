import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  weeks: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int total = 0;
        int days = 0;
        while (in.hasNextInt()) {
            int steps = in.nextInt();
            total += steps;
            days++;
            if (days == 7) {
                System.out.println(total);
                total = 0;
                days = 0;
            }
        }
        if (days > 0) {
            System.out.println(total);
        }
    }
}
`,
  order: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static boolean inOrder(List<Integer> xs) {
        boolean ok = true;
        for (int i = 1; i < xs.size(); i++) {
            if (xs.get(i) < xs.get(i - 1)) {
                ok = false;
            }
        }
        return ok;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> row = new ArrayList<>();
        while (in.hasNextInt()) row.add(in.nextInt());
        System.out.println(inOrder(row) ? "yes" : "no");
    }
}
`,
  votes: prog`
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Map<String, Integer> counts = new LinkedHashMap<>();    // in the order of their first vote
        while (in.hasNext()) {
            counts.merge(in.next(), 1, Integer::sum);
        }

        String best = "";
        int most = 0;
        for (String name : counts.keySet()) {
            if (counts.get(name) > most) {
                best = name;
                most = counts.get(name);
            }
        }
        System.out.println(best + " " + counts.get(best));
    }
}
`,
  middle: prog`
import java.util.Scanner;

public class Main {
    static int middle(int a, int b, int c) {
        if (a <= b && b <= c) return b;
        if (a <= c && c <= b) return c;
        if (b <= a && a <= c) return a;
        if (b <= c && c <= a) return c;
        if (c <= a && a <= b) return a;
        return b;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(middle(in.nextInt(), in.nextInt(), in.nextInt()));
    }
}
`,
}
export default solutions
