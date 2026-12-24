import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  rounds: prog`
import java.util.Scanner;

public class Main {
    static int rounds(int n) {
        if (n <= 1) {
            return 0;
        }
        return 1 + rounds((n + 1) / 2);
    }

    public static void main(String[] args) {
        // This part reads n.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        System.out.println(rounds(n));
    }
}
`,
  brackets: prog`
import java.util.Scanner;

public class Main {
    static void draw(int n) {
        if (n == 0) {
            return;
        }
        System.out.print("(");
        draw(n - 1);
        System.out.print(")");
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
  mirror: prog`
import java.util.Scanner;

public class Main {
    static boolean same(String word, int left, int right) {
        if (left >= right) {
            return true;
        }
        return word.charAt(left) == word.charAt(right) && same(word, left + 1, right - 1);
    }

    public static void main(String[] args) {
        // This part reads word.
        Scanner in = new Scanner(System.in);
        String word = in.next();

        System.out.println(same(word, 0, word.length() - 1) ? "yes" : "no");
    }
}
`,
  'exact-change': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static boolean canPay(List<Integer> notes, int i, int price) {
        if (price == 0) {
            return true;
        }
        if (i == notes.size() || price < 0) {
            return false;
        }
        return canPay(notes, i + 1, price - notes.get(i)) || canPay(notes, i + 1, price);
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
}
export default solutions
