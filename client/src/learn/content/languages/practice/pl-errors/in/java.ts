import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    again: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<String> words = new ArrayList<>();
        while (in.hasNext()) words.add(in.next());

        // your code here
        System.out.println(Integer.parseInt(words.get(0)));
    }
}
`,
      idiom: 'Catch `NumberFormatException`, not every `Exception`. Then a real mistake in your program still shows.',
    },
    seat: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static boolean[] taken = new boolean[6]; // taken[1] to taken[5]

    static void book(int seat) {
        if (seat > 5) {
            throw new IllegalArgumentException("no such seat");
        }
        // your code here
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
      idiom: 'A seat that is taken is no wrong argument. Many would throw an `IllegalStateException` there.',
    },
    clock: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static int minutes(String text) {
        return Integer.parseInt(text); // your code here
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
      idiom: 'A `NumberFormatException` is a kind of `IllegalArgumentException`. So one `catch` gets both.',
    },
    group: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int box = 100;
        while (in.hasNextLine()) {
            String[] words = in.nextLine().split(" ");

            // your code here
            box -= Integer.parseInt(words[0]);
            System.out.println(box);
        }
    }
}
`,
      idiom: 'Work on a copy, then replace: databases do the same, and call it a transaction.',
    },
  },
}
export default pack
