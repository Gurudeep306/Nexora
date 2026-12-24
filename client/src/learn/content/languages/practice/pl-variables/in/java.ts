import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    bus: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads people, off and on.
        Scanner in = new Scanner(System.in);
        int people = in.nextInt();
        int off = in.nextInt();
        int on = in.nextInt();

        // your code here
    }
}
`,
      idiom: '`people -= off;` and `people += on;` say the same with less typing.',
    },
    delivery: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads price.
        Scanner in = new Scanner(System.in);
        int price = in.nextInt();

        // your code here
    }
}
`,
      idiom: 'For the whole class it stands outside `main`: `static final int DELIVERY = 40;`.',
    },
    six: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads runs and wickets.
        Scanner in = new Scanner(System.in);
        int runs = in.nextInt();
        int wickets = in.nextInt();

        System.out.println("Score: " + runs + "/" + wickets);
    }
}
`,
      idiom: '`runs += 6;` is the short form that everyone writes.',
    },
    'last-two': {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a and b.
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();

        // your code here
    }
}
`,
      idiom: 'Lines that repeat three times are waiting for a loop. That stop comes soon.',
    },
  },
}
export default pack
