import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  doubling: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int goal = new Scanner(System.in).nextInt();
        int money = 1;
        int days = 0;
        while (money < goal) {
            money *= 2;
            days++;
        }
        System.out.println(days);
    }
}
`,
  table: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int i = 1; i <= 5; i++) {
            System.out.println(n * i);
        }
    }
}
`,
  above: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> temps = new ArrayList<>();
        while (in.hasNextInt()) temps.add(in.nextInt());
        for (int t : temps) {
            if (t > 30) System.out.println(t);
        }
    }
}
`,
  'first-negative': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> xs = new ArrayList<>();
        while (in.hasNextInt()) xs.add(in.nextInt());
        int at = -1;
        for (int i = 0; i < xs.size(); i++) {
            if (xs.get(i) < 0) {
                at = i;
                break;
            }
        }
        if (at >= 0) System.out.println(at);
        else System.out.println("none");
    }
}
`,
  streak: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> days = new ArrayList<>();
        while (in.hasNextInt()) days.add(in.nextInt());
        int now = 0;
        int best = 0;
        for (int d : days) {
            if (d == 1) now++;
            else now = 0;
            if (now > best) best = now;
        }
        System.out.println(best);
    }
}
`,
}
export default solutions
