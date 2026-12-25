import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/java'

const slips: PackSlips = {
  twice: {
    code: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads d.
        Scanner in = new Scanner(System.in);
        char d = in.next().charAt(0);

        System.out.println(2 * d);
    }
}
`,
    once: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads d.
        Scanner in = new Scanner(System.in);
        char d = in.next().charAt(0);

        System.out.println(d - '0');
    }
}
`,
  },
  room: {
    letters: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads s.
        Scanner in = new Scanner(System.in);
        String s = in.nextLine();

        int left = 20 - s.length();
        System.out.println(s + " " + left);
    }
}
`,
    used: prog`
import java.nio.charset.StandardCharsets;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads s.
        Scanner in = new Scanner(System.in);
        String s = in.nextLine();

        int left = s.getBytes(StandardCharsets.UTF_8).length;
        System.out.println(s + " " + left);
    }
}
`,
    below: prog`
import java.nio.charset.StandardCharsets;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads s.
        Scanner in = new Scanner(System.in);
        String s = in.nextLine();

        int left = s.getBytes(StandardCharsets.UTF_8).length - 20;
        System.out.println(s + " " + left);
    }
}
`,
  },
  quoted: {
    bare: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads name.
        Scanner in = new Scanner(System.in);
        String name = in.nextLine();

        System.out.println("C:\\" + name);
    }
}
`,
    joined: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads name.
        Scanner in = new Scanner(System.in);
        String name = in.nextLine();

        System.out.println("\"C:" + name + "\"");
    }
}
`,
    slash: swap(solutions.quoted, ['C:\\\\', 'C:/']),
    two: swap(solutions.quoted, ['C:\\\\', 'C:\\\\\\\\']),
  },
  report: {
    glued: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads name, right and total.
        Scanner in = new Scanner(System.in);
        String name = in.next();
        int right = in.nextInt();
        int total = in.nextInt();

        System.out.println(name + "scored" + right + "of" + total);
    }
}
`,
    swapped: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads name, right and total.
        Scanner in = new Scanner(System.in);
        String name = in.next();
        int right = in.nextInt();
        int total = in.nextInt();

        System.out.println(name + " scored " + total + " of " + right);
    }
}
`,
  },
  hat: {
    kept: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads s.
        Scanner in = new Scanner(System.in);
        String s = in.nextLine();

        System.out.println("h" + s);
    }
}
`,
    second: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads s.
        Scanner in = new Scanner(System.in);
        String s = in.nextLine();

        System.out.println(s.substring(0, 1) + "h" + s.substring(2));
    }
}
`,
  },
}
export default slips
