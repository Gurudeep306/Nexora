import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    rounds: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int rounds(int n) {
        return n;   // your code here
    }

    public static void main(String[] args) {
        // This part reads n.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        System.out.println(rounds(n));
    }
}
`,
      idiom: '`(n + 1) / 2` is how whole division rounds up. You will use it for pages, buses and boxes.',
    },
    brackets: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static void draw(int n) {
        // your code here
    }

    public static void main(String[] args) {
        // This part reads n.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        draw(n);
        System.out.println();
    }
}
`,
      idiom: 'What stands before the call happens on the way in, what stands after it on the way out.',
    },
    mirror: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static boolean same(String word, int left, int right) {
        return left == right; // your code here
    }

    public static void main(String[] args) {
        // This part reads word.
        Scanner in = new Scanner(System.in);
        String word = in.next();

        System.out.println(same(word, 0, word.length() - 1) ? "yes" : "no");
    }
}
`,
      idiom: 'Without recursion: turn the word round with `new StringBuilder(word).reverse()` and compare.',
    },
    'exact-change': {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static boolean canPay(List<Integer> notes, int i, int price) {
        return i == notes.size() || price == 0;   // your code here
    }

    public static void main(String[] args) {
        // This part reads price and notes.
        Scanner in = new Scanner(System.in);
        int price = in.nextInt();
        List<Integer> notes = new ArrayList<>();
        while (in.hasNextInt()) notes.add(in.nextInt());

        boolean paid = canPay(notes, 0, price);
        System.out.println(paid ? "yes" : "no");
    }
}
`,
      idiom: 'This is the subset sum problem. Every further note can double the number of choices.',
    },
  },
}
export default pack
