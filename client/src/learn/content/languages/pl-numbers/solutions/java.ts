import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  century: prog`
public class Main {
    public static void main(String[] args) {
        long seconds = 36500L * 24 * 60 * 60;
        System.out.println(seconds);
    }
}
`,
  hours: prog`
public class Main {
    public static void main(String[] args) {
        int minutes = 500;
        System.out.println(minutes / 60 + " " + minutes % 60);
    }
}
`,
  average: prog`
public class Main {
    public static void main(String[] args) {
        double a = 70.0;
        double b = 85.0;
        double c = 92.0;
        System.out.printf("%.1f%n", (a + b + c) / 3);
    }
}
`,
  'two-orders': prog`
public class Main {
    public static void main(String[] args) {
        int price = 40;
        int delivery = 25;
        System.out.println((price * 3 + delivery) * 2);
    }
}
`,
  percent: prog`
public class Main {
    public static void main(String[] args) {
        int right = 45;
        int total = 60;
        System.out.println(right * 100 / total);
    }
}
`,
}
export default solutions
