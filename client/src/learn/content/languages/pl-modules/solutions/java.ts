import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  bulk: prog`
import java.util.Scanner;

// ---- prices ----
class Prices {
    static int total(int price, int quantity) {
        int amount = price * quantity;
        if (quantity >= 5) amount -= 10;
        return amount;
    }
}

// ---- main ----
public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int price = in.nextInt();
        int quantity = in.nextInt();
        System.out.println(Prices.total(price, quantity));
    }
}
`,
  wallet: prog`
import java.util.Scanner;

// ---- the module ----
class Wallet {
    private static int balance = 100;

    static int take(int amount) {
        if (amount > balance) return -1;
        balance -= amount;
        return balance;
    }
}

// ---- main ----
public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) {
            System.out.println(Wallet.take(in.nextInt()));
        }
    }
}
`,
  once: prog`
import java.util.HashSet;
import java.util.Scanner;
import java.util.Set;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Set<String> loaded = new HashSet<>();
        while (in.hasNext()) {
            String name = in.next();
            if (loaded.add(name)) {        // true when it was not there yet
                System.out.println("load " + name);
            } else {
                System.out.println("keep " + name);
            }
        }
    }
}
`,
  pairs: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String[]> pairs = new ArrayList<>();
        while (in.hasNext()) pairs.add(new String[] {in.next(), in.next()});

        boolean circle = false;
        for (String[] a : pairs) {
            for (String[] b : pairs) {
                if (a[0].equals(b[1]) && a[1].equals(b[0])) circle = true;
            }
        }
        System.out.println(circle ? "circle" : "fine");
    }
}
`,
}
export default solutions
