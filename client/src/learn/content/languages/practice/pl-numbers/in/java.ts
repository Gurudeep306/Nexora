import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    clock: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads hour and passed.
        Scanner in = new Scanner(System.in);
        int hour = in.nextInt();
        int passed = in.nextInt();

        // your code here
    }
}
`,
      idiom: 'For real dates and times Java has `LocalTime`: `LocalTime.of(22, 0).plusHours(5)`.',
    },
    sale: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads price and percent.
        Scanner in = new Scanner(System.in);
        double price = in.nextDouble();
        double percent = in.nextDouble();

        // your code here
    }
}
`,
      idiom: 'Programs that handle real money use `BigDecimal`, because it loses nothing.',
    },
    speed: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads km, hours and minutes.
        Scanner in = new Scanner(System.in);
        int km = in.nextInt();
        int hours = in.nextInt();
        int minutes = in.nextInt();

        // your code here
    }
}
`,
      idiom: 'One decimal in a sum makes all of it decimal: `60.0`, not `60`.',
    },
    'night-train': {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads h1, m1, h2 and m2.
        Scanner in = new Scanner(System.in);
        int h1 = in.nextInt();
        int m1 = in.nextInt();
        int h2 = in.nextInt();
        int m2 = in.nextInt();

        // your code here
    }
}
`,
      idiom: 'With real times: `Duration.between(start, end).toMinutes()`.',
    },
  },
}
export default pack
