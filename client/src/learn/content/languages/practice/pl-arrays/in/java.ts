import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    hills: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads road.
        Scanner in = new Scanner(System.in);
        List<Integer> road = new ArrayList<>();
        while (in.hasNextInt()) road.add(in.nextInt());

        int hills = 0;
        // your code here
        System.out.println(hills);
    }
}
`,
      idiom: 'Compare `Integer` objects with `>` or `equals`, never with `==`: it asks whether they are the same object.',
    },
    'slot-in': {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads child and line.
        Scanner in = new Scanner(System.in);
        int child = in.nextInt();
        List<Integer> line = new ArrayList<>();
        while (in.hasNextInt()) line.add(in.nextInt());

        // your code here
        for (int height : line) System.out.print(height + " ");
        System.out.println();
    }
}
`,
      idiom: '`add(at, x)` inserts and `add(x)` goes to the end. With a list of numbers, count the arguments.',
    },
    counter: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads digits.
        Scanner in = new Scanner(System.in);
        List<Integer> digits = new ArrayList<>();
        while (in.hasNextInt()) digits.add(in.nextInt());

        // your code here
        for (int digit : digits) System.out.print(digit + " ");
        System.out.println();
    }
}
`,
      idiom: '`add(0, 1)` means: at position 0, the number 1. Position first, value second.',
    },
    'fair-cut': {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads pieces.
        Scanner in = new Scanner(System.in);
        List<Integer> pieces = new ArrayList<>();
        while (in.hasNextInt()) pieces.add(in.nextInt());

        int cut = 0;    // your code here
        System.out.println(cut > 0 ? cut : "none");
    }
}
`,
      idiom: 'The two sums are `int`, so `==` compares numbers. With `Integer` it would compare objects.',
    },
  },
}
export default pack
