import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    weeks: {
      starter: prog`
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
                days = 0;
            }
        }
        if (days > 0) {
            System.out.println(total);
        }
    }
}
`,
      idiom: 'A breakpoint in the editor can have a condition, such as `days == 7`. Then it stops once a week.',
    },
    order: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static boolean inOrder(List<Integer> xs) {
        boolean ok = true;
        for (int i = 1; i < xs.size(); i++) {
            ok = xs.get(i) >= xs.get(i - 1);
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
      idiom: '`return false;` right inside the loop does it too, and needs no `ok`.',
    },
    votes: {
      starter: prog`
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
            }
        }
        System.out.println(best + " " + counts.get(best));
    }
}
`,
      idiom: 'A `HashMap` would forget who came first, and the tie would be decided by luck.',
    },
    middle: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int middle(int a, int b, int c) {
        if (a <= b && b <= c) return b;
        if (a <= c && c <= b) return c;
        if (b <= a && a <= c) return a;
        if (b <= c && c <= a) return b;
        if (c <= a && a <= b) return a;
        return c;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(middle(in.nextInt(), in.nextInt(), in.nextInt()));
    }
}
`,
      idiom: 'No branch at all: `Math.max(Math.min(a, b), Math.min(Math.max(a, b), c))`.',
    },
  },
}
export default pack
