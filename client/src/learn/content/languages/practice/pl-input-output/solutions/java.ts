import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'price-tag': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String item = in.nextLine();

        int price = in.nextInt();
        System.out.println(item + " costs " + price + " rupees");
    }
}
`,
  date: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int day = in.nextInt();
        int month = in.nextInt();
        int year = in.nextInt();
        System.out.println(day + "/" + month + "/" + year);
    }
}
`,
  plates: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String dish = in.nextLine();

        double price = in.nextDouble();
        double plates = in.nextDouble();
        System.out.printf("%s: %.2f%n", dish, price * plates);
    }
}
`,
  tickets: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int tickets = in.nextInt();
        int price = in.nextInt();
        in.nextLine();
        String name = in.nextLine();
        System.out.println(name);
        System.out.printf("Total:%7d%n", tickets * price);
    }
}
`,
}
export default solutions
