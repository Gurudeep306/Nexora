import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  again: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String> words = new ArrayList<>();
        while (in.hasNext()) words.add(in.next());

        boolean answered = false;
        for (String word : words) {
            try {
                int tickets = Integer.parseInt(word);
                System.out.println(tickets + " tickets");
                answered = true;
                break;
            } catch (NumberFormatException e) {
                System.out.println("again");
            }
        }
        if (!answered) {
            System.out.println("nobody answered");
        }
    }
}
`,
  seat: prog`
import java.util.Scanner;

public class Main {
    static boolean[] taken = new boolean[6]; // taken[1] to taken[5]

    static void book(int seat) {
        if (seat < 1 || seat > 5) {
            throw new IllegalArgumentException("no such seat");
        }
        if (taken[seat]) {
            throw new IllegalArgumentException("already taken");
        }
        taken[seat] = true;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) {
            int seat = in.nextInt();
            try {
                book(seat);
                System.out.println("booked " + seat);
            } catch (IllegalArgumentException e) {
                System.out.println(e.getMessage());
            }
        }
    }
}
`,
  clock: prog`
import java.util.Scanner;

public class Main {
    static int minutes(String text) {
        int colon = text.indexOf(':');
        if (colon == -1) {
            throw new IllegalArgumentException("no colon");
        }
        int h = Integer.parseInt(text.substring(0, colon));
        int m = Integer.parseInt(text.substring(colon + 1));
        if (h < 0 || h > 23 || m < 0 || m > 59) {
            throw new IllegalArgumentException("not on the clock");
        }
        return h * 60 + m;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNext()) {
            try {
                System.out.println(minutes(in.next()));
            } catch (IllegalArgumentException e) {
                System.out.println("no time");
            }
        }
    }
}
`,
  group: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int box = 100;
        while (in.hasNextLine()) {
            String[] words = in.nextLine().split(" ");

            try {
                int left = box;
                for (String word : words) {
                    int amount = Integer.parseInt(word);
                    if (amount > left) {
                        throw new IllegalArgumentException("not enough");
                    }
                    left -= amount;
                }
                box = left;
                System.out.println(box);
            } catch (IllegalArgumentException e) {
                System.out.println("refused");
            }
        }
    }
}
`,
}
export default solutions
