import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  apples: prog`
public class Main {
    public static void main(String[] args) {
        int apples = 7;
        System.out.println(apples);
        apples = apples + 5;
        System.out.println(apples);
    }
}
`,
  rotate: prog`
public class Main {
    public static void main(String[] args) {
        int a = 1;
        int b = 2;
        int c = 3;
        int temp = a;
        a = b;
        b = c;
        c = temp;
        System.out.println(a + " " + b + " " + c);
    }
}
`,
  'half-rupee': prog`
public class Main {
    public static void main(String[] args) {
        double price = 99.5;
        System.out.println(price);
    }
}
`,
  'bigger-bus': prog`
public class Main {
    public static void main(String[] args) {
        final int SEATS = 50;
        System.out.println(SEATS);
        System.out.println(SEATS * 2);
        System.out.println(SEATS * 7);
    }
}
`,
  room: prog`
public class Main {
    public static void main(String[] args) {
        int length = 12;
        int width = 5;
        System.out.println(length * width);
        System.out.println(2 * (length + width));
    }
}
`,
}
export default solutions
