import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    pump: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads level.
        Scanner in = new Scanner(System.in);
        int level = in.nextInt();

        // your code here
    }
}
`,
      idiom: 'Give the borders names at the top of the class: `static final int LOW = 20;`.',
    },
    month: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads month.
        Scanner in = new Scanner(System.in);
        int month = in.nextInt();

        // your code here
    }
}
`,
      idiom: 'A `switch` can group them: `case 4, 6, 9, 11 -> 30;`.',
    },
    'last-bus': {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads hour and minute.
        Scanner in = new Scanner(System.in);
        int hour = in.nextInt();
        int minute = in.nextInt();

        // your code here
    }
}
`,
      idiom: 'Java can do the sum: `Duration.between(now, lastBus).toMinutes()`, with two `LocalTime`.',
    },
    'ride-home': {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads km.
        Scanner in = new Scanner(System.in);
        int km = in.nextInt();

        // your code here
    }
}
`,
      idiom: '`50 + 12 * Math.max(0, km - 4)` works out the taxi without an `if`.',
    },
  },
}
export default pack
