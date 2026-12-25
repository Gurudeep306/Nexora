import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    joined: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static List<Integer> joined(List<Integer> a, List<Integer> b) {
        return a; // your code here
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
      idiom: '`new ArrayList<>(a)` copies the list. `addAll(b)` puts all of b behind it.',
    },
    photos: {
      starter: prog`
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
            // your code here
        }

        for (int[] photo : photos) {
            System.out.println(photo[0] + " " + photo[1] + " " + photo[2]);
        }
    }
}
`,
      idiom: '`photos.add(boxes.clone())` copies the array in one step.',
    },
    highest: {
      starter: prog`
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
        // your code here
        System.out.println(String.join(" ", best));
    }
}
`,
      idiom: '`List.copyOf(stack)` also makes a copy, one that nobody can change any more.',
    },
    named: {
      starter: prog`
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Scanner;
import java.util.Set;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> holds = new HashMap<>();    // name -> number of its block

        // your code here
        // This part reads line by line: x is the name to change, y is new, none or a name.
        Scanner in = new Scanner(System.in);
        while (in.hasNext()) {
            String x = in.next();
            String y = in.next();
            holds.put(x, 0);
        }

        Set<Integer> alive = new HashSet<>();    // and here
        System.out.println(alive.size());
    }
}
`,
      idiom: 'The garbage collector asks the same question: which objects can still be reached? The rest may go.',
    },
  },
}
export default pack
