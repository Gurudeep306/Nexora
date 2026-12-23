import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const read = prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String place = in.nextLine();
        int bill = in.nextInt();
        int people = in.nextInt();

        System.out.println(place + ": " + bill + " rupees for " + people + " people");
    }
}
`
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/    }\n}\n$/, () => lines + '    }\n}\n')
const share = more(read, `        System.out.println("Each: " + bill / people + ", left over: " + bill % people);
`)
const tip = more(swap(share, ['int people = in.nextInt();\n', 'int people = in.nextInt();\n        int percent = in.nextInt();\n']), `
        double tip = bill * percent / 100.0;
        System.out.printf("With tip: %.2f%n", bill + tip);
`)
const tidy = more(tip, `        System.out.printf("Tip %10.2f%n", tip);
        System.out.printf("Each%10.2f%n", (bill + tip) / people);
`)

const solutions: PackSolutions = {
  read,
  share,
  tip,
  tidy,
  notes: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int amount = in.nextInt();

        int n500 = amount / 500;
        amount %= 500;
        int n100 = amount / 100;
        amount %= 100;
        System.out.println(n500 + " " + n100 + " " + amount / 10 + " " + amount % 10);
    }
}
`,
  secret: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        char letter = in.next().charAt(0);
        int k = in.nextInt();

        int place = letter - 'A';
        place = (place + k) % 26;
        System.out.println((char) ('A' + place));
    }
}
`,
}
export default solutions
