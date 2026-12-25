import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  bus: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads people, off and on.
        Scanner in = new Scanner(System.in);
        int people = in.nextInt();
        int off = in.nextInt();
        int on = in.nextInt();

        people = people - off;
        System.out.println(people);
        people = people + on;
        System.out.println(people);
    }
}
`,
  delivery: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads price.
        Scanner in = new Scanner(System.in);
        int price = in.nextInt();

        final int DELIVERY = 40;
        int one = price + DELIVERY;
        System.out.println(one);
        System.out.println(one + one);
    }
}
`,
  six: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads runs and wickets.
        Scanner in = new Scanner(System.in);
        int runs = in.nextInt();
        int wickets = in.nextInt();

        System.out.println("Before:\t" + runs + "/" + wickets);
        runs = runs + 6;
        System.out.println("After:\t" + runs + "/" + wickets);
    }
}
`,
  'last-two': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a and b.
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();

        int sum = a + b;
        System.out.println(sum);
        a = b;
        b = sum;
        sum = a + b;
        System.out.println(sum);
        a = b;
        b = sum;
        sum = a + b;
        System.out.println(sum);
    }
}
`,
}
export default solutions
