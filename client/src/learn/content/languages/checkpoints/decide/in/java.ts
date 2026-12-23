import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'java',
  starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int secret = in.nextInt();
        int guess = in.nextInt();

        System.out.println(guess);
    }
}
`,
  idioms: {
    answer: 'One chain: `if`, `else if`, `else`. The last case needs no question.',
    again: 'Call the boolean `found`, and `while (!found)` reads like a sentence.',
    seven: 'A small choice inside a line, in brackets: `(used == 1 ? "try" : "tries")`.',
    close: 'Shorter, without a loop: `"*".repeat(Math.min(away, 20))`.',
    parking: '`Math.min(price, 100)` stops the price in one word.',
    board: '`(row + col) % 2` changes with every step, right or down.',
  },
  tasks: {
    parking: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int cars = in.nextInt();

        System.out.println(cars);
    }
}
`,
    },
    board: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        System.out.println(n);
    }
}
`,
    },
  },
  questions: {
    points: { code: 'int age = {=age}, points = 0;\nif (age >= 12) points += 1;\nif (age < 12 || age > 60) points += 10;\nif (!(age < 18)) points += 100;\nSystem.out.println(points);' },
    triangle: { code: 'int count = 0;\nfor (int r = 1; r <= {=n}; r++) {\n    for (int c = 1; c <= r; c++) {\n        count++;\n    }\n}\nSystem.out.println(count);' },
    chain: { code: 'int n = {=n};\nif (n >= {=a}) {\n    System.out.println("{=x}");\n} else if (n >= {=b}) {\n    System.out.println("{=y}");\n} else {\n    System.out.println("{=z}");\n}' },
    sum: { code: 'int total = 0;\nfor (int i = 1; i < {=n}; i++) {\n    total += i;\n}\nSystem.out.println(total);', line: 2, fix: 'for (int i = 1; i <= {=n}; i++) {', why: 'With `<` the loop ends before {=n} is added. `<=` includes it.' },
    guard: { code: 'int x = 0;\nif (x {=cmp} 0 {=op} 10 / x > 2) {\n    System.out.println("yes");\n} else {\n    System.out.println("no");\n}', prints: ['no\n', 'yes\n'] },
    halves: { code: 'int n = {=n}, rounds = 0;\nwhile (n > 1) {\n    n = n / 2;\n    rounds++;\n}\nSystem.out.println(rounds + " " + n);' },
    stairs: { code: 'for (int r = 1; r <= {=n}; r++) {\n    for (int c = 1; c <= {=n}; c++) {\n        System.out.print("*");\n    }\n    System.out.println();\n}', line: 2, fix: '    for (int c = 1; c <= r; c++) {', why: 'Every row gets {=n} stars. The inner loop has to end at the number of the row.' },
    'two-ifs': { code: 'int n = {=n};\nif (n % 3 == 0) n = n + 1;\nif (n % 2 == 0) n = n + 10;\nSystem.out.println(n);' },
    largest: { code: 'int[] temps = {{=a}, {=b}, {=c}};\nint best = 0;\nfor (int t : temps) {\n    if (t > best) best = t;\n}\nSystem.out.println(best);', line: 2, fix: 'int best = temps[0];', why: 'All of them are below 0, so nothing ever beats the 0. Start with the first number of the list.' },
    skip: { code: 'int total = 0;\nfor (int i = 1; i <= 10; i++) {\n    if (i % 2 == 0) continue;\n    if (i > {=m}) break;\n    total += i;\n}\nSystem.out.println(total);' },
  },
}
export default pack
