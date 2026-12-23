import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    'last-empty': {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads customers.
        Scanner in = new Scanner(System.in);
        List<Integer> customers = new ArrayList<>();
        while (in.hasNextInt()) customers.add(in.nextInt());

        // your code here
    }
}
`,
      idiom: 'The library can search from the end: `customers.lastIndexOf(0) + 1` is the whole answer.',
    },
    cinema: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static int inside = 0;

    static void enter() {
        // your code here
    }

    static void leave() {
        // your code here
    }

    public static void main(String[] args) {
        // This part reads moves.
        Scanner in = new Scanner(System.in);
        List<Integer> moves = new ArrayList<>();
        while (in.hasNextInt()) moves.add(in.nextInt());

        for (int move : moves) {
            if (move == 1) {
                enter();
            } else {
                leave();
            }
        }
        System.out.println(inside);
    }
}
`,
      idiom: 'Two functions that share data are the start of a class: the counter and its functions in one place.',
    },
    'best-week': {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads weeks and km.
        Scanner in = new Scanner(System.in);
        int weeks = in.nextInt();
        List<Integer> km = new ArrayList<>();
        while (in.hasNextInt()) km.add(in.nextInt());

        // your code here
    }
}
`,
      idiom: "Make each name in the smallest block that needs it. Then `sum` can't carry anything over.",
    },
    bell: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static boolean ring(int now) {
        return now >= 0;   // your code here
    }

    public static void main(String[] args) {
        // This part reads presses.
        Scanner in = new Scanner(System.in);
        List<Integer> presses = new ArrayList<>();
        while (in.hasNextInt()) presses.add(in.nextInt());

        int rings = 0;
        for (int now : presses) {
            if (ring(now)) {
                rings++;
            }
        }
        System.out.println(rings);
    }
}
`,
      idiom: 'A class for the bell would keep `last` as a field. Then two doors can have two bells.',
    },
  },
}
export default pack
