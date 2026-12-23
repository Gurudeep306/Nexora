import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const again = prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int secret = in.nextInt();

        boolean found = false;
        while (!found) {
            int guess = in.nextInt();
            if (guess > secret) {
                System.out.println(guess + ": too high");
            } else if (guess < secret) {
                System.out.println(guess + ": too low");
            } else {
                System.out.println(guess + ": correct");
                found = true;
            }
        }
    }
}
`
const seven = swap(
  again,
  ['boolean found = false;\n', 'int used = 0;\n        boolean found = false;\n'],
  ['while (!found)', 'while (!found && used < 7)'],
  ['int guess = in.nextInt();\n', 'int guess = in.nextInt();\n            used++;\n'],
  ['true;\n            }\n        }\n', `true;
            }
        }

        if (found) {
            System.out.println("You got it in " + used + (used == 1 ? " try!" : " tries!"));
        } else {
            System.out.println("Out of tries. It was " + secret + ".");
        }
`],
)

const solutions: PackSolutions = {
  answer: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int secret = in.nextInt();
        int guess = in.nextInt();

        if (guess > secret) {
            System.out.println(guess + ": too high");
        } else if (guess < secret) {
            System.out.println(guess + ": too low");
        } else {
            System.out.println(guess + ": correct");
        }
    }
}
`,
  again,
  seven,
  close: swap(
    seven,
    ['println(guess + ": too high")', 'print(guess + ": too high ")'],
    ['println(guess + ": too low")', 'print(guess + ": too low ")'],
    ['println(guess + ": correct")', 'print(guess + ": correct")'],
    ['found = true;\n            }\n', `found = true;
            }

            int away = Math.abs(guess - secret);
            for (int i = 0; i < away && i < 20; i++) {
                System.out.print("*");
            }
            System.out.println();
`],
  ),
  parking: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int cars = in.nextInt();

        int total = 0;
        for (int i = 0; i < cars; i++) {
            int hours = in.nextInt();
            int price = 30;
            if (hours > 2) price += (hours - 2) * 10;
            if (price > 100) price = 100;
            total += price;
        }
        System.out.println(total);
    }
}
`,
  board: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        for (int row = 0; row < n; row++) {
            for (int col = 0; col < n; col++) {
                if ((row + col) % 2 == 0) {
                    System.out.print("#");
                } else {
                    System.out.print(".");
                }
            }
            System.out.println();
        }
    }
}
`,
}
export default solutions
