import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'java',
  starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String place = in.nextLine();

        System.out.println(place);
    }
}
`,
  idioms: {
    read: '`nextLine` for text with spaces, `nextInt` for each number after it.',
    share: 'Two `int` divided give an `int`, so nothing has to be cut off.',
    tip: 'Dividing by `100.0` makes a `double`. Print it with `printf` and `%.2f%n`.',
    tidy: 'Width and digits in one gap: `%10.2f`.',
    notes: 'Take the notes off step by step: `amount %= 500`.',
    secret: '`letter - \'A\'` is an `int`. A `(char)` in front turns the sum back into a letter.',
  },
  tasks: {
    notes: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int amount = in.nextInt();

        System.out.println(amount);
    }
}
`,
    },
    secret: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        char letter = in.next().charAt(0);
        int k = in.nextInt();

        System.out.println(letter + " " + k);
    }
}
`,
    },
  },
  questions: {
    copy: { code: 'int a = {=a};\nint b = a;\na = a + {=c};\nSystem.out.println(b + " " + a);' },
    bits: { code: 'int a = {=a};\nint b = {=b};\nSystem.out.println((a & b) + " " + (a | b) + " " + (a ^ b));' },
    average: { code: 'int a = {=a};\nint b = {=b};\ndouble average = (a + b) / 2;\nSystem.out.println(average);', line: 3, fix: 'double average = (a + b) / 2.0;', why: 'Two `int` divided give an `int`: the half is lost before it reaches the `double`.' },
    join: { code: 'String a = "{=a}";\nString b = "{=b}";\nSystem.out.println(a + b);' },
    update: { code: 'int x = {=x};\nint y = x * 2;\nx = y - 1;\ny = y + x;\nSystem.out.println(x + " " + y);' },
    'read-two': { code: 'Scanner in = new Scanner(System.in);\nint a = in.nextInt();\nint b = in.nextInt();\nSystem.out.println("" + a + b);', line: 4, fix: 'System.out.println(a + b);', why: 'With a text in front, `+` puts everything together as text, digit behind digit.' },
    divide: { code: 'int a = {=a};\nint b = {=b};\nSystem.out.println(a / b + " " + a % b);' },
    letter: { code: "char letter = '{=a}';\nletter = (char) (letter + {=k});\nSystem.out.println(letter);" },
    equal: { code: 'double a = {=a};\ndouble b = {=b};\nSystem.out.println(a + b == {=s});', prints: ['false\n', 'true\n'] },
    shift: { code: 'int n = {=n};\nSystem.out.println((n << {=k}) + " " + (n >> 1));' },
  },
}
export default pack
