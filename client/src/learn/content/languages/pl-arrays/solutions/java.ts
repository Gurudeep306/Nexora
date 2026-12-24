import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  backwards: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> xs = new ArrayList<>();
        while (in.hasNextInt()) xs.add(in.nextInt());
        for (int i = xs.size() - 1; i >= 0; i--) {
            System.out.println(xs.get(i));
        }
    }
}
`,
  lookup: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int i = in.nextInt();
        List<Integer> xs = new ArrayList<>();
        while (in.hasNextInt()) xs.add(in.nextInt());
        if (i >= 0 && i < xs.size()) {
            System.out.println(xs.get(i));
        } else {
            System.out.println("none");
        }
    }
}
`,
  undo: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> xs = new ArrayList<>();
        while (in.hasNextInt()) xs.add(in.nextInt());
        List<Integer> kept = new ArrayList<>();
        for (int x : xs) {
            if (x != 0) {
                kept.add(x);
            } else if (!kept.isEmpty()) {
                kept.removeLast();
            }
        }
        for (int x : kept) {
            System.out.println(x);
        }
    }
}
`,
  room: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        int capacity = 4;
        while (capacity < n) {
            capacity *= 2;
        }
        System.out.println(capacity);
    }
}
`,
}
export default solutions
