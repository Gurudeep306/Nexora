import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    'number-rows': {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads n.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        // your code here
    }
}
`,
      idiom: '`String.valueOf(r).repeat(r)` makes the row in one step.',
    },
    cross: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads n.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        // your code here
    }
}
`,
      idiom: 'Counting from 0, the second diagonal is `r + c == n - 1`. Check a corner by hand and you know which.',
    },
    bars: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads sold.
        Scanner in = new Scanner(System.in);
        List<Integer> sold = new ArrayList<>();
        while (in.hasNextInt()) sold.add(in.nextInt());

        // your code here
    }
}
`,
      idiom: '`"*".repeat(books)` takes the place of the inner loop.',
    },
    calendar: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads first and days.
        Scanner in = new Scanner(System.in);
        int first = in.nextInt();
        int days = in.nextInt();

        // your code here
    }
}
`,
      idiom: '`" ".repeat(3 * (first - 1))` makes all the empty places at once.',
    },
  },
}
export default pack
