import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  pool: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads hour.
        Scanner in = new Scanner(System.in);
        int hour = in.nextInt();

        boolean open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);
        System.out.println(open ? "yes" : "no");
    }
}
`,
  ride: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads height, age and parent.
        Scanner in = new Scanner(System.in);
        int height = in.nextInt();
        int age = in.nextInt();
        int parent = in.nextInt();

        boolean may = (height >= 120 || parent == 1) && age >= 4;
        System.out.println(may ? "yes" : "no");
    }
}
`,
  sweets: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads sweets and children.
        Scanner in = new Scanner(System.in);
        int sweets = in.nextInt();
        int children = in.nextInt();

        boolean fair = children > 0 && sweets % children == 0;
        System.out.println(fair ? "yes" : "no");
    }
}
`,
  meetings: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads start1, end1, start2 and end2.
        Scanner in = new Scanner(System.in);
        int start1 = in.nextInt();
        int end1 = in.nextInt();
        int start2 = in.nextInt();
        int end2 = in.nextInt();

        boolean overlap = start1 < end2 && start2 < end1;
        System.out.println(overlap ? "yes" : "no");
    }
}
`,
}
export default solutions
