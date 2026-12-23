import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  share: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        int hour = in.nextInt();
        int shift = in.nextInt();
        System.out.println("each " + a / b);
        System.out.printf("exact %.1f%n", (double) a / b);
        System.out.println("clock " + Math.floorMod(hour + shift, 24));
    }
}
`,
  marks: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int[] marks = new int[4];
        for (int i = 0; i < 4; i++) marks[i] = in.nextInt();
        int[] ranked = marks.clone();
        Arrays.sort(ranked);
        System.out.println("first " + marks[0]);
        System.out.printf("middle %.1f%n", (ranked[1] + ranked[2]) / 2.0);
        System.out.println("highest " + ranked[3]);
    }
}
`,
  words: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String a = in.next();
        String b = in.next();
        System.out.println("same " + (a.equals(b) ? "yes" : "no"));
        System.out.println("letters " + a.length());
    }
}
`,
  stock: prog`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Map<String, Integer> stock = new HashMap<>();
        while (in.hasNext()) {
            String command = in.next();
            String name = in.next();
            if (command.equals("put")) {
                stock.put(name, in.nextInt());
            } else if (stock.containsKey(name)) {
                System.out.println(stock.get(name));
            } else {
                System.out.println("none");
            }
        }
    }
}
`,
}
export default solutions
