import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  initials: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads first and last.
        Scanner in = new Scanner(System.in);
        String first = in.next();
        String last = in.next();

        System.out.println(first.charAt(0) + ". " + last.charAt(0) + ".");
    }
}
`,
  seat: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads row and seat.
        Scanner in = new Scanner(System.in);
        int row = in.nextInt();
        int seat = in.nextInt();

        char letter = (char) ('A' + row - 1);
        System.out.println(letter + "" + seat);
    }
}
`,
  'check-digit': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads code.
        Scanner in = new Scanner(System.in);
        String code = in.next();

        int sum = (code.charAt(0) - '0') + (code.charAt(1) - '0') + (code.charAt(2) - '0');
        System.out.println(sum % 10);
    }
}
`,
  hidden: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads code.
        Scanner in = new Scanner(System.in);
        String code = in.next();

        int n = code.length();
        System.out.println(code.substring(0, 2) + "***" + code.substring(n - 2));
    }
}
`,
}
export default solutions
