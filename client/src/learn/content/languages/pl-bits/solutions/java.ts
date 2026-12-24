import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  lamps: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads today.
        Scanner in = new Scanner(System.in);
        int today = in.nextInt();

        int code = 0b100101;
        System.out.println(code + today);
    }
}
`,
  changed: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads before and after.
        Scanner in = new Scanner(System.in);
        int before = in.nextInt();
        int after = in.nextInt();

        System.out.println(before ^ after);
    }
}
`,
  power: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads n.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        System.out.println(1 << n);
    }
}
`,
  'switch-off': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads lights.
        Scanner in = new Scanner(System.in);
        int lights = in.nextInt();

        System.out.println(lights & ~8);
    }
}
`,
  pack: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads r, g and b.
        Scanner in = new Scanner(System.in);
        int r = in.nextInt();
        int g = in.nextInt();
        int b = in.nextInt();

        System.out.println((r << 16) | (g << 8) | b);
    }
}
`,
}
export default solutions
