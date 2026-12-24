import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  sum: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int count = in.nextInt();
        int total = 0;
        int bad = 0;
        for (int i = 0; i < count; i++) {
            String word = in.next();
            try {
                total += Integer.parseInt(word);
            } catch (NumberFormatException e) {
                bad++;
            }
        }
        System.out.println(total + " " + bad);
    }
}
`,
  order: prog`
import java.util.Map;
import java.util.Scanner;

public class Main {
    static final Map<String, Integer> MENU = Map.of("tea", 20, "milk", 30);

    static int price(String item) {
        if (!MENU.containsKey(item)) throw new IllegalArgumentException("not on the menu");
        return MENU.get(item);
    }

    static int total(String[] items) {
        int result = 0;
        for (String item : items) result += price(item);
        return result;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String[] items = new String[in.nextInt()];
        for (int i = 0; i < items.length; i++) items[i] = in.next();
        try {
            System.out.println(total(items));
        } catch (IllegalArgumentException e) {
            System.out.println("no bill");
        }
    }
}
`,
  withdraw: prog`
import java.util.Scanner;

public class Main {
    static int balance = 100;

    static int take(int n) {
        if (n <= 0 || n > balance) throw new IllegalArgumentException("refused");
        balance -= n;
        return balance;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int count = in.nextInt();
        for (int i = 0; i < count; i++) {
            try {
                System.out.println(take(in.nextInt()));
            } catch (IllegalArgumentException e) {
                System.out.println(e.getMessage());
            }
        }
    }
}
`,
  average: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int words = in.nextInt();
        int total = 0;
        int count = 0;
        int skipped = 0;
        for (int i = 0; i < words; i++) {
            String word = in.next();
            try {
                total += Integer.parseInt(word);
                count++;
            } catch (NumberFormatException e) {
                skipped++;
            }
        }
        if (count == 0) System.out.println("no marks");
        else System.out.println(total / count + " " + skipped);
    }
}
`,
}
export default solutions
