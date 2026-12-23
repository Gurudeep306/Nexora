import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'both-free': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a and b.
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();

        System.out.println(a & b);
    }
}
`,
  press: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads lamps.
        Scanner in = new Scanner(System.in);
        int lamps = in.nextInt();

        System.out.println(lamps ^ 4);
    }
}
`,
  boxes: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads n and k.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int k = in.nextInt();

        int box = 1 << k;
        System.out.println(n / box + " " + n % box);
    }
}
`,
  'red-blue': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads colour.
        Scanner in = new Scanner(System.in);
        int colour = in.nextInt();

        int red = colour >> 16 & 255;
        int green = colour >> 8 & 255;
        int blue = colour & 255;
        System.out.println(blue << 16 | green << 8 | red);
    }
}
`,
}
export default solutions
