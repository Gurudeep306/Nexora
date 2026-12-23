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
      idiom: 'Two borders instead of one keep a pump from switching on and off all day.',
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
      idiom: 'Do the sum once, give it a name, then ask about it. That beats a chain of hours and minutes.',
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
