import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  twice: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads d.
        Scanner in = new Scanner(System.in);
        char d = in.next().charAt(0);

        System.out.println((d - '0') * 2);
    }
}
`,
  room: prog`
import java.nio.charset.StandardCharsets;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads s.
        Scanner in = new Scanner(System.in);
        String s = in.nextLine();

        int left = 20 - s.getBytes(StandardCharsets.UTF_8).length;
        System.out.println(s + " " + left);
    }
}
`,
  quoted: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads name.
        Scanner in = new Scanner(System.in);
        String name = in.nextLine();

        System.out.println("\"C:\\" + name + "\"");
    }
}
`,
  report: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads name, right and total.
        Scanner in = new Scanner(System.in);
        String name = in.next();
        int right = in.nextInt();
        int total = in.nextInt();

        System.out.println(name + " scored " + right + " of " + total);
    }
}
`,
  hat: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads s.
        Scanner in = new Scanner(System.in);
        String s = in.nextLine();

        System.out.println("h" + s.substring(1));
    }
}
`,
}
export default solutions
