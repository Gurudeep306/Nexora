import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  pump: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads level.
        Scanner in = new Scanner(System.in);
        int level = in.nextInt();

        if (level < 20) {
            System.out.println("pump on");
        } else if (level > 90) {
            System.out.println("pump off");
        } else {
            System.out.println("wait");
        }
    }
}
`,
  month: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads month.
        Scanner in = new Scanner(System.in);
        int month = in.nextInt();

        if (month < 1 || month > 12) {
            System.out.println("no such month");
        } else if (month == 2) {
            System.out.println("28");
        } else if (month == 4 || month == 6 || month == 9 || month == 11) {
            System.out.println("30");
        } else {
            System.out.println("31");
        }
    }
}
`,
  'last-bus': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads hour and minute.
        Scanner in = new Scanner(System.in);
        int hour = in.nextInt();
        int minute = in.nextInt();

        int left = 21 * 60 + 30 - (hour * 60 + minute);
        if (left > 0) {
            System.out.println(left);
        } else if (left == 0) {
            System.out.println("now");
        } else {
            System.out.println("gone");
        }
    }
}
`,
  'ride-home': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads km.
        Scanner in = new Scanner(System.in);
        int km = in.nextInt();

        int autoPrice = 25 * km;
        int taxi = 50;
        if (km > 4) {
            taxi += 12 * (km - 4);
        }
        if (autoPrice < taxi) {
            System.out.println("auto " + autoPrice);
        } else if (taxi < autoPrice) {
            System.out.println("taxi " + taxi);
        } else {
            System.out.println("same " + taxi);
        }
    }
}
`,
}
export default solutions
