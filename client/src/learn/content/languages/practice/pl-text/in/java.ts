import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    initials: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads first and last.
        Scanner in = new Scanner(System.in);
        String first = in.next();
        String last = in.next();

        // your code here
    }
}
`,
      idiom: '`first.substring(0, 1)` gives the same letter as a text, not as a `char`.',
    },
    seat: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads row and seat.
        Scanner in = new Scanner(System.in);
        int row = in.nextInt();
        int seat = in.nextInt();

        // your code here
    }
}
`,
      idiom: '`letter + seat` alone would add two numbers. The empty text in between makes it join.',
    },
    'check-digit': {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads code.
        Scanner in = new Scanner(System.in);
        String code = in.next();

        // your code here
    }
}
`,
      idiom: '`Character.getNumericValue(code.charAt(0))` says it in words.',
    },
    hidden: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads code.
        Scanner in = new Scanner(System.in);
        String code = in.next();

        // your code here
    }
}
`,
      idiom: '`charAt(0) + charAt(1)` would add two codes. `substring` keeps texts.',
    },
  },
}
export default pack
