import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  joined: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static List<Integer> joined(List<Integer> a, List<Integer> b) {
        List<Integer> fresh = new ArrayList<>(a);
        for (int x : b) {
            fresh.add(x);
        }
        return fresh;
    }

    public static void main(String[] args) {
        // This part reads the two lists.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int m = in.nextInt();
        List<Integer> a = new ArrayList<>();
        List<Integer> b = new ArrayList<>();
        for (int i = 0; i < n; i++) a.add(in.nextInt());
        for (int i = 0; i < m; i++) b.add(in.nextInt());

        List<Integer> fresh = joined(a, b);
        for (List<Integer> list : List.of(a, b, fresh)) {
            for (int x : list) System.out.print(x + " ");
            System.out.println();
        }
    }
}
`,
  photos: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int[] boxes = {0, 0, 0};
        List<int[]> photos = new ArrayList<>();

        // This part reads one box after the other.
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) {
            int box = in.nextInt();
            boxes[box - 1]++;
            int[] photo = new int[3];
            for (int i = 0; i < 3; i++) {
                photo[i] = boxes[i];
            }
            photos.add(photo);
        }

        for (int[] photo : photos) {
            System.out.println(photo[0] + " " + photo[1] + " " + photo[2]);
        }
    }
}
`,
  highest: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads the log.
        Scanner in = new Scanner(System.in);
        List<String> log = new ArrayList<>();
        while (in.hasNext()) log.add(in.next());

        List<String> best = new ArrayList<>();
        List<String> stack = new ArrayList<>();
        for (String word : log) {
            if (word.equals("-")) {
                stack.remove(stack.size() - 1);
            } else {
                stack.add(word);
                if (stack.size() > best.size()) {
                    best = new ArrayList<>(stack);
                }
            }
        }
        System.out.println(String.join(" ", best));
    }
}
`,
  named: prog`
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Scanner;
import java.util.Set;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> holds = new HashMap<>();    // name -> number of its block

        int made = 0;
        // This part reads line by line: x is the name to change, y is new, none or a name.
        Scanner in = new Scanner(System.in);
        while (in.hasNext()) {
            String x = in.next();
            String y = in.next();
            if (y.equals("new")) {
                made++;
                holds.put(x, made);
            } else if (y.equals("none") || !holds.containsKey(y)) {
                holds.remove(x);
            } else {
                holds.put(x, holds.get(y));
            }
        }

        Set<Integer> alive = new HashSet<>(holds.values());
        System.out.println(alive.size());
    }
}
`,
}
export default solutions
