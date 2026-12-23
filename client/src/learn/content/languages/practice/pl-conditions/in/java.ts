import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    pool: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads hour.
        Scanner in = new Scanner(System.in);
        int hour = in.nextInt();

        boolean open = false;   // change this
        System.out.println(open ? "yes" : "no");
    }
}
`,
      idiom: "`&&` goes before `||`, so the brackets aren't needed. Readers are glad of them.",
    },
    ride: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads height, age and parent.
        Scanner in = new Scanner(System.in);
        int height = in.nextInt();
        int age = in.nextInt();
        int parent = in.nextInt();

        boolean may = false;   // change this
        System.out.println(may ? "yes" : "no");
    }
}
`,
      idiom: 'Java wants a real question: `parent == 1`, never `parent` alone.',
    },
    sweets: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads sweets and children.
        Scanner in = new Scanner(System.in);
        int sweets = in.nextInt();
        int children = in.nextInt();

        boolean fair = false;   // change this
        System.out.println(fair ? "yes" : "no");
    }
}
`,
      idiom: 'Without the guard Java stops with an `ArithmeticException`.',
    },
    meetings: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads start1, end1, start2 and end2.
        Scanner in = new Scanner(System.in);
        int start1 = in.nextInt();
        int end1 = in.nextInt();
        int start2 = in.nextInt();
        int end2 = in.nextInt();

        boolean overlap = false;   // change this
        System.out.println(overlap ? "yes" : "no");
    }
}
`,
      idiom: 'This one line sits in every calendar app: each starts before the other ends.',
    },
  },
}
export default pack
